const sqlite3 = require('sqlite3').verbose();

class DatabaseManager {
    constructor(dbFilePath) {
        this.dbFilePath = dbFilePath;
        this.db = new sqlite3.Database(this.dbFilePath);
    }

    async createTables() {
        return new Promise((resolve, reject) => {
            this.db.serialize(() => {
                this.db.run(`CREATE TABLE IF NOT EXISTS Deutsch (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    Verb TEXT,
                    Type TEXT,
                    Voice TEXT
                )`);

                this.db.run(`CREATE TABLE IF NOT EXISTS Persisch (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    deutschId INTEGER,
                    Verb TEXT,
                    FOREIGN KEY (deutschId) REFERENCES Deutsch(id)
                )`);

                this.db.run(`CREATE TABLE IF NOT EXISTS SynonymOpposite (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    deutschId INTEGER,
                    Synonym TEXT,
                    Opposite TEXT,
                    FOREIGN KEY (deutschId) REFERENCES Deutsch(id)
                )`);

                this.db.run(`CREATE TABLE IF NOT EXISTS Examples (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    deutschId INTEGER,
                    Deutsch TEXT,
                    Persisch TEXT,
                    EVoice TEXT,
                    FOREIGN KEY (deutschId) REFERENCES Deutsch(id)
                )`);

                this.db.run(`CREATE TABLE IF NOT EXISTS Combinations (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    deutschId INTEGER,
                    Deutsch TEXT,
                    Persisch TEXT,
                    FOREIGN KEY (deutschId) REFERENCES Deutsch(id)
                )`, (err) => {
                    if (err) {
                        reject(err);
                    } else {
                        resolve();
                    }
                });
            });
        });
    }

    runStatement(statement, params) {
        return new Promise((resolve, reject) => {
            statement.run(params, function (err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this);
                }
            });
        });
    }

    close() {
        this.db.close();
    }
}

module.exports = DatabaseManager;
