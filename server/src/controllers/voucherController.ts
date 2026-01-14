/**
 * 傳票控制器
 */

import { Request, Response } from 'express';
import { voucherSQLService } from '../services/voucherSQLService';
import { ResponseHelper, asyncHandler } from '../middleware/response';

export const voucherController = {
    /**
     * 取得傳票列表
     */
    getVouchers: asyncHandler(async (req: Request, res: Response) => {
        const vouchers = await voucherSQLService.getAllVouchers();
        ResponseHelper.success(res, vouchers);
    }),

    /**
     * 取得單一傳票
     */
    getVoucherById: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const voucher = await voucherSQLService.getVoucherById(id);
        if (!voucher) {
            return ResponseHelper.notFound(res, '找不到傳票');
        }
        ResponseHelper.success(res, voucher);
    }),

    /**
     * 建立傳票
     */
    createVoucher: asyncHandler(async (req: Request, res: Response) => {
        const result = await voucherSQLService.createVoucher(req.body);
        ResponseHelper.created(res, result, '建立成功');
    }),

    /**
     * 更新傳票
     */
    updateVoucher: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await voucherSQLService.updateVoucher(id, req.body);
        ResponseHelper.success(res, result, '更新成功');
    }),

    /**
     * 刪除傳票
     */
    deleteVoucher: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await voucherSQLService.deleteVoucher(id);
        ResponseHelper.success(res, null, '刪除成功');
    })
};



