/**
 * 公司路由
 */

import { Router } from 'express';
import { companyController } from '../controllers/companyController';

const router = Router();

router.get('/', companyController.getCompanies);

export default router;



