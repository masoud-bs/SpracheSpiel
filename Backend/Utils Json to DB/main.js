const path = require('path');
const DatabaseManager = require('./DatabaseManager');
const DataImporter = require('./DataImporter');
const FileManager = require('./FileManager');

const jsonFilePath = path.join(__dirname, '..', 'Jsons', '2.json');
const dbFilePath = path.join(__dirname, '..', 'DataBases', 'Test.db');

FileManager.deleteFile(dbFilePath);
const jsonData = FileManager.readJsonFile(jsonFilePath);

const dbManager = new DatabaseManager(dbFilePath);

dbManager.createTables()
    .then(() => {
        const dataImporter = new DataImporter(dbManager, jsonData);
        return dataImporter.insertData();
    })
    .then(() => {
        console.log('Daten wurden erfolgreich eingefügt.');
        dbManager.close();
    })
    .catch(err => {
        console.error('Fehler beim Einfügen der Daten:', err.message);
        dbManager.close();
    });
