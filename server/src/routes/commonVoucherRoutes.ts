/**
 * 常用傳票路由
 */

import { Router } from 'express';
import { commonVoucherController } from '../controllers/commonVoucherController';

const router = Router();

router.get('/', commonVoucherController.getCommonVouchers);
router.get('/:id', commonVoucherController.getCommonVoucherById);
router.post('/', commonVoucherController.createCommonVoucher);
router.put('/:id', commonVoucherController.updateCommonVoucher);
router.delete('/:id', commonVoucherController.deleteCommonVoucher);

export default router;



