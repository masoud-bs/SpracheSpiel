const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// JSON Importing
const jsonFilePath = path.join(__dirname, '..', 'Jsons', '2.json');
const jsonData = JSON.parse(fs.readFileSync(jsonFilePath, 'utf8'));


// DB Exporting
const DBFilePath = path.join(__dirname, '..', 'DataBases', 'Test.db');

if (fs.existsSync(DBFilePath)) {
    try {
        fs.unlinkSync(DBFilePath);
        console.log(`Deleted ${DBFilePath}`);
    } catch (err) {
        console.error(`Error deleting ${DBFilePath}:`, err);
    }
}

const db = new sqlite3.Database(DBFilePath);

async function insertData() {
    // Vorbereiten von Anweisungen
    const stmtDeutsch = db.prepare('INSERT INTO Deutsch (Verb, Type, Voice) VALUES (?, ?, ?)');
    const stmtPersisch = db.prepare('INSERT INTO Persisch (deutschId, Verb) VALUES (?, ?)');
    const stmtSynonym = db.prepare('INSERT INTO SynonymOpposite (deutschId, Synonym) VALUES (?, ?)');
    const stmtOppositem = db.prepare('INSERT INTO SynonymOpposite (deutschId, Opposite) VALUES (?, ?)');

    const stmtExamples = db.prepare('INSERT INTO Examples (deutschId, Deutsch, Persich, EVoice) VALUES (?, ?, ?, ?)');
    const stmtCombinations = db.prepare('INSERT INTO Combinations (deutschId, Deutsch, Persich) VALUES (?, ?, ?)');

    // Schleife durch jsonData
    for (const verb of jsonData) {
        try {
            // Deutsches Verb einfügen und die ID abrufen
            const { lastID: deutschId } = await runStatement(stmtDeutsch, [verb.Deutsch, verb.Type, verb.Voice]);

            // Persische Verben einfügen und die ID abrufen
            for (const persisch of verb.Persisch) {
                await runStatement(stmtPersisch, [deutschId, persisch]);
            }

            // Synonyme einfügen (falls vorhanden)
            if (verb.Synonym) {
                for (const synonym of verb.Synonym) {
                    await runStatement(stmtSynonym, [deutschId, synonym]);
                }
            }

            // Opposite einfügen (falls vorhanden)
            if (verb.Opposite) {
                for (const Opposite of verb.Opposite) {
                    await runStatement(stmtOppositem, [deutschId, Opposite]);
                }
            }

            //import Examples
            if (verb.Examples) {
                for (const Examples of verb.Examples) {
                    await runStatement(stmtExamples, [deutschId, Examples.Deutsch.replace(/^\d+\.\s*/, ''), Examples.Persich.replace(/^\d+\.\s*/, '').replace(/\.$/, ''), Examples.EVoice]);
                }
            }

            //import Combinations
            if (verb.Combinations) {
                for (const Combinations of verb.Combinations) {
                    await runStatement(stmtCombinations, [deutschId, Combinations.Deutsch, Combinations.Persich]);
                }
            }



        } catch (err) {
            console.error('Fehler beim Einfügen der Daten:', err.message);
        }
    }

    // Anweisungen finalisieren
    stmtCombinations.finalize();
    stmtExamples.finalize();
    stmtOppositem.finalize();
    stmtSynonym.finalize();
    stmtPersisch.finalize();
    stmtDeutsch.finalize();
    
}

function runStatement(statement, params) {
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

// Tabellen erstellen (falls noch nicht vorhanden) und Daten einfügen
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS Deutsch (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        Verb TEXT,
        Type TEXT,
        Voice TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS Persisch (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        deutschId INTEGER,
        Verb TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS SynonymOpposite (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        deutschId INTEGER,
        Synonym TEXT,
        Opposite TEXT,
        FOREIGN KEY (deutschId) REFERENCES Deutsch(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS Examples (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        deutschId INTEGER,
        Deutsch TEXT,
        Persich TEXT,
        EVoice TEXT,
        FOREIGN KEY (deutschId) REFERENCES Deutsch(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS Combinations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        deutschId INTEGER,
        Deutsch TEXT,
        Persich TEXT,
        FOREIGN KEY (deutschId) REFERENCES Deutsch(id)
    )`);

    insertData().then(() => {
        console.log('Daten wurden erfolgreich eingefügt.');
        db.close();
    }).catch(err => {
        console.error('Fehler beim Einfügen der Daten:', err.message);
        db.close();
    });
});
