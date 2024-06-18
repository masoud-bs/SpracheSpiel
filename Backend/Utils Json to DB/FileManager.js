const fs = require('fs');
const path = require('path');

class FileManager {
    static readJsonFile(filePath) {
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }

    static deleteFile(filePath) {
        if (fs.existsSync(filePath)) {
            try {
                fs.unlinkSync(filePath);
                console.log(`Deleted ${filePath}`);
            } catch (err) {
                console.error(`Error deleting ${filePath}:`, err);
            }
        }
    }

    static readAllFiles(directoryPath) {
        const files = [];

        function readDirectory(dir) {
            const items = fs.readdirSync(dir);
            items.forEach(item => {
                const fullPath = path.join(dir, item);
                if (fs.statSync(fullPath).isDirectory()) {
                    readDirectory(fullPath);
                } else {
                    files.push(fullPath);
                }
            });
        }

        readDirectory(directoryPath);
        return files.filter(file => path.extname(file) === '' || path.extname(file).toLowerCase() === '.json');
    }
}

module.exports = FileManager;
