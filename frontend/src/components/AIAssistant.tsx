import React, { useState } from 'react';
import { answerQuestion } from '../services/aiService';
import './AIAssistant.css';

interface AIAssistantProps {
  profile: any;
  questions: string[];
}

const AIAssistant: React.FC<AIAssistantProps> = ({ profile, questions = [] }) => {
  const predefinedPrompts = [
    'Which row has the highest value?',
    'What are the key statistics?',
    'Are there any anomalies in the data?',
    'What patterns do you notice?',
    'Summarize the data distribution'
  ];
  const [loading, setLoading] = useState(false);
  const [question, setQuestion] = useState<string>('');
  const [answer, setAnswer] = useState<string>('');
  const [askedQuestion, setAskedQuestion] = useState<string>('');
  const [isQuestionsExpanded, setIsQuestionsExpanded] = useState(true);

  const handleAskQuestion = async () => {
    const questionToAsk = question;
    if (!questionToAsk.trim()) return;

    setLoading(true);
    setAskedQuestion(questionToAsk);
    setIsQuestionsExpanded(false);

    try {
      const result = await answerQuestion(
        profile,
        questionToAsk,
      );
      setAnswer(result);
    } catch (error: any) {
      setAnswer(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handlePredefinedPrompt = async (prompt: string) => {
    setQuestion(prompt);
    setAskedQuestion(prompt);
    setIsQuestionsExpanded(false);
    
    setLoading(true);
    try {
      const result = await answerQuestion(
        profile,
        prompt,
      );
      setAnswer(result);
    } catch (error: any) {
      setAnswer(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-assistant">
      <h2>AI Assistant</h2>
        <div className="backend-note">
          <p>ℹ️ Prompts are sanitized and processed on the backend before being sent to the AI model.</p>
        </div>
      

      <div className="ai-section">
        <div className="questions-section-header">
          <h3>Ask Questions</h3>
          {answer && (
            <button
              className="btn-toggle-questions"
              onClick={() => setIsQuestionsExpanded(!isQuestionsExpanded)}
              title={isQuestionsExpanded ? 'Minimize' : 'Expand'}
            >
              {isQuestionsExpanded ? '▼' : '▶'}
            </button>
          )}
        </div>

        <div className="custom-question">
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Enter your question about the data..."
            rows={3}
            disabled={loading}
          />
          <button
            className="btn btn-primary"
            onClick={() => handleAskQuestion()}
            disabled={loading || !question.trim() || !profile}
          >
            {loading ? 'Processing...' : 'Ask Question'}
          </button>
        </div>

        {answer && (
          <div className="ai-response">
            <h4>Question:</h4>
            <p className="question-text">{askedQuestion}</p>
            <h4>Answer:</h4>
            <p>{answer}</p>
          </div>
        )}

        {isQuestionsExpanded && (
          <div className="predefined-prompts">
            <p>Quick prompts:</p>
            <div className="prompt-buttons">
              {(questions.length ? questions : predefinedPrompts).map((prompt, idx) => (
                <button
                  key={idx}
                  className="btn btn-secondary prompt-btn"
                  onClick={() => handlePredefinedPrompt(prompt)}
                  disabled={loading}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIAssistant;

