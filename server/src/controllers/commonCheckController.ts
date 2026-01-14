/**
 * 常用支票控制器
 */

import { Request, Response } from 'express';
import { commonCheckSQLService } from '../services/commonCheckSQLService';
import { ResponseHelper, asyncHandler } from '../middleware/response';

export const commonCheckController = {
    /**
     * 取得常用支票列表
     */
    getCommonChecks: asyncHandler(async (req: Request, res: Response) => {
        const checks = await commonCheckSQLService.getAllCommonChecks();
        ResponseHelper.success(res, checks);
    }),

    /**
     * 取得單一常用支票
     */
    getCommonCheckById: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const check = await commonCheckSQLService.getCommonCheckById(id);
        if (!check) {
            return ResponseHelper.notFound(res, '找不到常用支票');
        }
        ResponseHelper.success(res, check);
    }),

    /**
     * 建立常用支票
     */
    createCommonCheck: asyncHandler(async (req: Request, res: Response) => {
        const result = await commonCheckSQLService.createCommonCheck(req.body);
        ResponseHelper.created(res, result, '建立成功');
    }),

    /**
     * 更新常用支票
     */
    updateCommonCheck: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await commonCheckSQLService.updateCommonCheck(id, req.body);
        ResponseHelper.success(res, result, '更新成功');
    }),

    /**
     * 刪除常用支票
     */
    deleteCommonCheck: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await commonCheckSQLService.deleteCommonCheck(id);
        ResponseHelper.success(res, null, '刪除成功');
    })
};



