/**
 * 客戶路由
 */

import { Router } from 'express';
import { customerController } from '../controllers/customerController';

const router = Router();

router.get('/', customerController.getCustomers);
router.post('/', customerController.createCustomer);
router.put('/:id', customerController.updateCustomer);
router.delete('/:id', customerController.deleteCustomer);

export default router;
