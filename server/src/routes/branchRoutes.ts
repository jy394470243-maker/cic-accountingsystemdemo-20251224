/**
 * 分行路由
 */

import { Router } from 'express';
import { branchController } from '../controllers/branchController';

const router = Router();

router.get('/', branchController.getBranches);
router.get('/bank/:bankId', branchController.getBranchesByBankId);
router.get('/bank-code/:bankCode', branchController.getBranchesByBankCode);
router.get('/:id', branchController.getBranchById);
router.post('/', branchController.createBranch);
router.put('/:id', branchController.updateBranch);
router.delete('/:id', branchController.deleteBranch);

export default router;



