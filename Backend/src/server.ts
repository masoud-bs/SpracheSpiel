import express from 'express';
import wordRoutes from './routes/word.routes.js';

const app = express();
const PORT = 3000;

app.use(express.json());

app.use('/api', wordRoutes);

app.listen(PORT, () => {
  console.log(`Server läuft auf http://localhost:${PORT}`);
});
