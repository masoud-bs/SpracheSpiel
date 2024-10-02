// databaseHandler.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const findeKonjugiertesVerb = require('./scriptSprache.js');

async function fetchRandomData(level, limit, mode) {
    

    const dbPath = path.join(__dirname,'../', 'Backend', 'DataBases', level + '.db');
    // console.log('DB-->', dbPath);
    const useDB = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY);

    switch (mode) {
        case 'ExamplesVerb':
            return await exampleVerb(useDB, limit);

        case 'ExamplesNomen':
            return await exampleNomen(useDB, limit);
            
        case 'SynonymOposit':
            return await SynonumOposit(useDB, limit);

        case 'Heoren':
            return await Heoren(useDB, limit);
            
    }
}

async function exampleNomen(useDB, limit) {
    try {
        const listEntries = await getRandomErgebnis(useDB, limit, 'ExamplesNomen');
        return listEntries;
        
    } catch (err) {
        console.error('Error fetching data:', err);
        throw err;
    } finally {
        useDB.close((err) => {
            if (err) {
                console.error(err.message);
            } else {
                // console.log('Datenbankverbindung geschlossen.');
            }
        });
    }
}

async function exampleVerb(useDB, limit) {
    let wordList = [];
    try {
        // console.log('Verbinung mit DB');
        const listEntries = await getRandomErgebnis(useDB, limit, 'ExamplesVerb');
        for (const entry of listEntries) {

            const gefundeneVerbs = await findeKonjugiertesVerb(entry.Deutsch, entry.D);
            const modifiedEntry = {
                ...entry, // Kopiert alle bestehenden Eigenschaften von entry
                Verbs: gefundeneVerbs // Fügt die neue Eigenschaft hinzu
            };
                wordList.push(modifiedEntry);
            }

        return wordList;
    } catch (err) {
        console.error('Error fetching data:', err);
        throw err;
    } finally {
        useDB.close((err) => {
            if (err) {
                console.error(err.message);
            } else {
                // console.log('Datenbankverbindung geschlossen.');
            }
        });
    }
}


async function SynonumOposit(useDB, limit) {
    let wordList = [];
    try {
        const listEntries = await getRandomErgebnis(useDB, limit, 'SynonymOposit');

        return listEntries;
    } catch (err) {
        console.error('Error fetching data:', err);
        throw err;
    } finally {
        useDB.close((err) => {
            if (err) {
                console.error(err.message);
            } else {
                // console.log('Datenbankverbindung geschlossen.');
            }
        });
    }
}

async function Heoren(useDB, limit) {
    try {
        const listEntries = await getRandomErgebnis(useDB, limit, 'Heoren');

        return listEntries;
    } catch (err) {
        console.error('Error fetching data:', err);
        throw err;
    } finally {
        useDB.close((err) => {
            if (err) {
                console.error(err.message);
            } else {
                // console.log('Datenbankverbindung geschlossen.');
            }
        });
    }
}
async function getRandomErgebnis(db, limit, mode) {

    if (mode === 'ExamplesVerb') {
        return new Promise((resolve, reject) => {
            const sql = `SELECT 
                            D.id, 
                            D.Verb AS D, 
                            P.Verb AS P,
                            D.Voice,
                            E.EVoice,
                            E.Deutsch,
                            e.Persisch
                        FROM 
                            Deutsch D
                        INNER JOIN 
                            Examples E ON D.id = E.deutschId
                        INNER JOIN 
                            Persisch P ON D.id = P.deutschId
                        WHERE 
                            D.Type = 'فعل'
                        GROUP BY 
                            D.id, D.Verb, D.Voice, P.Verb, E.EVoice, E.Deutsch
                        ORDER BY 
                            RANDOM()
                        LIMIT ?`;

            db.all(sql, [limit], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    if (mode === 'ExamplesNomen') {
        return new Promise((resolve, reject) => {
            const sql = `SELECT 
                                D.id,
                                D.Type, 
                                D.Verb as Nomen,
                                E.Deutsch,
                                P.Verb as PNomen,
                                e.Persisch
                            FROM 
                                Deutsch D
                            INNER JOIN 
                                Examples E ON D.id = E.deutschId
                            INNER JOIN 
                                Persisch P ON D.id = P.deutschId
                            WHERE 
                                D.Type <> 'فعل'
                            GROUP BY 
                                D.id, D.Verb, E.Deutsch, P.Verb, E.Persisch
                            ORDER BY 
                                RANDOM()
                            LIMIT ?`;

            db.all(sql, [limit], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }
    else if (mode === 'SynonymOposit') {

        return new Promise((resolve, reject) => {
            const sql = `SELECT 
                            D.id, 
                            D.Verb AS D, 
                            P.Verb AS P,
                            SP.Synonym,
                            SP.Opposite
                        FROM 
                            Deutsch D
                        INNER JOIN 
                            SynonymOpposite SP ON D.id = SP.deutschId
                        INNER JOIN 
                            Persisch P ON D.id = P.deutschId
                        WHERE 
                            D.Type = 'فعل'
                        GROUP BY 
                            D.id, D.Verb, P.Verb, SP.Synonym, SP.Opposite
                        ORDER BY 
                            RANDOM()
                        LIMIT ?`;

            db.all(sql, [limit], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });

    }
    else if (mode === 'Heoren') {
        return new Promise((resolve, reject) => {
            const sql = `SELECT 
                            D.id, 
                            E.EVoice,
                            E.Deutsch,
                            E.Persisch
                        FROM 
                            Deutsch D
                        INNER JOIN 
                            Examples E ON D.id = E.deutschId
                        INNER JOIN 
                            Persisch P ON D.id = P.deutschId
                        WHERE 
                            E.EVoice is not null
                            AND E.Deutsch IS NOT NULL 
                            AND (LENGTH(E.Deutsch) - LENGTH(REPLACE(E.Deutsch, ' ', '')) + 1) < 11
                        GROUP BY 
                            D.id, E.EVoice, E.Deutsch, E.Persisch
                        ORDER BY 
                            RANDOM()
                        LIMIT ?`;

            db.all(sql, [limit], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }
}




module.exports = fetchRandomData;
