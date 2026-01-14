/**
 * 常用傳票控制器
 */

import { Request, Response } from 'express';
import { commonVoucherSQLService } from '../services/commonVoucherSQLService';
import { ResponseHelper, asyncHandler } from '../middleware/response';

export const commonVoucherController = {
    /**
     * 取得常用傳票列表
     */
    getCommonVouchers: asyncHandler(async (req: Request, res: Response) => {
        const vouchers = await commonVoucherSQLService.getAllCommonVouchers();
        ResponseHelper.success(res, vouchers);
    }),

    /**
     * 取得單一常用傳票
     */
    getCommonVoucherById: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const voucher = await commonVoucherSQLService.getCommonVoucherById(id);
        if (!voucher) {
            return ResponseHelper.notFound(res, '找不到常用傳票');
        }
        ResponseHelper.success(res, voucher);
    }),

    /**
     * 建立常用傳票
     */
    createCommonVoucher: asyncHandler(async (req: Request, res: Response) => {
        const result = await commonVoucherSQLService.createCommonVoucher(req.body);
        ResponseHelper.created(res, result, '建立成功');
    }),

    /**
     * 更新常用傳票
     */
    updateCommonVoucher: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await commonVoucherSQLService.updateCommonVoucher(id, req.body);
        ResponseHelper.success(res, result, '更新成功');
    }),

    /**
     * 刪除常用傳票
     */
    deleteCommonVoucher: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await commonVoucherSQLService.deleteCommonVoucher(id);
        ResponseHelper.success(res, null, '刪除成功');
    })
};



