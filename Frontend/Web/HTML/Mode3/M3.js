let m1Org, m1Copy, example, words;
let counter = 0, punkt = 50;
let live = 5;
let history = [], randomIndex = [], removedWords = [];
let lost = 0;
let bantwort;
let anzahl = 0;

const container = document.getElementById('heartsContainer');
const feedback = document.getElementById("feedback");
const info = document.getElementById("info");
const sentenceElement = document.getElementById("sentence");

function loadJSONData() {
    let data =  sessionStorage.getItem('data');
    // sessionStorage.clear();
    m1Org = JSON.parse(data);
    m1Copy = structuredClone(m1Org);
    console.log(m1Org);
    hearts();
    listVorbereiten();
}



function listVorbereiten() {
    const checkIcon = document.getElementById("check");
    checkIcon.src = "./checkBlack.png";
    stopAnimation();
    initializeExercise(m1Org[counter]);
}

function findeVerb(objekt) {
    randomIndex = [], removedWords = [];
    example = objekt.Deutsch;
    words = example.split(" ");
    bantwort = structuredClone(words);
    
    const audio = document.getElementById("audio");
    audio.src = objekt.EVoice;
}


function createSpan() {
    anzahl = 0;
    for (let i = 0; i < words.length; i++) {
        if (words[i].length > 1) {
            anzahl++;
            words[i] = `<span id="word${i}" class="blank" onclick="removeFromSentence(${i})">___</span>`;
        }
    }
}

function createElements(objekt, bantwort) {
    const optionsContainer = document.getElementById("options");
    info.textContent = `Deine Punkte sind: ${punkt}`;
    const sentenceHTML = words.join(" ");

    deleteOptions(optionsContainer);

    document.getElementById("persisch").innerHTML = objekt.Persisch;
    document.getElementById("sentence").innerHTML = sentenceHTML;
    let options = [];

    // Generiere zufällige Optionen
    while (options.length < 12 - anzahl) {
        const randindex = Math.floor(Math.random() * m1Org.length);
        let textD1 = m1Org[randindex].Deutsch;
        let textD = textD1.split(" ");
        const randSplit = Math.floor(Math.random() * textD.length);
        const randomOption = textD[randSplit];
        if (randomOption !== undefined && randomOption !== '' && randomOption.length > 2 && !options.includes(randomOption)) {
            options.push(randomOption);
        }
    }

    // Füge die richtigen Antworten zu den Optionen hinzu
    for (let i = 0; i < anzahl; i++) {
        if (bantwort[i].length > 1) {
            options.splice((options.length + 1) * Math.random() | 0, 0, bantwort[i]);
        }
    }

    // Erstelle Buttons für die Optionen und verknüpfe sie mit einem Klickereignis
    options.forEach((option, index) => {
        const button = document.createElement("button");
        button.textContent = option;
        button.className = "option-button";
        button.onclick = () => addToList(button.innerText, index);
        button.id = 'option-' + index;
        optionsContainer.appendChild(button);
    });
}

function addToList(word, index) {
    feedback.textContent = '';
    const blanks = document.querySelectorAll('.blank');
    for (let i = 0; i < blanks.length; i++) {
        if (blanks[i].innerHTML === '___') {
            blanks[i].innerHTML = word;
            blanks[i].setAttribute("data-option-index", index); // Speichere den Index, um ihn später zu verwenden
            document.getElementById('option-' + index).remove(); // Entferne den Button nach der Auswahl
            break;
        }
    }
}

function removeFromSentence(spanIndex) {
    feedback.textContent = '';
    const checkIcon = document.getElementById("check");
    checkIcon.src = "./checkBlack.png";
    const span = document.getElementById(`word${spanIndex}`);
    const optionIndex = span.getAttribute("data-option-index"); // Hole den Index des entfernten Buttons

    if (span.innerHTML !== '___') {
        const word = span.innerHTML;
        span.innerHTML = '___'; // Setze den Platzhalter wieder zurück

        // Füge den entfernten Button wieder zu den Optionen hinzu
        const optionsContainer = document.getElementById("options");
        const button = document.createElement("button");
        button.textContent = word;
        button.className = "option-button";
        button.onclick = () => addToList(button.innerText, optionIndex);
        button.id = 'option-' + optionIndex;
        optionsContainer.appendChild(button);
    }
}

function deleteOptions(optionsContainer) {
    //delete Options Buttons, if available
    [...optionsContainer.getElementsByClassName("option-button")].length > 0 && 
    [...optionsContainer.getElementsByClassName("option-button")].forEach(button => button.remove());
    //delete Zeile
    document.getElementById("persisch").innerHTML = '';
    document.getElementById("sentence").innerHTML = '';
    feedback.textContent = '';
}



function initializeExercise(objekt) {

    findeVerb(objekt);
    createSpan();
    createElements(objekt, bantwort);
    m1Copy.splice(counter,1);

}

function sindListenGleich(liste1, liste2) {
    if (liste1.length !== liste2.length) {
        return false;
    }
    for (let i = 0; i < liste1.length; i++) {
        if (liste1[i] !== liste2[i]) {

            return false;
        }
    }
    return true;
}

