let m1Org, m1Copy, example, words;
let counter = 0, punkt = 50;
let live = 5;
let history = [], randomIndex = [], removedWords = [];
let lost = 0;
let bantwort;
let textFrage;

const container = document.getElementById('heartsContainer');
const feedback = document.getElementById("feedback");
const info = document.getElementById("info");
function loadJSONData() {
    // sessionStorage.clear();
    let data =   sessionStorage.getItem('data');
    m1Org = JSON.parse(data);
    m1Copy = structuredClone(m1Org);
    console.log(m1Org);
    hearts();
    listVorbereiten();
}



function listVorbereiten() {
    initializeExercise(m1Org[counter]);
}

function findeVerb(objekt) {
    
    if (objekt.Synonym) {
        removedWords = objekt.Synonym;
        textFrage = 'Synonym';
    } 
    else if (objekt.Opposite) {
        removedWords = objekt.Opposite;
        textFrage = 'Gegenteil';
    }
}


// function createSpan(words, verbs) {
//     for (let i = 0; i < words.length; i++) {

//         if (verbs.includes(words[i])) {
//             randomIndex.push([i]);
//             removedWords.push(words[i]);
//             words[i] = '<span class="blank">____</span>';
//         }
//     }
// }

function createElements(objekt) {
    const optionsContainer = document.getElementById("options");
    deleteOptions(optionsContainer);
    
    info.textContent = `Deine Punkte is : ${punkt}`;
    // info.style.te

    // words[randomIndex[i]] = `<u>${objekt.Verbs[i]}</u>`;
    // const sentenceHTML = words.join(" ");
    // document.getElementById("sentence").innerHTML = sentenceHTML;
    let color;
    let sentenceHTML;
    if (textFrage === 'Synonym') {
         sentenceHTML = `<u style="font-size: larger; font-weight: bold; color: rgb(2, 199, 28);">${textFrage}</u> : <span style="font-size: larger; font-weight: bold;">${objekt.D}</span>`;
        } else {
         sentenceHTML = `<u style="font-size: larger; font-weight: bold; color: red;">${textFrage}</u> : <span style="font-size: larger; font-weight: bold;">${objekt.D}</span>`;
    }

    // const sentenceHTML = `<b><big>${textFrage}</big></b> :  ${objekt.D}`;
    // console.log('sentenceHTML', sentenceHTML);
    // const sentenceHTML = words.join(" ");
    document.getElementById("persisch").innerHTML = objekt.P;
    document.getElementById("sentence").innerHTML = sentenceHTML;
    let options = [];

    while (options.length < 5) {
        const randindex = Math.floor(Math.random() * m1Org.length);
        const randomOption = m1Org[randindex].D;

        if (randomOption !== undefined && randomOption !== '' && randomOption !== objekt.Synonym){
            options.push(randomOption);
        }

        // console.log(m1Org[randomindex].Verbs);
    }

    let bAntwort = `${objekt.Synonym}`;
    options.splice((options.length + 1) * Math.random() | 0, 0, bAntwort);

    options.forEach((option, index) => {
        const button = document.createElement("button");
        button.textContent = option;
        button.className = "option-button";
        button.onclick = () => checkAnswer(option, bAntwort, index, objekt);
        optionsContainer.appendChild(button);
    });
}

function deleteOptions(optionsContainer) {
    //delete Options Buttons, if available
    [...optionsContainer.getElementsByClassName("option-button")].length > 0 && 
    [...optionsContainer.getElementsByClassName("option-button")].forEach(button => button.remove());
    //delete Zeile
    document.getElementById("persisch").innerHTML = '';
    document.getElementById("sentence").innerHTML = '';
    document.getElementById("wordsBedeutung").innerHTML = '';
    document.getElementById("verb").innerHTML = '';
    feedback.textContent = '';
}

function initializeExercise(objekt) {

    findeVerb(objekt);
    // createSpan(words, objekt.Verbs);
    createElements(objekt);
    m1Copy.splice(counter,1);

}

function checkAnswer(selectedWord, removedWord , index, objekt) {

    const buttons = document.getElementsByClassName("option-button");

    let indexExists = history.some(entry => entry.index === counter);
    let answerStatus;
    
    if (selectedWord === removedWord) {

        feedback.textContent = "Richtig!";  feedback.style.color = "rgb(0 255 250)"; 

        buttons[index].style.background = 'green';
        [...document.getElementsByClassName("option-button")].forEach(button => button.disabled = true);

        answerStatus = 'Richtig';
        
        document.getElementById("verb").innerHTML = removedWord;
        
    } else {
        feedback.textContent = "Falsch, versuch es noch einmal.";
        feedback.style.color = "red";
        
        buttons[index].style.background = 'red';
        buttons[index].disabled = true;
        answerStatus = 'Falsch';
        punkt -= 10;
        info.textContent = `Deine Punkte is : ${punkt}`;
        heartsRemove();
    }

    if (!indexExists) {
        history.push({index: counter, antwort: answerStatus});
        answerStatus === 'Richtig' ? punkt += 10 : null;
        if (punkt % 150 === 0){
            addHearts();
        }
        info.textContent = `Deine Punkte is : ${punkt}`;
    }

    
}
     

