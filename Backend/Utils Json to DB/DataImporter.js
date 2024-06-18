class DataImporter {
    constructor(dbManager, jsonData) {
        this.dbManager = dbManager;
        this.jsonData = jsonData;
    }

    async insertData() {
        const db = this.dbManager.db;

        const stmtDeutsch = db.prepare('INSERT INTO Deutsch (Verb, Type, Voice) VALUES (?, ?, ?)');
        const stmtPersisch = db.prepare('INSERT INTO Persisch (deutschId, Verb) VALUES (?, ?)');
        const stmtSynonym = db.prepare('INSERT INTO SynonymOpposite (deutschId, Synonym) VALUES (?, ?)');
        const stmtOpposite = db.prepare('INSERT INTO SynonymOpposite (deutschId, Opposite) VALUES (?, ?)');
        const stmtExamples = db.prepare('INSERT INTO Examples (deutschId, Deutsch, Persisch, EVoice) VALUES (?, ?, ?, ?)');
        const stmtCombinations = db.prepare('INSERT INTO Combinations (deutschId, Deutsch, Persisch) VALUES (?, ?, ?)');

        for (const verb of this.jsonData) {
            try {
                const { lastID: deutschId } = await this.dbManager.runStatement(stmtDeutsch, [verb.Deutsch, verb.Type, verb.Voice]);

                for (const persisch of verb.Persisch) {
                    await this.dbManager.runStatement(stmtPersisch, [deutschId, persisch]);
                }

                if (verb.Synonym) {
                    for (const synonym of verb.Synonym) {
                        await this.dbManager.runStatement(stmtSynonym, [deutschId, synonym]);
                    }
                }

                if (verb.Opposite) {
                    for (const opposite of verb.Opposite) {
                        await this.dbManager.runStatement(stmtOpposite, [deutschId, opposite]);
                    }
                }

                if (verb.Examples) {
                    for (const example of verb.Examples) {
                        await this.dbManager.runStatement(stmtExamples, [deutschId, example.Deutsch.replace(/^\d+\.\s*/, ''), example.Persich.replace(/^\d+\.\s*/, '').replace(/\.$/, ''), example.EVoice]);
                        // await this.dbManager.runStatement(stmtExamples, [deutschId, example.Deutsch.replace(/^\d+\.\s*/, ''), example.Persisch.replace(/^\d+\.\s*/, '').replace(/\.$/, ''), example.EVoice]);
                    }
                }

                if (verb.Combinations) {
                    for (const combination of verb.Combinations) {
                        await this.dbManager.runStatement(stmtCombinations, [deutschId, combination.Deutsch, combination.Persich]);
                    }
                }

            } catch (err) {
                console.error('Fehler beim Einfügen der Daten:', err.message);
            }
        }

        stmtCombinations.finalize();
        stmtExamples.finalize();
        stmtOpposite.finalize();
        stmtSynonym.finalize();
        stmtPersisch.finalize();
        stmtDeutsch.finalize();
    }
}

module.exports = DataImporter;
