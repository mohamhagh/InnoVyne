import express from 'express';
import cors from 'cors';
import { analyzeDataWithProfile, answerQuestion } from './aiService';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({limit: '10mb'}));


// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Analyze data endpoint
app.post('/api/analyze', async (req, res) => {
  try {
    const { profile } = req.body;
    
    if (!profile || !Object.keys(profile).length) {
      return res.status(400).json({ error: 'Invalid profile provided' });
    }

    const summary = await analyzeDataWithProfile(profile);
    res.json( summary || { error: 'Failed to analyze data' });
  } catch (error: any) {
    console.error('Error analyzing data:', error);
    res.status(500).json({ 
      error: 'Failed to analyze data',
      message: error.message 
    });
  }
});

// Answer question endpoint
app.post('/api/answer', async (req, res) => {
  try {
    const { profile, question } = req.body;
    
    if (!profile || !Object.keys(profile).length) {
      return res.status(400).json({ error: 'Invalid profile provided' });
    }

    if (!question || typeof question !== 'string' || question.trim().length === 0) {
      return res.status(400).json({ error: 'Invalid question provided' });
    }

    // Sanitize and validate the question
    const sanitizedQuestion = sanitizePrompt(question);
    
    const answer = await answerQuestion(profile, sanitizedQuestion);
    res.json({ answer });
  } catch (error: any) {
    console.error('Error answering question:', error);
    res.status(500).json({ 
      error: 'Failed to answer question',
      message: error.message 
    });
  }
});

// Sanitize user prompts to prevent injection attacks
function sanitizePrompt(prompt: string): string {
  let sanitized = prompt.trim();
  
  // Remove any attempts to inject system instructions
  sanitized = sanitized.replace(/\[SYSTEM\]|\[INST\]|\[/g, '');
  sanitized = sanitized.replace(/\]/g, '');
  
  // Limit length to prevent abuse
  if (sanitized.length > 2000) {
    sanitized = sanitized.substring(0, 2000);
  }
  
  // Remove multiple consecutive spaces
  sanitized = sanitized.replace(/\s+/g, ' ');
  
  return sanitized;
}

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});

