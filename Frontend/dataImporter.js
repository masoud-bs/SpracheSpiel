const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname,'../', 'Backend', 'DataBases', 'Users.db');
const dbPathUsers = path.join(__dirname,'../', 'Backend', 'DataBases', 'Users.db');

let db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error(err.message);
    } else {
        console.log('Verbindung zur SQLite-Datenbank hergestellt.');
    }
});

let dbUsers = new sqlite3.Database(dbPathUsers, (err) => {
    if (err) {
        console.error(err.message);
    } else {
        console.log('Verbindung zur SQLite-Datenbank USers hergestellt.');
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

async function getScore(user) {
    return new Promise((resolve, reject) => {
        dbUsers.all(`SELECT * FROM scoreboard WHERE benutzerId = ?`, user.id, (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve({ user: user, scores: rows });
            }
        });
    });
}


async function getUser(name, id) {
    return new Promise((resolve, reject) => {
        dbUsers.all(`SELECT * FROM login WHERE username = ? AND password = ?`, [name, id], async (err, rows) => {
            if (err) {
                reject(err);  // Fehlerbehandlung
            } else {
                if (rows.length > 0) {
                    try {
                        const userDataWithScores = await getScore(rows[0]);
                        resolve(userDataWithScores);  
                    } catch (error) {
                        reject(error);  
                    }
                } else {
                    resolve([]);  
                }
            }
        });
    });
}


module.exports = {
    setScore,
    getUser
};
// module.exports = setScore;