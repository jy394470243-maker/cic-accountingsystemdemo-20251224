/**
 * 銀行帳戶路由
 */

import { Router } from 'express';
import { bankAccountController } from '../controllers/bankAccountController';

const router = Router();

router.get('/', bankAccountController.getBankAccounts);
router.get('/:id', bankAccountController.getBankAccountById);
router.post('/', bankAccountController.createBankAccount);
router.put('/:id', bankAccountController.updateBankAccount);
router.delete('/:id', bankAccountController.deleteBankAccount);

export default router;



