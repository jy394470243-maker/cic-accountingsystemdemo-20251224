/**
 * 客戶控制器
 */

import { Request, Response } from 'express';
import { customerSQLService } from '../services/customerSQLService';
import { ResponseHelper, asyncHandler } from '../middleware/response';

export const customerController = {
    /**
     * 取得客戶列表
     */
    getCustomers: asyncHandler(async (req: Request, res: Response) => {
        const customers = await customerSQLService.getAllCustomers();
        ResponseHelper.success(res, customers);
    }),

    /**
     * 建立客戶
     */
    createCustomer: asyncHandler(async (req: Request, res: Response) => {
        const result = await customerSQLService.createCustomer(req.body);
        ResponseHelper.created(res, result, '建立成功');
    }),

    /**
     * 更新客戶
     */
    updateCustomer: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await customerSQLService.updateCustomer(id, req.body);
        ResponseHelper.success(res, result, '更新成功');
    }),

    /**
     * 刪除客戶
     */
    deleteCustomer: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await customerSQLService.deleteCustomer(id);
        ResponseHelper.success(res, null, '刪除成功');
    })
};
