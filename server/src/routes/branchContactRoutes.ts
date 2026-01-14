/**
 * 分行聯絡人路由
 */

import { Router } from 'express';
import { branchContactController } from '../controllers/branchContactController';

const router = Router();

router.get('/', branchContactController.getBranchContacts);
router.get('/branch/:branchId', branchContactController.getBranchContactsByBranchId);
router.get('/:id', branchContactController.getBranchContactById);
router.post('/', branchContactController.createBranchContact);
router.post('/batch', branchContactController.createBranchContacts);
router.put('/:id', branchContactController.updateBranchContact);
router.delete('/:id', branchContactController.deleteBranchContact);

export default router;



