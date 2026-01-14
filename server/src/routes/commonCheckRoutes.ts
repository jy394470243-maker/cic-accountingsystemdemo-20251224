/**
 * 常用支票路由
 */

import { Router } from 'express';
import { commonCheckController } from '../controllers/commonCheckController';

const router = Router();

router.get('/', commonCheckController.getCommonChecks);
router.get('/:id', commonCheckController.getCommonCheckById);
router.post('/', commonCheckController.createCommonCheck);
router.put('/:id', commonCheckController.updateCommonCheck);
router.delete('/:id', commonCheckController.deleteCommonCheck);

export default router;



