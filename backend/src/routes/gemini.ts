import { Router, Request, Response } from 'express';
import { geminiService } from '../services/gemini.js';

export const geminiRouter = Router();

geminiRouter.post('/chat', async (req: Request, res: Response) => {
  try {
    const { prompt } = req.body as { prompt?: string };
    if (!prompt || typeof prompt !== 'string') {
      res.status(400).json({ error: 'Missing or invalid prompt' });
      return;
    }
    const result = await geminiService.chat(prompt);
    res.json({ result });
  } catch (err) {
    console.error('Gemini error:', err);
    res.status(500).json({ error: 'Gemini request failed' });
  }
});
