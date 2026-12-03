// let link = "http://localhost:3000";
let link = "https://deutschkenntnis.onrender.com";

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
    stopAnimation();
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
    let bAntwort;

    if (objekt.Synonym) {
        bAntwort = `${objekt.Synonym}`;
    } else if (objekt.Opposite) {
        bAntwort = `${objekt.Opposite}`;
    }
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

        startAnimation();

        feedback.textContent = "Richtig!";  feedback.style.color = "rgb(0 255 250)"; 

        buttons[index].style.background = 'green';
        [...document.getElementsByClassName("option-button")].forEach(button => button.disabled = true);

        answerStatus = 'Richtig';
        
        document.getElementById("verb").innerHTML = removedWord;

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
        if (images[i].src == `${link}/heartLost.png`) {
            
            // images[i].src = "https://deutschkenntnis.onrender.com/heart.png"
            images[i].src = `${link}/heart.png`;
            
            break;
        }

    }
}

function heartsRemove() {
    // const imageBasePath = 'https://deutschkenntnis.onrender.com/heartLost.png';
    const imageBasePath = `${link}/heartLost.png`;
    const images = container.getElementsByTagName('img'); 
    
    if (images.length > 0) {

        for (let i = images.length - 1; i >= 0; i--) {
            
            if (images[i].src == `${link}/heart.png`) {
            // if (images[i].src == "https://deutschkenntnis.onrender.com/heart.png") {
                
                lost++;
                // images[i].src = "https://deutschkenntnis.onrender.com/heartLost.png";
                images[i].src = `${link}/heartLost.png`;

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
    const nivau = localStorage.getItem("niv");
    let score = infoStorage.scores[0];
    
    if (score.hasOwnProperty(nivau)) {
        if (punkt > score[nivau] ) {
            score[nivau] = punkt;
            localStorage.setItem("spielDaten", JSON.stringify(infoStorage));

            try {

                const response = await fetch(`${link}/api/setScore?name=${infoStorage.user.username}&punkt=${punkt}&niveau=${nivau}`);
                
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
        window.location.replace(`${link}/menu?name=${infoStorage.user.username}`);
    }

    
}

function endGame() {
    document.getElementsByClassName('popup')[0].style.display = 'block';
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

function closePopup() {
    document.getElementById('popupContainer').style.display = 'none';
}

// history.pushState(null, null, location.href);
//     window.onpopstate = function () {
//         history.go(1);
//     };

loadJSONData();
