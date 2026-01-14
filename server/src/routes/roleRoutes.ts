
import { Router } from 'express';
import { roleController } from '../controllers/roleController';

const router = Router();

// 取得所有權限
router.get('/permissions', roleController.getPermissions);

// 角色 CRUD
router.get('/roles', roleController.getRoles);
router.post('/roles', roleController.createRole);
router.put('/roles/:id', roleController.updateRole);
router.delete('/roles/:id', roleController.deleteRole);

export default router;
