
let niv;
let game;
let myList;
let username;
let benuzerInfos = JSON.parse(localStorage.getItem("spielDaten")); if (benuzerInfos) { document.getElementById('username').placeholder = benuzerInfos.name; }


function onLoad() {
    // // benuzerInfos = JSON.parse(localStorage.getItem("spielDaten"));
    // if (!benuzerInfos.name) {
    //     document.getElementById('nameContainer').style.display = 'block';
    // } else {
    //     document.getElementById('username').placeholder= benuzerInfos.name;
    //     document.getElementById('username').value= benuzerInfos.name;
    //     document.getElementById('nameContainer').style.display = 'none';
    //     document.getElementById('levelContainer').style.display = 'block';
    // }
}

document.addEventListener('DOMContentLoaded', (event) => {
    document.getElementById('nameContainer').style.display = 'block';
    // document.getElementById('nameContainer').style.display = 'none';
    document.getElementById('gameContainer').style.display = 'none';
    // selectMode();
});

function submitName() {

    username = document.getElementById('username').value;
    if (username) {
        alert('Willkommen, ' + username + '!');
        fetch(`http://localhost:3000/api/getScore?name=${username}`);
        
        document.getElementById('nameContainer').style.display = 'none';
        document.getElementById('levelContainer').style.display = 'block';
    } else {
        alert('Bitte geben Sie Ihren Namen ein.');
    }
}

function selectLevel(level) {
    niv = level;
    document.getElementById('levelContainer').style.display = 'none';   
    document.getElementById('gameContainer').style.display = 'block';   
    document.getElementById('GameNivaue').innerText = 'Niveau : ' + level;   
}

function selectMode(mode) {
    game = mode;
    document.getElementById('gameContainer').style.display = 'none';
    // document.getElementById('limitContainer').style.display = 'block';
    const runde = 100;
    submitRound(runde);
}

async function submitRound(runde) {
    if (!isNaN(runde)) {
        let spielDaten = {
            name: username,
            punkte: 0,
            niveau: niv,
            modus: game
        };
        localStorage.setItem('spielDaten', JSON.stringify(spielDaten));

        try {
            // Zeige den Lade-Spinner
            document.getElementById('loadingSpinner').style.display = 'block';

            // Abrufen der Daten vom Server
            const response = await fetch(`http://localhost:3000/api/data?game=${game}&niveau=${niv}&limit=${runde * 4}`);
            if (!response.ok) {
                throw new Error('Fehler beim Laden der JSON-Daten');
            }
            const data = await response.json();
            console.log('Empfangene Daten:', data);
            m1Org = data;

            sessionStorage.setItem('data', JSON.stringify(data));

            document.getElementById('loadingSpinner').style.display = 'none';

            if (game === 'ExamplesVerb') {
                window.location.replace("./M1.html");
            } else if (game === 'SynonymOposit') {
                window.location.replace("./M2.html");
            } else if (game === 'Heoren') {
                window.location.replace("./M3.html");
            } else if (game === 'ExamplesNomen') {
                window.location.replace("./M4.html");
            }
        } catch (error) {
            console.error('Fehler beim Abrufen der Daten:', error.message);
            alert('Es gab einen Fehler beim Abrufen der Spieldaten.');

            // Verstecke den Lade-Spinner bei Fehler
            document.getElementById('loadingSpinner').style.display = 'none';
        }
    } else {
        alert('Bitte geben Sie eine Nummer ein!');
    }
}
