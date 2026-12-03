const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname,'../', 'Backend', 'DataBases', 'Users.db');
const dbPathUsers = path.join(__dirname,'../', 'Backend', 'DataBases', 'Users.db');

let db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error(err.message);
    } else {
        // console.log('Verbindung zur SQLite-Datenbank hergestellt.');
    }
});

let dbUsers = new sqlite3.Database(dbPathUsers, (err) => {
    if (err) {
        console.error(err.message);
    } else {
        // console.log('Verbindung zur SQLite-Datenbank USers hergestellt.');
    }
});
async function setScore(entry) {
    let { name, punkt, niveau } = entry;
    
    punkt = parseInt(punkt, 10); 
    
    return new Promise((resolve, reject) => {
        dbUsers.get(`SELECT id FROM login WHERE username = ?`, [name], async (err, row) => {
            if (err) {
                console.error(err.message);
                return reject(err);
            }
    
            if (row) {
                const benutzerId = row.id; 
                const spaltenName = niveau;

                db.run(`UPDATE Scoreboard SET ${spaltenName} = ? WHERE benutzerId = ?`, [punkt, benutzerId], async function(err) {
                    if (err) {
                        console.error('Fehler beim Aktualisieren der Scoreboard-Tabelle:', err.message);
                        return reject(err);
                    }

                    // console.log('Updated Scoreboard');
                    
                    const user= {id: benutzerId, username: name};

                    try {
                        let userDataWithScores = await getScore(user);  
                        resolve(userDataWithScores);  
                    } catch (error) {
                        reject(error);  
                    }
                });
            } else {
                console.error('Benutzer nicht gefunden.');
                reject('Benutzer nicht gefunden.');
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
                console.log(user);
                resolve({ user: user, scores: rows });
            }
        });
    });
}


async function createUser(user, password) {
    return new Promise((resolve, reject) => {
        dbUsers.get(`SELECT * FROM login WHERE username = ?`, [user], function(err, row) {
            if (err) {
                return reject(err);
            }
            if (row) {
                resolve({ user: user, message: "0" });
            } else {

                dbUsers.run(`INSERT INTO login (username, password) VALUES (?, ?)`, [user, password], function(err) {
                    if (err) {
                        return reject(err);
                    }
                    const lastInsertedId = this.lastID;
                    dbUsers.run(`INSERT INTO scoreboard (benutzerId, A1, A2, B1, B2, C1, Random) VALUES (?, 0, 0, 0, 0, 0, 0)`, [lastInsertedId], function(err) {
                        if (err) {
                            return reject(err);
                        }
                        resolve({ user: user, message: "1" });
                    });
                });

            }

            
        });
    });
}
async function getUser(name, id) {

    return new Promise((resolve, reject) => {
        dbUsers.all(`SELECT * FROM login WHERE username = ? AND password = ?`, [name, id], async (err, rows) => {
            if (err) {
                reject(err); 
            } else {
                if (rows.length > 0) {
                    try {
                        const userDataWithScores = await getScore(rows[0]);
                        // console.log('userDataWithScores', userDataWithScores)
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
    getUser,
    createUser
};
// module.exports = setScore;