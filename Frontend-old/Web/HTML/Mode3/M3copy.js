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
            // Passe die Zuweisung an, um die Spans sowohl draggable als auch droppable zu machen
            words[i] = `<span id="word${i}" class="blank" draggable="true" ondragstart="drag(event)" ondrop="drop(event)" ondragover="allowDrop(event)">_____</span>`;
            
        }
    }
}

function createElements(objekt, bantwort) {
    const optionsContainer = document.getElementById("options");
    info.textContent = `Deine Punkte sind : ${punkt}`;
    const sentenceHTML = words.join(" ");

    deleteOptions(optionsContainer);

    document.getElementById("persisch").innerHTML = objekt.Persisch;
    document.getElementById("sentence").innerHTML = sentenceHTML;
    let options = [];
    
    while (options.length < anzahl) {
        const randindex = Math.floor(Math.random() * m1Org.length);
        let textD1 = m1Org[randindex].Deutsch;
        let textD = textD1.split(" ");
        const randSplit = Math.floor(Math.random() * textD.length);
        const randomOption = textD[randSplit];
        if (randomOption !== undefined && randomOption !== '' && randomOption.length > 2 && !options.includes(randomOption)) {
            options.push(randomOption);
        }
    }
    
    for (let i = 0; i < anzahl; i++) {
        if (bantwort[i].length > 1) {
            options.splice((options.length + 1) * Math.random() | 0, 0, bantwort[i]);
        }
    }

    options.forEach((option, index) => {
        const button = document.createElement("button");
        button.textContent = option;
        button.className = "option-button";
        button.draggable = true;
        button.id = 'option-' + index;
        button.ondragstart = (ev) => drag(ev);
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
    
    sentenceElement.querySelectorAll('span').forEach(span => {
        innerHTMLs.push(span.innerHTML);
    });
    innerHTMLs.push(sentenceElement.lastChild.textContent.trim());

    
    removedWords = innerHTMLs;

    const antwort = sindListenGleich(innerHTMLs, bantwort);
    

    let indexExists = history.some(entry => entry.index === counter);

    if (antwort) {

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
        listVorbereiten();
    }
}

function allowDrop(ev) {
    ev.preventDefault();
}

function drag(ev) {
    if (!ev.target.id) {
        ev.target.id = 'dragged-' + Math.random().toString(36).substr(2, 9);
    }
    ev.dataTransfer.setData("text", ev.target.id);
    const checkIcon = document.getElementById("check");
    checkIcon.src = "./checkBlack.png";

}

function updateOptionsAndPlaceholders(draggedElement, dropTarget) {
    // Text des gezogenen Elements
    var draggedText = draggedElement.textContent || draggedElement.innerText;
    
    // Text des Drop-Ziels
    var dropTargetText = dropTarget.innerHTML;

    // Tausche den Text zwischen den beiden Elementen
    dropTarget.innerHTML = draggedText;
    draggedElement.innerHTML = dropTargetText;

   
    // 

    // Zeige beide Elemente wieder an
    // if(dropTargetText == "_____"){
    //     draggedElement.style.display = 'none';
    // }else{
    //     draggedElement.style.display = 'inline-block';
    // }
    draggedElement.style.display = 'inline-block';
    // draggedElement.style.color = 'black !important';
    // draggedElement.style.display = 'inline-block';
    dropTarget.style.display = 'inline-block';
    

    const options = Array.from(document.querySelectorAll('.option-button'));


    options.forEach(opt => {
        if( opt.innerHTML == "_____"){
            opt.style.display = "none";
        }
    })
    

}

function drop(ev) {
    ev.preventDefault();

    var data = ev.dataTransfer.getData("text");
    var draggedElement = document.getElementById(data);

    if (draggedElement) {
        updateOptionsAndPlaceholders(draggedElement, ev.target);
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