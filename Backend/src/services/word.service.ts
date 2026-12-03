import { getWordsByLevel, type Word } from '../repositories/word.repository.js';

const VALID_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];

export function getWords(level: string): Word[] {
  const normalizedLevel = level.toUpperCase();

  if (!VALID_LEVELS.includes(normalizedLevel)) {
    throw new Error('Invalid level');
  }

  return getWordsByLevel(normalizedLevel);
}
