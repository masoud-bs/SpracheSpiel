let m1Org, m1Copy, example, words;
let counter = 0, punkt = 50;
let live = 5;
let history = [], randomIndex = [], removedWords = [];
let lost = 0;
let bantwort;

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

}



function listVorbereiten() {
    stopAnimation();
    initializeExercise(m1Org[counter]);
}

function findeWord(objekt) {
    randomIndex = [], removedWords = [];
    example = objekt.Deutsch.replace(',', " ,");
    example = example.toLowerCase();
    words = example.split(" ");
    


    // if (objekt.Type === "اسم"){
    //     let makeVerb;
    //     do {
    //         makeVerb = Math.floor(Math.random() * words.length);
    //     } while (words[makeVerb].length < 4);
    //         objekt.Verbs.push(words[makeVerb]);
    // } else {
    //     for (let i = 0; i < len; i++) {
    //         let element = objekt.Verbs[i];
    //         objekt.Verbs[i] = element.replace(/ß/g, "ss");
    //     }
    // }   
}



function createSpan(words, objekt) {
    const typ = objekt.Type;
    const nomen = objekt.Nomen;

    const regex = new RegExp(nomen, 'i'); // 'i' für case-insensitive Suche

    for (let i = 0; i < words.length; i++) {

        if (regex.test(words[i])) {
            randomIndex.push([i]);

            if (typ !== "اسم") {
                removedWords.push(words[i]);
            } else {
                
                const capitalizedNomen = words[i].charAt(0).toUpperCase() + words[i].slice(1);
                removedWords.push(capitalizedNomen);
            }

            words[i] = '<span class="blank">____</span>';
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
        const randomOption = m1Org[randindex].Nomen;

        if (randomOption !== undefined && randomOption !== '' && randomOption !== objekt.Nomen){
            // const lenRandom = randomOption.split(" ");
            
            if (objekt.Type !== "اسم") {
                options.push(randomOption);
            } else {
                options.push(randomOption.charAt(0).toUpperCase() + randomOption.slice(1));
            }
            // if (!options.includes(randomOption) && lenRandom.length < 2) {
            //     options.push(randomOption);
            // }
        }

        // console.log(m1Org[randomindex].Verbs);
    }

    // let bAntwort = `${objekt.Nomen}`;
    // bAntwort = bAntwort.replace(/null|undefined/g, '');
    // bAntwort = bAntwort.replace(/ß/g, "ss");
    options.splice((options.length + 1) * Math.random() | 0, 0, removedWords[0]);
    options.forEach((option, index) => {
        const button = document.createElement("button");
        button.textContent = option;
        button.className = "option-button";
        button.onclick = () => checkAnswer(option, removedWords[0], index, objekt);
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

    findeWord(objekt);
    createSpan(words, objekt);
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
            words[randomIndex[i]] = `<u>${removedWord}</u>`;
        }

        const sentenceHTML = words.join(" ");
        document.getElementById("sentence").innerHTML = sentenceHTML;

        buttons[index].style.background = 'green';
        [...document.getElementsByClassName("option-button")].forEach(button => button.disabled = true);

        answerStatus = 'Richtig';
        
        document.getElementById("wordsBedeutung").innerHTML = objekt.PNomen;


        

        if (objekt.Type !== "اسم") {
            document.getElementById("verb").innerHTML = objekt.Nomen;
        } else {
            document.getElementById("verb").innerHTML = objekt.Nomen.charAt(0).toUpperCase() + objekt.Nomen.slice(1);
        }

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
        leftText.appendChild(document.createTextNode(m1Org[item.index].Nomen));
        
        const centerText = document.createElement('span');
        centerText.classList.add('center-text');
        centerText.appendChild(document.createTextNode(m1Org[item.index].PNomen));
        
        li.appendChild(icon);
        li.appendChild(leftText);
        li.appendChild(centerText);
        
        ul.appendChild(li);
    });

    ergebnisList.appendChild(ul);

    // Zeige das Popup an
    document.getElementById('popupContainer').style.display = 'flex';
}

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

async function menu() {
    let infoStorage = JSON.parse(localStorage.getItem("spielDaten"));
    let nivau = localStorage.getItem("niv");
    // console.log('Punkt:', punkt);  
    try {
        const response = await fetch(`http://localhost:3000/api/setScore?name=${infoStorage.user.username}&punkt=${punkt}&niveau=${localStorage.getItem("niv")}`);
        
        if (!response.ok) {
            throw new Error(`HTTP-Fehler! Status: ${response.status}`);
        }

        const userInfo = await response.json();

        if (userInfo) {

            let userScore = infoStorage.scores[0];

            if (userScore && userScore.hasOwnProperty(nivau)) {
                userScore[nivau] = punkt;  // Setze den Punktwert für das entsprechende Niveau
                console.log("Aktualisierte Scores:", userScore);

                // Speichere die aktualisierten Spiel-Daten zurück in localStorage
                localStorage.setItem("spielDaten", JSON.stringify(spielDaten));
            } else {
                console.log("Unbekanntes Niveau: ", nivau);
            }

            localStorage.setItem("spielDaten", JSON.stringify(infoStorage));

            // localStorage.setItem("punkte", JSON.stringify(userInfo.user.punkte));
            // window.location.replace(`http://localhost:3000/menu?name=${userInfo.user.username}`);
            // window.location.replace(`http://localhost:3000/menu?name=${infoStorage.user.username}`);

        } else {
            console.error('Unerwartetes Format der Antwort:', messageSetScore);
        }

    } catch (error) {
        console.error('Fehler:', error);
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
