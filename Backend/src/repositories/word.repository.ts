import { db } from '../database/database.js';

export interface Word {
  id: number;
  german: string;
  type: string | null;
  level: string;
  audio_url: string | null;
}

export function getWordsByLevel(level: string): Word[] {
  return db
    .prepare(
      `
      SELECT id, german, type, level, audio_url
      FROM words
      WHERE level = ?
    `,
    )
    .all(level) as Word[];
}
