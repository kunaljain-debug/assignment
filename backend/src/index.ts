import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize the Google Generative AI client
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY as string);

app.post('/api/ask', async (req: Request, res: Response) => {
  const { context, question } = req.body;

  if (!context || !question) {
    return res.status(400).json({ error: 'Context and question are required.' });
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });

    const prompt = `
      Based on the following text, answer the question.

      Text:
      ${context}

      Question:
      ${question}

      If the answer is in the text, start your answer with "Based on your text: ".
      If the answer is not in the text, start your answer with "This isn't covered in your text, but generally: ".
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    res.json({ answer: text });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to get an answer from the LLM.' });
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
