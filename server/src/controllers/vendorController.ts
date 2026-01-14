/**
 * 廠商控制器
 */

import { Request, Response } from 'express';
import { vendorSQLService } from '../services/vendorSQLService';
import { ResponseHelper, asyncHandler } from '../middleware/response';

export const vendorController = {
    /**
     * 取得廠商列表
     */
    getVendors: asyncHandler(async (_req: Request, res: Response) => {
        const vendors = await vendorSQLService.getAllVendors();
        ResponseHelper.success(res, vendors);
    }),

    /**
     * 建立廠商
     */
    createVendor: asyncHandler(async (req: Request, res: Response) => {
        const result = await vendorSQLService.createVendor(req.body);
        ResponseHelper.created(res, result, '建立成功');
    }),

    /**
     * 更新廠商
     */
    updateVendor: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await vendorSQLService.updateVendor(id, req.body);
        ResponseHelper.success(res, result, '更新成功');
    }),

    /**
     * 刪除廠商
     */
    deleteVendor: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await vendorSQLService.deleteVendor(id);
        ResponseHelper.success(res, null, '刪除成功');
    })
};