document.addEventListener('keydown', function(event) {
    
    if (event.key === 'ArrowRight') {
        navButton('ArrowRight');
    }
});

function navButton(button){
    if (button === 'prev') {
        // feedback.textContent = '';
        // counter--;
        // listVorbereiten();
    } else {
        counter++;
        feedback.textContent = '';
        listVorbereiten();
    }
}

function ergebnis(){
    
    const popupContainer = document.getElementById('popupContainer');
    const ergebnisListeDiv = document.getElementById('ergebnisListe');

    ergebnisListeDiv.innerHTML = "";

    const ul = document.createElement('ul');
    history.forEach(item => {

        const li = document.createElement('li');
        const icon = document.createElement('img');

        if  (item.antwort === "Falsch") {

            icon.src = './false.png'; 
            icon.alt = 'Icon';
            icon.style.width = '24px'; 
            icon.style.marginRight = '10px';

        } else {

            icon.src = './richtig.png'; 
            icon.alt = 'Icon';
            icon.style.width = '24px'; 
            icon.style.marginRight = '10px';

        }

        li.appendChild(icon);
        li.appendChild(document.createTextNode(m1Org[item.index].D));
        // li.appendChild(document.createTextNode(m1Org[item.index].Deutsch));
        
        ul.appendChild(li);
    });

    ergebnisListeDiv.appendChild(ul);
    popupContainer.style.display = 'flex';
    
}

function hearts() {
    
    const imageBasePath = './heart.png';
    // const imageNames = ['image1.png', 'image2.png', 'image3.png', 'image4.png', 'image5.png']; // Bilddateinamen

    // Schleife durch die Bilddateinamen
    for (let i = 0; i < 5; i++) {
        const img = document.createElement('img'); 
        img.src = `/${imageBasePath}`; 
        img.alt = `Bild ${i + 1}`; 
        container.appendChild(img); 
    }
}

function addHearts() {
    const heartsContainer = document.getElementById('heartsContainer');
    let images = heartsContainer.getElementsByTagName('img');

    for (let i = 0; i <= images.length -1; i++) {
            
        if (images[i].src == "https://deutschkenntnis.onrender.com/heartLost.png") {
            
            images[i].src = "https://deutschkenntnis.onrender.com/heart.png"
            console.log('GHALBBBB', images[i].src);
            break;
        }

    }
}

function heartsRemove() {
    const imageBasePath = 'https://deutschkenntnis.onrender.com/heartLost.png';
    const images = container.getElementsByTagName('img'); 
    
    if (images.length > 0) {

        for (let i = images.length - 1; i >= 0; i--) {
            
            if (images[i].src == "https://deutschkenntnis.onrender.com/heart.png") {
                
                lost++;
                images[i].src = "https://deutschkenntnis.onrender.com/heartLost.png";

                if (lost === 5) {
                    console.log('You Lost !');
                    // triggerGameOver();
                    endGame();
                }

                break;
            }

        }
    }
}

// Funktion zum Auslösen des Game Over Zustands beim Laden der Seite
function showGameOver() {
    const overlay = document.getElementById('game-over-overlay');
    const gameOverWindow = document.getElementById('game-over-window');
    
    overlay.classList.add('visible'); // Overlay sichtbar machen
    gameOverWindow.classList.remove('hidden'); // Fenster anzeigen
}

// // Funktion zum Neustarten des Spiels
function menu() {

    let benuzerInfos = JSON.parse(localStorage.getItem("spielDaten"));
    benuzerInfos.punkte = punkt;
    localStorage.setItem("spielDaten", JSON.stringify(benuzerInfos));;
    // alert(benuzerInfos.name);
    fetch(`https://deutschkenntnis.onrender.com/api/setScore?name=${benuzerInfos.name}&punkte=${benuzerInfos.punkte}&niveau=${benuzerInfos.niveau}&modus=${benuzerInfos.modus}`);

    window.location.replace("./Index.html");

}

function endGame() {
    activateBlur();
    showGameOver();
}

function activateBlur() {
    // Füge die Blur-Klasse zum Body hinzu
    // document.body.classList.add('blurred');
    document.querySelector('.container').classList.add('blurred');
    document.querySelector('.nav-buttonn').classList.add('blurred');
    
}

function closePopup() {
    document.getElementById('popupContainer').style.display = 'none';
}

// history.pushState(null, null, location.href);
//     window.onpopstate = function () {
//         history.go(1);
//     };

loadJSONData();