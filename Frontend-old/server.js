const fs = require('fs');
const express = require('express');
const path = require('path');
const cors = require('cors');
const fetchRandomData = require('./databaseHandler.js');
const { setScore, getScore, getUser, createUser } = require('./dataImporter.js');

const jsonPfad = path.join(__dirname, 'Web', 'HTML', 'Data', 'data.json');
const infosPfad = path.join(__dirname, 'Web', 'HTML', 'Data', 'infos.json');

const PORT = process.env.PORT || 3000;
const app = express();

app.use(cors());

// Statische Dateien aus verschiedenen Verzeichnissen bereitstellen
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Index')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'HauptMenu')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'SignUp')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Icons')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Mode1')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Mode2')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Mode3')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Mode4')));
app.use(express.static(path.join(__dirname, 'Web', 'HTML', 'Data')));

// Route für die Anmeldeseite
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'Web', 'HTML', 'Index', 'signIn.html'));
});
app.get('/menu', (req, res) => {
    res.sendFile(path.join(__dirname, 'Web', 'HTML', 'HauptMenu', 'Menu.html'));
});

// Route für die Registrierungsseite
app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, 'Web', 'HTML', 'SignUp', 'signUp.html'));
});

// Route für die Datenabfrage
app.get('/api/data', async (req, res) => {
    try {
        const wordList = await fetchRandomData(req.query.niveau, req.query.limit, req.query.game);
        res.json(wordList);
    } catch (err) {
        console.error('Fehler beim Abrufen der Daten:', err.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Route zum Setzen des Scores
app.get('/api/setScore', async (req, res) => {
    try {
        const { name, punkt, niveau } = req.query;

        if (!name || !punkt || !niveau) {
            return res.status(400).json({ error: 'Fehlende erforderliche Parameter.' });
        }
        
        let userDataWithScores = await setScore({ name, punkt, niveau });
        res.json(userDataWithScores);
        
    } catch (error) {
        console.error('Fehler beim Speichern des Scores:', error.message);
        res.status(500).json({ error: 'Interner Serverfehler.' });
    }
});

// Route zum Abrufen von Benutzern
app.get('/api/getUsers', async (req, res) => {
    try {
        const { name, pass, re: action } = req.query;

        if (!name || !pass || !action) {
            return res.status(400).json({ error: 'Parameter "name", "pass" und "action" sind erforderlich.' });
        }

        let userInfo;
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

// Route zum Laden von JSON-Daten
app.get('/api/Json', async (req, res) => {
    try {
        const jsonData = fs.readFileSync(jsonPfad, 'utf-8');
        const data = JSON.parse(jsonData);
        res.json(data);
    } catch (err) {
        console.error('Fehler beim Laden der JSON-Daten:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Server starten
const server = app.listen(PORT, () => {
    console.log(`Server läuft unter https://deutschkenntnis.onrender.com/:${PORT}/signin`);
    console.log(`Server läuft unter http://localhost:${PORT}`);
});
