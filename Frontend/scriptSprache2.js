const nlp = require('de-compromise');

// console.log(doc.verbs().conjugate());

// let satz = "Ich beugte mich zu ihm vor .";
// let satz1 = "Es macht mir überhaupt nichts aus, dass es heute regnet.";
// let satz2 = "ausmachen";



let prefix;
let example;
let wordsInExample;
async function findeKonjugiertesVerb(satz, verb) {
    
    example = satz.replace(',', ' ,').toLowerCase();
    wordsInExample = example.split(" ");

    const separablePrefixes = [ "ab", "an", "auf", "aus", "bei", "ein", "her", "hin", "zusammen", "los", "mit", "nach", "vor", "weg", "zu", "zurück"];
    prefix = separablePrefixes.find(prefi => verb.startsWith(prefi));
    
    verb = verb.replace(/\u00AD/g, '');  verb = verb.replace(/ß/g, "ss");
    let orgVerb = verb;
    let prefixVerb;

    if (prefix) {
      prefixVerb = verb.slice(prefix.length);
    }

    let ergebnis = await addList(orgVerb, prefixVerb);
    
    return ergebnis;
  }

async function addList(orgVerb, prefixVerb) {
    let list = [];
    let doc = nlp(orgVerb);
    let verbFormsObj = doc.verbs().conjugate();
    
    if (verbFormsObj.length > 0) {
      let verbForms = await getAllVerbForms(verbFormsObj[0]);
      
      let foundForm = verbForms.find(form => {
        // Überprüfe, ob form eine Zeichenkette ist
        if (typeof form !== 'string') {
            console.error('form is not a string:', form);
            return false; // Wenn form kein String ist, gehe zur nächsten Iteration
        }
        
        let transformedForm = form.replace(/ss/g, 'ß');
        let transformedWords = wordsInExample.map(word => word.replace(/ss/g, 'ß'));
        return transformedWords.includes(transformedForm);
    });
        
        //ein Wort
        if (foundForm) {
            list.push(foundForm);
        }
        else {  //trenbar
          
          let foundForm = verbForms.find(form => {
            // Überprüfe, ob form eine Zeichenkette ist
            if (typeof form !== 'string') {
                console.error('form is not a string:', form);
                // return false; // Wenn form kein String ist, gehe zur nächsten Iteration
                form = String(form);
            }
            
            let transformedForm = form.replace(/ss/g, 'ß');
            let transformedWords = wordsInExample.map(word => word.replace(/ss/g, 'ß'));
            return transformedWords.includes(transformedForm);
        });

            if (foundForm) {
                if (prefix) {
                  list.push(foundForm.slice(prefix.length));
                }
                list.push(prefix);
            }
        }
    } 
    else if (prefixVerb) {

        doc = nlp(prefixVerb);
        verbFormsObj = doc.verbs().conjugate();

        let verbForms = await getAllVerbForms(verbFormsObj[0]);

        let foundForm = verbForms.find(form => {
          // Überprüfe, ob form eine Zeichenkette ist
          if (typeof form !== 'string') {
              console.error('form is not a string:', form);
              // return false; // Wenn form kein String ist, gehe zur nächsten Iteration
              form = String(form);
          }
          
          let transformedForm = form.replace(/ss/g, 'ß');
          let transformedWords = wordsInExample.map(word => word.replace(/ss/g, 'ß'));
          return transformedWords.includes(transformedForm);
      });
        
        if (foundForm) {
          list.push(foundForm);
          list.push(prefix);
        }
    }

    return list;
}

async function getAllVerbForms(verbObj) {
    let verbForms = [];
    
    // if (verbObj.infinitive) {
      verbForms.push(verbObj);
      // verbForms.push(verbObj.infinitive);
    // }
    if (verbObj.presentTense) {
      Object.keys(verbObj.presentTense).forEach(key => verbForms.push(verbObj.presentTense[key]));
    }
    if (verbObj.pastTense) {
      Object.keys(verbObj.pastTense).forEach(key => verbForms.push(verbObj.pastTense[key]));
    }
    if (verbObj.subjunctive1) {
      Object.keys(verbObj.subjunctive1).forEach(key => verbForms.push(verbObj.subjunctive1[key]));
    }
    if (verbObj.subjunctive2) {
      Object.keys(verbObj.subjunctive2).forEach(key => verbForms.push(verbObj.subjunctive2[key]));
    }
    if (verbObj.imperative) {
      Object.keys(verbObj.imperative).forEach(key => verbForms.push(verbObj.imperative[key]));
    }
    if (verbObj.pastParticiple) {
      verbForms.push(verbObj.pastParticiple);
    }
    if (verbObj.presentParticiple) {
      verbForms.push(verbObj.presentParticiple);
    }

    return verbForms;
}


module.exports = findeKonjugiertesVerb;