const sqlite3 = require('sqlite3').verbose();

let level = 'A1';
let path = '../../../../Backend/DataBases/' + level + '.db';
let wordList = [];


let useDB = new sqlite3.Database(path, sqlite3.OPEN_READONLY, (err) => {
    if (err) {
        console.error(err.message);
        return;
    }
    console.log('Verbindung zur SQLite-Datenbank erfolgreich hergestellt.');
});

async function getRandomDeutschEntries(limit) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT id, Verb, Voice FROM Deutsch
                     WHERE Type = 'فعل'
                     ORDER BY RANDOM()
                     LIMIT ?`;

        useDB.all(sql, [limit], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve(rows);
            }
        });
    });
}

async function getExamplesForDeutschId(deutschId) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT Deutsch, Persisch, EVoice FROM Examples WHERE deutschId = ?`;

        useDB.all(sql, [deutschId], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve(rows);
            }
        });
    });
}

async function fetchRandomDataWithAllExamples(limit) {
    try {
        const deutschEntries = await getRandomDeutschEntries(limit);
        for (const entry of deutschEntries) {
            const examples = await getExamplesForDeutschId(entry.id);
            wordList.push({
                ...entry,
                examples: examples
            });
        }
    } catch (err) {
        console.error('Error fetching data:', err);
    } finally {
        useDB.close((err) => {
            if (err) {
                console.error(err.message);
            } else {
                console.log('Datenbankverbindung geschlossen.');
                // return wordList;
                console.log('LIST ---->', JSON.stringify(wordList, null, 2));
            }
        });
    }
}

// fetchRandomDataWithAllExamples(3);
module.exports = fetchRandomDataWithAllExamples;