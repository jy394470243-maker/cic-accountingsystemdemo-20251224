/**
 * 銀行路由
 */

import { Router } from 'express';
import { bankController } from '../controllers/bankController';

const router = Router();

router.get('/', bankController.getBanks);
router.get('/:id', bankController.getBankById);
router.post('/', bankController.createBank);
router.put('/:id', bankController.updateBank);
router.delete('/:id', bankController.deleteBank);

export default router;



