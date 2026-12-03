PRAGMA foreign_keys = ON;

CREATE TABLE words (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    german TEXT NOT NULL,
    type TEXT,
    level TEXT NOT NULL,
    audio_url TEXT
);

CREATE TABLE translations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    word_id INTEGER NOT NULL,
    persian TEXT NOT NULL,
    FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE
);

CREATE TABLE examples (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    word_id INTEGER NOT NULL,
    german TEXT NOT NULL,
    persian TEXT,
    audio_url TEXT,
    FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE
);

CREATE TABLE combinations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    word_id INTEGER NOT NULL,
    german TEXT NOT NULL,
    persian TEXT,
    FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE
);

CREATE TABLE word_relations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    word_id INTEGER NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('synonym', 'opposite')),
    value TEXT NOT NULL,
    FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE
);

CREATE INDEX idx_words_level ON words(level);
CREATE INDEX idx_translations_word_id ON translations(word_id);
CREATE INDEX idx_examples_word_id ON examples(word_id);
CREATE INDEX idx_combinations_word_id ON combinations(word_id);
CREATE INDEX idx_word_relations_word_id ON word_relations(word_id);