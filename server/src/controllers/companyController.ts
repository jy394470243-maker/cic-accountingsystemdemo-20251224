/**
 * 公司控制器
 */

import { Request, Response } from 'express';
import { companySQLService } from '../services/companySQLService';
import { ResponseHelper, asyncHandler } from '../middleware/response';

export const companyController = {
    /**
     * 取得公司列表（簡化版，僅用於下拉選單）
     */
    getCompanies: asyncHandler(async (_req: Request, res: Response) => {
        const companies = await companySQLService.getAllCompanies();
        ResponseHelper.success(res, companies);
    }),
};



