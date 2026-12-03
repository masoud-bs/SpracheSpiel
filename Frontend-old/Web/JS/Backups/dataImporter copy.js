const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname,'../', 'Backend', 'DataBases', 'Scoreboard.db');
let db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error(err.message);
    } else {
        console.log('Verbindung zur SQLite-Datenbank hergestellt.');
    }
});

async function setScore(entry) {
    let { name, punkte, niveau, modus } = entry;
    console.log('Parameter der setScore-Funktion:', entry);

    return new Promise((resolve, reject) => {
        // Zuerst überprüfen, ob ein Eintrag mit gleichem Name, Niveau und Modus existiert
        db.get(`SELECT * FROM Scoreboard WHERE name = ? AND niveau = ? AND modus = ?`, [name, niveau, modus], (err, row) => {
            if (err) {
                console.error(err.message);
                return reject(err);
            }

            if (row) {
                // Eintrag existiert, also Update durchführen
                db.run(`UPDATE Scoreboard SET punkte = ? WHERE name = ? AND niveau = ? AND modus = ?`, [punkte, name, niveau, modus], function(err) {
                    if (err) {
                        console.error(err.message);
                        reject(err);
                    } else {
                        console.log(`Eintrag aktualisiert: ${name}`);
                        resolve(`Eintrag aktualisiert für ID ${row.id}`);
                    }
                });
            } else {
                // Eintrag existiert nicht, also Einfügen
                db.run(`INSERT INTO Scoreboard (name, punkte, niveau, modus) VALUES (?, ?, ?, ?)`, [name, punkte, niveau, modus], function(err) {
                    if (err) {
                        console.error(err.message);
                        reject(err);
                    } else {
                        console.log(`Eintrag hinzugefügt: ${name}`);
                        resolve(`Eintrag hinzugefügt mit ID ${this.lastID}`);
                    }
                });
            }
        });
    });
}

async function getScore(name) {
    return new Promise((resolve, reject) => {
        db.all(`SELECT * FROM Scoreboard WHERE name = ?`, [name], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve(rows);
            }
        });
    });
}

module.exports = {
    setScore,
    getScore
};
// module.exports = setScore;