function checkAnswer() {

    
    let innerHTMLs = []; 
    
    let allFilled = true; 

    sentenceElement.querySelectorAll('span').forEach(span => {
        if (span.innerHTML === '___') {
            allFilled = false; 
        }
        innerHTMLs.push(span.innerHTML);
    });
    
    if (!allFilled) {
        feedback.textContent = 'Bitte fülle alle Lücken aus, bevor du die Antwort überprüfst.';
        feedback.style.color = 'orange';
        return; // Beende die Funktion, wenn nicht alle Platzhalter gefüllt sind
    }
    
    innerHTMLs.push(sentenceElement.lastChild.textContent.trim());
    
    removedWords = innerHTMLs;

    const antwort = sindListenGleich(innerHTMLs, bantwort);
    

    let indexExists = history.some(entry => entry.index === counter);

    if (antwort) {

        startAnimation();
        const checkIcon = document.getElementById("check");
        checkIcon.src = "./checkGreen.png";

        sentenceElement.querySelectorAll('span').forEach(span => {
            span.style.color = '#57ff22';
        });
        
        [...document.getElementsByClassName("option-button")].forEach(button => button.draggable = false);

        answerStatus = 'Richtig';

        document.getElementById("persisch").style.display = "block";
        
    } else {

        const checkIcon = document.getElementById("check");
        checkIcon.src = "./checkRed.png";

        sentenceElement.querySelectorAll('span').forEach(span => {
            span.style.color = 'rgb(255 118 34)';
        });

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

        document.getElementById("persisch").style.display = "none";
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
        li.appendChild(document.createTextNode(m1Org[item.index].Deutsch));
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

function heartsRemove() {
    // const imageBasePath = 'https://deutschkenntnis.onrender.com/heartLost.png';
    const imageBasePath = 'http://localhost:3000/heartLost.png';
    const images = container.getElementsByTagName('img'); 
    
    if (images.length > 0) {

        for (let i = images.length - 1; i >= 0; i--) {
            
            if (images[i].src == "http://localhost:3000/heart.png") {
            // if (images[i].src == "https://deutschkenntnis.onrender.com/heart.png") {
                
                lost++;
                // images[i].src = "https://deutschkenntnis.onrender.com/heartLost.png";
                images[i].src = "http://localhost:3000/heartLost.png";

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

async function menu() {
    let infoStorage = JSON.parse(localStorage.getItem("spielDaten"));
    const nivau = localStorage.getItem("niv");
    let score = infoStorage.scores[0];
    
    if (score.hasOwnProperty(nivau)) {
        if (punkt > score[nivau] ) {
            score[nivau] = punkt;
            localStorage.setItem("spielDaten", JSON.stringify(infoStorage));

            try {

                const response = await fetch(`http://localhost:3000/api/setScore?name=${infoStorage.user.username}&punkt=${punkt}&niveau=${nivau}`);
                
                if (!response.ok) {
                    throw new Error(`HTTP-Fehler! Status: ${response.status}`);
                }
        
        
                const userInfo = await response.json();
        
                // if (userInfo) {
        
                    // console.log('YEEEES')
                    // console.log(userInfo);
                    // window.location.replace(`http://localhost:3000/menu?name=${userInfo.user.username}`);
                    // window.location.replace(`http://localhost:3000/menu?name=${infoStorage.user.username}`);
        
                // } else {
                //     console.error('Unerwartetes Format der Antwort:', messageSetScore);
                // }
        
            } catch (error) {
                console.error('Fehler:', error);
            }

        }
        window.location.replace(`http://localhost:3000/menu?name=${infoStorage.user.username}`);
    }

    
}


function ergebnis() {

    const ergebnisList = document.getElementById('ergebnisList');
    
    // Überprüfen und alte Inhalte entfernen, um Duplikate zu vermeiden
    ergebnisList.innerHTML = '';

    const ul = document.createElement('ul');

    history.forEach(item => {

        const li = document.createElement('li');
        const icon = document.createElement('img');
        
        if  (item.antwort === "Falsch") {

            icon.src = './false.png'; 
            icon.alt = 'Icon';
            icon.style.width = '15px'; 
            icon.style.marginRight = '7px';

        } else {

            icon.src = './richtig.png'; 
            icon.alt = 'Icon';
            icon.style.width = '15px'; 
            icon.style.marginRight = '7px';

        }
        
        const leftText = document.createElement('span');
        leftText.classList.add('left-text');
        leftText.appendChild(document.createTextNode(m1Org[item.index].Deutsch));
        
        const centerText = document.createElement('span');
        centerText.classList.add('center-text');
        centerText.appendChild(document.createTextNode(m1Org[item.index].Persisch));
        
        li.appendChild(icon);
        li.appendChild(leftText);
        li.appendChild(centerText);
        
        ul.appendChild(li);
    });

    ergebnisList.appendChild(ul);

    // Zeige das Popup an
    document.getElementById('popupContainer').style.display = 'flex';
}

// Funktion zum Schließen des Popups
function closePopup() {
    document.getElementById('popupContainer').style.display = 'none';
}

function endGame() {
    document.getElementsByClassName('popup')[0].style.display = 'block';
}

function startAnimation() {
    const nextBtn = document.getElementById("nextBtn");
    nextBtn.disabled = false;
    nextBtn.style.animationPlayState = "running";
    nextBtn.style.setProperty('--beforeAnimation-play-state', 'running');
}
  
  // Funktion zum Stoppen der Animation
function stopAnimation() {
    const nextBtn = document.getElementById("nextBtn");
    nextBtn.disabled = true;
    nextBtn.style.animationPlayState = "paused";
    nextBtn.style.setProperty('--beforeAnimation-play-state', 'paused');
}

function closePopup() {
    document.getElementById('popupContainer').style.display = 'none';
}


loadJSONData();