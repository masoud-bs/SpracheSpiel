const fs = require('fs');
const express = require('express');
const path = require('path');
const fetchRandomData = require('./databaseHandler.js');
// const setScore = require('./dataImporter.js');
const { setScore, getScore } = require('./dataImporter.js');
const jsonPfad = path.join(__dirname, 'Web', 'HTML', 'Data', 'data.json');
const infosPfad = path.join(__dirname, 'Web', 'HTML', 'Data', 'infos.json');
// const { fetchRandomDataWithAllExamples, setScore } = require('./databaseHandler.js');

const app = express();
const PORT = 3000;
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Index')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Icons')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Mode1')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Mode2')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Mode3')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Data')));

let server; // Die Variable server außerhalb der Callback-Funktion definieren

app.get('/api/data', async (req, res) => {
    console.log(req.query);

    try {
        const wordList = await fetchRandomData(req.query.niveau, req.query.limit, req.query.game);
        // console.log('wordList' );
        const jsonString = JSON.stringify(wordList);
        // console.log('wordList2');
        fs.unlink(jsonPfad, (err) => {
            if (err && err.code !== 'ENOENT') {
                console.error('Fehler beim Löschen der Datei', err);
            } else {
                console.log('Datei erfolgreich gelöscht');
                
                fs.writeFile(jsonPfad, jsonString, (err) => {
                    if (err) {
                        console.error('Fehler beim Schreiben der Datei', err);
                    } else {
                        console.log('Datei erfolgreich überschrieben');
                    }
                });
            }
        });
        // res.json(wordList);
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.get('/api/setScore', async (req, res) => {
    try {
        console.log('Anfrageparameter:', req.query);
        const { name, punkte, niveau, modus } = req.query; // Parameter aus dem Anfrage-Query extrahieren

        // Sicherstellen, dass alle erforderlichen Parameter vorhanden sind
        if (!name || !punkte || !niveau || !modus) {
            return res.status(400).json({ error: 'Fehlende erforderliche Parameter.' });
        }

        // Punkte in die Datenbank einfügen oder aktualisieren
        await setScore({ name, punkte: parseInt(punkte, 10), niveau, modus });

        // Erfolgsmeldung zurückgeben
        res.status(200).json({ message: 'Score erfolgreich gespeichert.' });
    } catch (error) {
        console.error('Fehler beim Speichern des Scores:', error.message);
        res.status(500).json({ error: 'Interner Serverfehler.' });
    }
});


app.get('/api/getScore', async (req, res) => {
    try {
        const { name } = req.query; // Name aus dem Anfrage-Query extrahieren
        if (!name) {
            return res.status(400).json({ error: 'Parameter "name" ist erforderlich.' });
        }
        // Score aus der Datenbank abrufen
        const score = await getScore(name);
        console.log('score', score);
        const jsonString = JSON.stringify(score);

        fs.unlink(infosPfad, (err) => {
            if (err && err.code !== 'ENOENT') {
                console.error('Fehler beim Löschen der Datei', err);
            } else {
                // console.log('Datei erfolgreich gelöscht');
                
                fs.writeFile(infosPfad, jsonString, (err) => {
                    if (err) {
                        console.error('Fehler beim Schreiben der Datei', err);
                    } else {
                        // console.log('Datei erfolgreich überschrieben');
                    }
                });
            }
        });
        // window.localStorage.setItem('spielDaten', JSON.stringify(score));
        // res.status(200).json(score);
        // res.status(200).sendFile(JSON.stringify(score));
    } catch (error) {
        console.error('Fehler beim Abrufen des Scores:', error.message);
        res.status(500).json({ error: 'Interner Serverfehler.' });
    }
});


app.get('/api/Json', async (req, res) => {
    console.log(req.query);
    try {
        const jsonData = fs.readFileSync(jsonPfad, 'utf-8');
        // console.log(jsonData);
        const data = JSON.parse(jsonData);
        res.json(data);
    } catch (err) {
        console.error('Fehler beim Laden der JSON-Daten:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});




server = app.listen(PORT, () => { // Die Variable server in der Callback-Funktion von app.listen zuweisen
    console.log(`Server läuft unter http://localhost:${PORT}`);
});
