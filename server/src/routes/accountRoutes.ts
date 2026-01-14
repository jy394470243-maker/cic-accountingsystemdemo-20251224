/**
 * 會計科目路由
 */

import { Router } from 'express';
import { accountController } from '../controllers/accountController';

const router = Router();

// GET /api/accounts - 取得會計科目列表
router.get('/', accountController.getAccountSubjects);

// GET /api/accounts/fullcode/:fullcode - 根據 fullcode 取得會計科目
router.get('/fullcode/:fullcode', accountController.getAccountSubjectByFullcode);

// GET /api/accounts/:id - 取得單一會計科目
router.get('/:id', accountController.getAccountSubjectById);

// POST /api/accounts/save - 根據 fullcode 建立或更新會計科目
router.post('/save', accountController.saveAccountSubject);

// POST /api/accounts - 建立會計科目
router.post('/', accountController.createAccountSubject);

// PUT /api/accounts/:id - 更新會計科目
router.put('/:id', accountController.updateAccountSubject);

// DELETE /api/accounts/:id - 刪除會計科目
router.delete('/:id', accountController.deleteAccountSubject);

// GET /api/accounts/parent/:parentId/children - 取得子科目列表
router.get('/parent/:parentId/children', accountController.getChildAccountSubjects);

export default router;



