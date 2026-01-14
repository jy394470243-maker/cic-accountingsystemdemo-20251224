/**
 * 片語路由
 */

import { Router } from 'express';
import { phraseController } from '../controllers/phraseController';

const router = Router();

router.get('/', phraseController.getPhrases);
router.post('/', phraseController.createPhrase);
router.put('/:id', phraseController.updatePhrase);
router.delete('/:id', phraseController.deletePhrase);

export default router;
