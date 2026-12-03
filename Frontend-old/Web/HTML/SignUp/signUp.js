// let link = "http://localhost:3000";
let link = "https://deutschkenntnis.onrender.com";
async function signUpCheck(event) {

    event.preventDefault();

    const benutzerName = document.getElementById('username').value;
    const kenn = document.getElementById('password').value;
    const rekenn = document.getElementById('re-password').value;
    const username = benutzerName.toLowerCase();


    if (username && kenn && kenn === rekenn) {
        console.log('first');
        fetch(`${link}/api/getUsers?name=${username}&pass=${kenn}&re=up`)
            .then(response => {
                return response.json();
            })
            .then(userInfo => {

                if (userInfo.message === '1') {
                    document.getElementById('antwort').innerText = "Benutzer erfolgreich erstellt.";
                    document.getElementById('antwort').style.color = "green";
                    document.getElementById('signupForm').reset();
                } else {
                    document.getElementById('antwort').innerText = "Dieser Benutzer existiert bereits.";
                    document.getElementById('antwort').style.color = "red";
                    document.getElementById('signupForm').reset();
                }

                 
            })
            .catch(error => {
                console.log('Ein Fehler ist aufgetreten.');
            });
    } else {
        document.getElementById('antwort').innerText = "Das Passwort ist nicht identisch!";
        document.getElementById('antwort').style.color = "chocolate";
    }
}