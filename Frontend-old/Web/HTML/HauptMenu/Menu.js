// const c = require("spacy");

let niv;
let game;
let myList;
let username, kenn;
// let link = "http://localhost:3000";
let link = "https://deutschkenntnis.onrender.com";


// document.getElementById('mainHead').style.display = 'flex';
document.getElementById('benutzername').innerText = JSON.parse(localStorage.getItem("spielDaten")).user.username;
// document.getElementById('nivauContainer').style.display = 'block';


// function onLoad() {

//     document.getElementById('mainHead').style.display = 'flex';
//                 document.getElementById('benutzername').innerText = userInfo.user.username;
//                 document.getElementById('nivauContainer').style.display = 'block';
//     // if (localStorage.getItem('spielDaten')) {

//     //     // let data =  localStorage.getItem('spielDaten');
//     //     // let jdata = JSON.parse(data);
//     //     // let benuzer = jdata.name;
//     //     // username = benuzer;
//     //     // // alert('Willkommen, ' + benuzer + '!');
//     //     // // fetch(`https://deutschkenntnis.onrender.com/api/getScore?name=${benuzer}`);
//     //     // fetch(`http://localhost:3000/api/getScore?name=${benuzer}`);
        
//     //     document.getElementById('nameContainer').style.display = 'none';
//     //     document.getElementById('nivauContainer').style.display = 'none';
//     //     document.getElementById('nivauContainer').style.display = 'none';

//     // } else {
//     //     document.getElementById('nameContainer').style.display = 'block';
//     //     document.getElementById('nivauContainer').style.display = 'none';
//     // }

//     // 
//     // // // benuzerInfos = JSON.parse(localStorage.getItem("spielDaten"));
//     // // if (!benuzerInfos.name) {
//     // //     document.getElementById('nameContainer').style.display = 'block';
//     // // } else {
//     // //     document.getElementById('username').placeholder= benuzerInfos.name;
//     // //     document.getElementById('username').value= benuzerInfos.name;
//     // //     document.getElementById('nameContainer').style.display = 'none';
//     // //     document.getElementById('Container').style.display = 'block';
//     // // }
// }
// document.addEventListener('DOMContentLoaded', (event) => {
//     console.log('DOM vollständig geladen');
    
//     // Hier legst du fest, ob das nameContainer anfangs angezeigt werden soll oder nicht
//     const benutzerInfos = JSON.parse(localStorage.getItem("spielDaten"));
//     if (benutzerInfos) {
//         // Benutzer ist bereits eingeloggt
//         // document.getElementById('nameContainer').style.display = 'block';
//         // document.getElementById('nivauContainer').style.display = 'block';
//     } else {
//         // Benutzer muss sich anmelden
//         document.getElementById('nameContainer').style.display = 'block';
//         document.getElementById('nivauContainer').style.display = 'none';
//     }
// });

// document.getElementById('loginForm').addEventListener('submit', function(event) {
//     event.preventDefault(); // Verhindert das Neuladen der Seite
//     submitName(); // Ruft die Funktion zum Übermitteln der Anmeldedaten auf
// });

// async function submitName() {
//     const benutzerName = document.getElementById('username').value;
//     const kenn = document.getElementById('password').value;
//     const username = benutzerName.toLowerCase();

//     if (username && kenn) {
//         try {
//             const response = await fetch(`http://localhost:3000/api/getUsers?name=${username}&pass=${kenn}&re=in`);
//             const userInfo = await response.json();
            
//             if (userInfo && userInfo.user) {
//                 // Benutzer erfolgreich eingeloggt
//                 const scores = userInfo.scores[0];

//                 console.log(userInfo);
//                 document.getElementById('nameContainer').style.display = 'none';
//                 document.getElementById('mainHead').style.display = 'flex';
//                 document.getElementById('benutzername').innerText = userInfo.user.username;
//                 document.getElementById('nivauContainer').style.display = 'block';
                const benutzerInfos = JSON.parse(localStorage.getItem("spielDaten"));
                const scores = benutzerInfos.scores[0];

                for (let niveau in scores) {
                    if (niveau !== 'benutzerId') {
                        let punkte = scores[niveau];
                        document.getElementById('bs' + niveau.toLowerCase()).innerHTML = punkte !== null ? punkte : '0';
                    }
                }
//             } else {
//                 document.getElementById('welcomeMessage').innerText = 'Benutzer oder Passwort ist falsch.';
//                 document.getElementById('welcomeMessage').style.color = 'red';
//             }
//         } catch (error) {
//             document.getElementById('welcomeMessage').innerText = 'Ein Fehler ist aufgetreten.';
//             console.error('Fehler:', error);
//         }
//     }
// }



function backToMenu() {
    
    document.getElementById('gameContainer').style.display = 'none';  
    document.getElementById('nivauContainer').style.display = 'block';   

}

function SignOut() {
    // window.location.replace(`http://127.0.0.1:5500/Frontend/Web/HTML/Index/Indexnew.html`);
    window.location.replace(`${link}`);
    // window.location.replace(`http://localhost:3000`);
    // window.location.replace(`https://deutschkenntnis.onrender.com`);
}




function selectLevel(level) {

    niv = level;
    document.getElementById('nivauContainer').style.display = 'none';   
    document.getElementById('gameContainer').style.display = 'block'; 
    document.getElementById('niveau').innerText = level; 
}

// async function signUpPage() { 

//     await fetch(`http://localhost:3000/api/signup`);
//     // window.location.replace(`http://localhost:3000/Frontend/Web/HTML/SignUp/signUp.html`);

// }

function selectMode(mode) {
    game = mode;
    document.getElementById('gameContainer').style.display = 'none';
    // document.getElementById('GameNivaue').style.display = 'none';
    // document.getElementById('limitContainer').style.display = 'block';
    const runde = 100;
    localStorage.setItem('niv', niv);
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
            
            // const response = await fetch(`http://localhost:3000/api/data?game=${game}&niveau=${niv}&limit=${runde * 4}`);
            const response = await fetch(`${link}/api/data?game=${game}&niveau=${niv}&limit=${runde * 4}`);
            // const response = await fetch(`https://deutschkenntnis.onrender.com/api/data?game=${game}&niveau=${niv}&limit=${runde * 4}`);
            if (!response.ok) {
                throw new Error('Fehler beim Laden der JSON-Daten');
            }
            const data = await response.json();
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
