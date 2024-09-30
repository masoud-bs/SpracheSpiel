// let link = "http://localhost:3000";
let link = "https://deutschkenntnis.onrender.com";

let benuzerInfos = JSON.parse(localStorage.getItem("spielDaten")); if (benuzerInfos) { document.getElementById('username').placeholder = benuzerInfos.user.username; };
async function submitName(event) {
    event.preventDefault(); // Verhindert das Standardverhalten des Formulars

    const benutzerName = document.getElementById('username').value;
    const kenn = document.getElementById('password').value;
    const username = benutzerName.toLowerCase();

    if (username && kenn) {
        try {
            const response = await fetch(`${link}/api/getUsers?name=${username}&pass=${kenn}&re=in`);
            
            if (!response.ok) {
                throw new Error(`HTTP-Fehler! Status: ${response.status}`);
            }

            const userInfo = await response.json();
            console.log(userInfo); 

            if (userInfo && userInfo.user) {
                // console.log('Benutzer erfolgreich eingeloggt:', userInfo);
                delete userInfo.user.password;
                localStorage.setItem('spielDaten', JSON.stringify(userInfo));
                window.location.replace(`${link}/menu`);

            } else {
                document.getElementById('welcomeMessage').innerText = 'Benutzer oder Passwort ist falsch.';
                document.getElementById('welcomeMessage').style.color = 'red';
            }
        } catch (error) {
            document.getElementById('welcomeMessage').innerText = 'Ein Fehler ist aufgetreten.';
            console.error('Fehler:', error);
        }
    } else {
        document.getElementById('welcomeMessage').innerText = 'Bitte Benutzername und Passwort eingeben.';
        document.getElementById('welcomeMessage').style.color = 'red';
    }
}
