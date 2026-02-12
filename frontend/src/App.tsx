import { useState } from 'react';
import axios from 'axios';
import './App.css';

interface Message {
  text: string;
  sender: 'user' | 'bot';
}

function App() {
  const [context, setContext] = useState('');
  const [question, setQuestion] = useState('');
  const [conversation, setConversation] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    const userMessage: Message = { text: question, sender: 'user' };
    setConversation((prev) => [...prev, userMessage]);
    setQuestion('');
    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:3001/api/ask', {
        context,
        question,
      });

      const botMessage: Message = { text: response.data.answer, sender: 'bot' };
      setConversation((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error('Error fetching answer:', error);
      const errorMessage: Message = {
        text: 'Sorry, I had trouble getting an answer. Please try again.',
        sender: 'bot',
      };
      setConversation((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h1 className="mb-4">📄 Chat With Your Document</h1>
      <div className="mb-3">
        <textarea
          className="form-control"
          rows={10}
          placeholder="Paste your document context here..."
          value={context}
          onChange={(e) => setContext(e.target.value)}
        />
      </div>

      <div className="chat-window card mb-4">
        <div className="card-body">
          {conversation.map((msg, index) => (
            <div
              key={index}
              className={`message mb-2 ${
                msg.sender === 'user' ? 'text-end' : 'text-start'
              }`}
            >
              <span
                className={`badge ${
                  msg.sender === 'user' ? 'bg-primary' : 'bg-secondary'
                }`}
              >
                {msg.sender === 'user' ? 'You' : 'Bot'}
              </span>
              <div className="p-2 rounded" style={{ whiteSpace: 'pre-wrap' }}>
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="text-center">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <input
            type="text"
            className="form-control"
            placeholder="Ask a question..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={!context.trim()}
          />
          <button
            className="btn btn-primary"
            type="submit"
            disabled={!question.trim() || isLoading}
          >
            {isLoading ? 'Thinking...' : 'Send'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default App;
