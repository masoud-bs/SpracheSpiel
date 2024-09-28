// import niv from '../HauptMenu/Menu.js';
let m1Org, m1Copy, example, words, objekt, persisch;
let counter = 0, punkt = 50;
let live = 5;
let history = [], randomIndex = [], removedWords = [];
let lost = 0;
let bantwort;

// console.log(niv);

const container = document.getElementById('heartsContainer');
const feedback = document.getElementById("feedback");
const info = document.getElementById("info");
async function loadJSONData() {

    let data =  sessionStorage.getItem('data');
    // sessionStorage.clear();
    m1Org = JSON.parse(data);
    console.log(m1Org);

    m1Copy = structuredClone(m1Org);
    hearts();
    listVorbereiten();

    //alt Skript 
    // x = JSON.parse(x);
    // fetch(`https://deutschkenntnis.onrender.com/api/Json`)
    //     .then(response => {
    //         if (!response.ok) {
    //             throw new Error('Fehler beim Laden der JSON-Daten');
    //         }
    //         return response.json();
    //     })
    //     .then(data => {
    //         console.log(data);
    //         m1Org = data; 
    //         m1Copy = structuredClone(m1Org);
    //         hearts();
    //         listVorbereiten();
    //     })
    //     .catch(error => {
    //         console.error('Fehler beim Laden der JSON-Daten:', error);
    //     });
}



function listVorbereiten() {

    stopAnimation();
    // objekt = m1Org[counter];
    initializeExercise(m1Org[counter]);
}

function findeVerb(objekt) {
    randomIndex = [], removedWords = [];
    objekt.D = objekt.D.replace(/\u00AD/g, '');
    example = objekt.Deutsch.replace(/ß/g, "ss");
    // example = example.toLowerCase();
    example = example.replace(',', " ,");
    words = example.split(" ");
    let len = objekt.Verbs.length;
    
    if (len == 0){
        counter++;
        listVorbereiten();
    } else {
        for (let i = 0; i < len; i++) {
            let element = objekt.Verbs[i];
            objekt.Verbs[i] = element.replace(/ß/g, "ss");
            // objekt.Verbs[i] = element.toLowerCase();
        }
    }   
}


function createSpan(words, verbs) { 
    let breakloop = false;
    
    for (let i = 0; i < words.length; i++) {
        let elem = words[i].toLowerCase();
        if (verbs.includes(elem)) {
            randomIndex.push([i]);
            removedWords.push(words[i]);
            words[i] = '<span class="blank">____</span>';
            //Für trenbare Verben !!! ist Hier
            breakloop = true;
        }
        if (breakloop) {
            break;
        }
    }
}

function createElements(objekt) {
    const optionsContainer = document.getElementById("options");
    deleteOptions(optionsContainer);
    
    info.textContent = `Deine Punkte is : ${punkt}`;
    // info.style.te

    const sentenceHTML = words.join(" ");
    document.getElementById("persisch").innerHTML = objekt.Persisch;
    document.getElementById("sentence").innerHTML = sentenceHTML;
    let options = [];

    while (options.length < 5) {
        const randindex = Math.floor(Math.random() * m1Org.length);
        const randomOption = m1Org[randindex].Verbs[0];

        if (randomOption !== undefined && randomOption !== '' && randomOption !== objekt.Verbs[objekt.Verbs.length - 1]){
            const lenRandom = randomOption.split(" ");

            if (!options.includes(randomOption) && lenRandom.length < 2) {
                options.push(randomOption);
            }
        }

        // console.log(m1Org[randomindex].Verbs);
    }

    let bAntwort = `${objekt.Verbs[1]}${objekt.Verbs[0]}`;
    bAntwort = bAntwort.replace(/null|undefined/g, '');
    bAntwort = bAntwort.replace(/ß/g, "ss");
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

function initializeExercise(obj) {
    objekt = obj;
    findeVerb(objekt);
    createSpan(words, objekt.Verbs);
    createElements(objekt);
    m1Copy.splice(counter,1);

}

function checkAnswer(selectedWord, removedWord , index, objekt) {

    const buttons = document.getElementsByClassName("option-button");

    let indexExists = history.some(entry => entry.index === counter);
    let answerStatus;
    
    
    if (selectedWord === removedWord) {

        startAnimation();

        feedback.textContent = "Richtig!";  feedback.style.color = "rgb(0 255 250)"; 

        document.getElementById("sentence").innerHTML = example;

        for (let i = 0; i < randomIndex.length; i++) {
            words[randomIndex[i]] = `<u>${objekt.Verbs[i]}</u>`;
        }

        const sentenceHTML = words.join(" ");
        document.getElementById("sentence").innerHTML = sentenceHTML;

        buttons[index].style.background = 'green';
        [...document.getElementsByClassName("option-button")].forEach(button => button.disabled = true);


        answerStatus = 'Richtig';
        
        document.getElementById("wordsBedeutung").innerHTML = objekt.P;
        document.getElementById("verb").innerHTML = objekt.D;

        //checkbox Check
        const checkbox = document.getElementById("inputCheckbox");
        if (checkbox.checked) {
            setTimeout(() => {
                navButton('ArrowRight');
            }, 1000);
        }
        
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
        history.push({index: counter, antwort: answerStatus, erlaub: 'nein'});
        answerStatus === 'Richtig' ? punkt += 10 : null;
        if (punkt % 100 === 0){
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

function addHearts() {
    const heartsContainer = document.getElementById('heartsContainer');
    let images = heartsContainer.getElementsByTagName('img');

    for (let i = 0; i <= images.length -1; i++) {
            
        // if (images[i].src == "https://deutschkenntnis.onrender.com/heartLost.png") {
        if (images[i].src == "http://localhost:3000/heartLost.png") {
            
            // images[i].src = "https://deutschkenntnis.onrender.com/heart.png"
            images[i].src = "http://localhost:3000/heart.png"
            
            break;
        }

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
        leftText.appendChild(document.createTextNode(m1Org[item.index].D));
        
        const centerText = document.createElement('span');
        centerText.classList.add('center-text');
        centerText.appendChild(document.createTextNode(m1Org[item.index].P));
        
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



//SETSCORE GO TO HOMEPAGE  ----------------------------------------------------------------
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


function endGame() {
    document.getElementsByClassName('popup')[0].style.display = 'block';
}

function preventFocus (evt){
    evt.preventDefault();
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
  


loadJSONData();