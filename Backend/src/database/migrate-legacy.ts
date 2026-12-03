import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const backendRoot = path.resolve(__dirname, '../..');
const projectRoot = path.resolve(backendRoot, '..');

const targetDbPath = path.join(backendRoot, 'data', 'SpracheSpiel.db');

const levels = ['A1', 'A2', 'B1', 'B2', 'C1'] as const;

const targetDb = new Database(targetDbPath);

targetDb.pragma('foreign_keys = ON');

const insertWord = targetDb.prepare(`
  INSERT INTO words (german, type, level, audio_url)
  VALUES (?, ?, ?, ?)
`);

const insertTranslation = targetDb.prepare(`
  INSERT INTO translations (word_id, persian)
  VALUES (?, ?)
`);

const insertExample = targetDb.prepare(`
  INSERT INTO examples (word_id, german, persian, audio_url)
  VALUES (?, ?, ?, ?)
`);

const insertCombination = targetDb.prepare(`
  INSERT INTO combinations (word_id, german, persian)
  VALUES (?, ?, ?)
`);

const insertRelation = targetDb.prepare(`
  INSERT INTO word_relations (word_id, type, value)
  VALUES (?, ?, ?)
`);

const migrateLevel = targetDb.transaction((level: string) => {
  const legacyDbPath = path.join(
    projectRoot,
    'legacy',
    'DataBases',
    `${level}.db`,
  );

  const legacyDb = new Database(legacyDbPath, {
    readonly: true,
  });

  const words = legacyDb
    .prepare(
      `
      SELECT id, Verb, Type, Voice
      FROM Deutsch
    `,
    )
    .all() as {
    id: number;
    Verb: string;
    Type: string | null;
    Voice: string | null;
  }[];

  for (const word of words) {
    const result = insertWord.run(word.Verb, word.Type, level, word.Voice);

    const newWordId = Number(result.lastInsertRowid);

    const translations = legacyDb
      .prepare(
        `
        SELECT Verb
        FROM Persisch
        WHERE deutschId = ?
      `,
      )
      .all(word.id) as {
      Verb: string;
    }[];

    for (const translation of translations) {
      insertTranslation.run(newWordId, translation.Verb);
    }

    const examples = legacyDb
      .prepare(
        `
        SELECT Deutsch, Persisch, EVoice
        FROM Examples
        WHERE deutschId = ?
      `,
      )
      .all(word.id) as {
      Deutsch: string;
      Persisch: string | null;
      EVoice: string | null;
    }[];

    for (const example of examples) {
      insertExample.run(
        newWordId,
        example.Deutsch,
        example.Persisch,
        example.EVoice,
      );
    }

    const combinations = legacyDb
      .prepare(
        `
        SELECT Deutsch, Persisch
        FROM Combinations
        WHERE deutschId = ?
      `,
      )
      .all(word.id) as {
      Deutsch: string;
      Persisch: string | null;
    }[];

    for (const combination of combinations) {
      insertCombination.run(
        newWordId,
        combination.Deutsch,
        combination.Persisch,
      );
    }

    const relations = legacyDb
      .prepare(
        `
        SELECT Synonym, Opposite
        FROM SynonymOpposite
        WHERE deutschId = ?
      `,
      )
      .all(word.id) as {
      Synonym: string | null;
      Opposite: string | null;
    }[];

    for (const relation of relations) {
      if (relation.Synonym?.trim()) {
        insertRelation.run(newWordId, 'synonym', relation.Synonym.trim());
      }

      if (relation.Opposite?.trim()) {
        insertRelation.run(newWordId, 'opposite', relation.Opposite.trim());
      }
    }
  }

  legacyDb.close();

  console.log(`${level} migrated`);
});

for (const level of levels) {
  migrateLevel(level);
}

targetDb.close();

console.log('Migration completed');
