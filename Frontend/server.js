const fs = require('fs');
const express = require('express');
const path = require('path');
const cors = require('cors'); 
const fetchRandomData = require('./databaseHandler.js');
// const setScore = require('./dataImporter.js');
const { setScore, getScore, getUser, createUser } = require('./dataImporter.js');
const jsonPfad = path.join(__dirname, 'Web', 'HTML', 'Data', 'data.json');
const infosPfad = path.join(__dirname, 'Web', 'HTML', 'Data', 'infos.json');
// const { fetchRandomDataWithAllExamples, setScore } = require('./databaseHandler.js');

const PORT = process.env.PORT || 3000;
const app = express();

app.use(cors());

app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'SignUp')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Index')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Icons')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Mode1')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Mode2')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Mode3')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Mode4')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Data')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'Web', 'HTML', 'Index', 'Index.html'));
});

app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, 'Web', 'HTML', 'SignUp', 'signUp.html')); // signup.html muss im gleichen Verzeichnis liegen
});

let server; // Die Variable server außerhalb der Callback-Funktion definieren

//testfdgdfrgdfxgfgfd
app.get('/api/data', async (req, res) => {
    try {
        // Abrufen der Daten
        const wordList = await fetchRandomData(req.query.niveau, req.query.limit, req.query.game);
        
        res.json(wordList);
    } catch (err) {
        console.error('Fehler beim Abrufen der Daten:', err.message);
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


app.get('/api/getUsers', async (req, res) => {
    try {

        
        let userInfo;
        const name = req.query.name;
        const pass = req.query.pass;
        const action = req.query.re;
        
        // console.log('SERVER' , action);

        if (!name || !pass || !action) {
            return res.status(400).json({ error: 'Parameter "name" und "pass" sind erforderlich.' });
        }
        

        if (action === 'in') {
            userInfo = await getUser(name, pass);
        } else if (action === 'up') {
            userInfo = await createUser(name, pass);
        }

        res.json(userInfo);

    } catch (error) {
        console.error('Fehler beim Abrufen des Benutzers:', error);
        res.status(500).json({ error: 'Interner Serverfehler.' });
    }
});


// app.get('/api/getScore', async (req, res) => {
//     try {

//         // const wordList = await fetchRandomData(req.query.niveau, req.query.limit, req.query.game);
//         const { name } = req.query.name; // Name aus dem Anfrage-Query extrahieren

//         if (!name) {
//             return res.status(400).json({ error: 'Parameter "name" ist erforderlich.' });
//         }
//         // Score aus der Datenbank abrufen
//         const score = await getScore(name);
        
//         const jsonString = JSON.stringify(score);

//         // fs.unlink(infosPfad, (err) => {
//         //     if (err && err.code !== 'ENOENT') {
//         //         console.error('Fehler beim Löschen der Datei', err);
//         //     } else {
//         //         // console.log('Datei erfolgreich gelöscht');
                
//         //         fs.writeFile(infosPfad, jsonString, (err) => {
//         //             if (err) {
//         //                 console.error('Fehler beim Schreiben der Datei', err);
//         //             } else {
//         //                 // console.log('Datei erfolgreich überschrieben');
//         //             }
//         //         });
//         //     }
//         // });
//         // window.localStorage.setItem('spielDaten', JSON.stringify(score));
//         // res.status(200).json(score);
//         // res.status(200).sendFile(JSON.stringify(score));
//     } catch (error) {
//         console.error('Fehler beim Abrufen des Scores:', error.message);
//         res.status(500).json({ error: 'Interner Serverfehler.' });
//     }
// });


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
    console.log(`Server läuft unter https://deutschkenntnis.onrender.com/:${PORT}`);
    console.log(`Server läuft unter http://localhost:3000`);
});
