import type { Request, Response } from 'express';
import { getWords } from '../services/word.service.js';

export function getWordsController(req: Request, res: Response): void {
  const level = req.query.level;

  if (typeof level !== 'string') {
    res.status(400).json({
      message: 'Level is required',
    });
    return;
  }

  try {
    const words = getWords(level);

    res.status(200).json(words);
  } catch {
    res.status(400).json({
      message: 'Invalid level',
    });
  }
}
