/**
 * 廠商路由
 */

import { Router } from 'express';
import { vendorController } from '../controllers/vendorController';

const router = Router();

router.get('/', vendorController.getVendors);
router.post('/', vendorController.createVendor);
router.put('/:id', vendorController.updateVendor);
router.delete('/:id', vendorController.deleteVendor);

export default router;
