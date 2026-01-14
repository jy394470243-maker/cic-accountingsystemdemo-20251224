
import { Router } from 'express';
import { userController } from '../controllers/userController';

const router = Router();

// 使用者 CRUD
router.get('/', userController.getUsers);
router.post('/login', userController.verifyLogin); // 登入驗證
router.get('/by-username', userController.getUserByUsername); // 必須在 /:id 之前
router.get('/by-usercode', userController.getUserByUserCode); // 必須在 /:id 之前
router.get('/:id', userController.getUserById);
router.post('/', userController.createUser);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

export default router;
