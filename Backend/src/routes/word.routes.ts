import { Router } from 'express';
import { getWordsController } from '../controllers/word.controller.js';

const router = Router();

router.get('/words', getWordsController);

export default router;
