
let niv;
let game;
let myList;
let username, kenn;
let benuzerInfos = JSON.parse(localStorage.getItem("spielDaten")); if (benuzerInfos) { document.getElementById('username').placeholder = benuzerInfos.name; }


function onLoad() {

    if (localStorage.getItem('spielDaten')) {

        // let data =  localStorage.getItem('spielDaten');
        // let jdata = JSON.parse(data);
        // let benuzer = jdata.name;
        // username = benuzer;
        // // alert('Willkommen, ' + benuzer + '!');
        // // fetch(`https://deutschkenntnis.onrender.com/api/getScore?name=${benuzer}`);
        // fetch(`http://localhost:3000/api/getScore?name=${benuzer}`);
        
        document.getElementById('nameContainer').style.display = 'none';
        document.getElementById('Container').style.display = 'block';

    } else {
        document.getElementById('nameContainer').style.display = 'block';
        document.getElementById('Container').style.display = 'none';
    }

    // 
    // // // benuzerInfos = JSON.parse(localStorage.getItem("spielDaten"));
    // // if (!benuzerInfos.name) {
    // //     document.getElementById('nameContainer').style.display = 'block';
    // // } else {
    // //     document.getElementById('username').placeholder= benuzerInfos.name;
    // //     document.getElementById('username').value= benuzerInfos.name;
    // //     document.getElementById('nameContainer').style.display = 'none';
    // //     document.getElementById('Container').style.display = 'block';
    // // }
}

document.addEventListener('DOMContentLoaded', (event) => {
    document.getElementById('nameContainer').style.display = 'block';
    // document.getElementById('nameContainer').style.display = 'none';
    document.getElementById('gameContainer').style.display = 'none';
    document.getElementById('GameNivaue').style.display = 'none';
    // selectMode();
});


document.getElementById('loginForm').addEventListener('submit', function(event) {
    event.preventDefault(); // Verhindert das Neuladen der Seite
    submitName(); // Ruft deine Logik zum Übermitteln der Anmeldedaten auf
});


async function submitName() {
    const benutzerName = document.getElementById('username').value;
    const kenn = document.getElementById('password').value;
    const username = benutzerName.toLowerCase();

    if (username && kenn) {
        fetch(`http://localhost:3000/api/getUsers?name=${username}&pass=${kenn}`)
            .then(response => {
                return response.json();
            })
            .then(userInfo => {

                if (userInfo && userInfo.user) {
                    
                    const scores = userInfo.scores[0];  
                    console.log(scores)

                    document.getElementById('nameContainer').style.display = 'none';
                    document.getElementById('Container').style.display = 'block';

                    for (let niveau in scores) {
                        if (niveau !== 'benutzerId') {  
                            let punkte = scores[niveau];
                            document.getElementById('bs' + niveau.toLowerCase()).innerHTML = punkte !== null ? punkte : '0';  // Falls null, setze 0
                        }
                    }

                    
                }
                else {
                    document.getElementById('welcomeMessage').innerText = 'Benutzer oder Password ist falsch.!';
                    document.getElementById('welcomeMessage').style.color = 'red';
                }

            })
            .catch(error => {
                document.getElementById('welcomeMessage').innerText = 'Ein Fehler ist aufgetreten.';
            });
    }
}


function SignOut() {
    // window.location.replace(`http://127.0.0.1:5500/Frontend/Web/HTML/Index/Indexnew.html`);
    window.location.replace(`http://localhost:3000`);
    // window.location.replace(`https://deutschkenntnis.onrender.com`);
}

document.addEventListener('DOMContentLoaded', (event) => {
    const userCircle = document.getElementById('userCircle');
    const dropdownMenu = document.getElementById('dropdownMenu');

    // Toggle the dropdown menu visibility when the user circle is clicked
    // userCircle.addEventListener('click', () => {
    //     dropdownMenu.style.display = dropdownMenu.style.display === 'none' ? 'block' : 'none';
    // });

    // Hide the dropdown menu when clicking outside of it
    // document.addEventListener('click', (event) => {
    //     if (!userCircle.contains(event.target)) {
    //         dropdownMenu.style.display = 'none';
    //     }
    // });

    // Example event handlers for the links
    // editAccountLink.addEventListener('click', (event) => {
    //     event.preventDefault();
    //     alert('Account bearbeiten clicked!');
    // });

    // signOutLink.addEventListener('click', (event) => {
    //     event.preventDefault();
    //     localStorage.removeItem('spielDaten');
    //     window.location.reload();
    // });
});


function selectLevel(level) {
    niv = level;
    document.getElementById('levelContainer').style.display = 'none';   
    document.getElementById('gameContainer').style.display = 'block';   
    document.getElementById('GameNivaue').innerText = 'Niveau : ' + level;   
    document.getElementById('GameNivaue').style.display = 'block';   
}

function selectMode(mode) {
    game = mode;
    document.getElementById('gameContainer').style.display = 'none';
    document.getElementById('GameNivaue').style.display = 'none';
    // document.getElementById('limitContainer').style.display = 'block';
    const runde = 100;
    submitRound(runde);
}

async function submitRound(runde) {
    if (!isNaN(runde)) {
        // let spielDaten = {
        //     name: username,
        //     punkte: 0,
        //     niveau: niv,
        //     modus: game
        // };
        // localStorage.setItem('spielDaten', JSON.stringify(spielDaten));

        try {
            // Zeige den Lade-Spinner
            // document.getElementById('loadingSpinner').style.display = 'block';

            // Abrufen der Daten vom Server
            const response = await fetch(`http://localhost:3000/api/data?game=${game}&niveau=${niv}&limit=${runde * 4}`);
            // const response = await fetch(`https://deutschkenntnis.onrender.com/api/data?game=${game}&niveau=${niv}&limit=${runde * 4}`);
            if (!response.ok) {
                throw new Error('Fehler beim Laden der JSON-Daten');
            }
            const data = await response.json();
            console.log('Empfangene Daten:', data);
            m1Org = data;

            sessionStorage.setItem('data', JSON.stringify(data));

            // document.getElementById('loadingSpinner').style.display = 'none';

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
            // document.getElementById('loadingSpinner').style.display = 'none';
        }
    } else {
        alert('Bitte geben Sie eine Nummer ein!');
    }
}
