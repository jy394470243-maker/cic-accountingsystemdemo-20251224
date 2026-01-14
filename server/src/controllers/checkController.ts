/**
 * 支票控制器
 */

import { Request, Response } from 'express';
import { checkSQLService } from '../services/checkSQLService';
import { ResponseHelper, asyncHandler } from '../middleware/response';

export const checkController = {
    /**
     * 取得支票列表
     */
    getChecks: asyncHandler(async (req: Request, res: Response) => {
        const checks = await checkSQLService.getAllChecks();
        ResponseHelper.success(res, checks);
    }),

    /**
     * 取得單一支票
     */
    getCheckById: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const check = await checkSQLService.getCheckById(id);
        if (!check) {
            return ResponseHelper.notFound(res, '找不到支票');
        }
        ResponseHelper.success(res, check);
    }),

    /**
     * 建立支票
     */
    createCheck: asyncHandler(async (req: Request, res: Response) => {
        const result = await checkSQLService.createCheck(req.body);
        ResponseHelper.created(res, result, '建立成功');
    }),

    /**
     * 更新支票
     */
    updateCheck: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await checkSQLService.updateCheck(id, req.body);
        ResponseHelper.success(res, result, '更新成功');
    }),

    /**
     * 刪除支票
     */
    deleteCheck: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await checkSQLService.deleteCheck(id);
        ResponseHelper.success(res, null, '刪除成功');
    }),

    /**
     * 取得到期支票
     */
    getMaturityChecks: asyncHandler(async (req: Request, res: Response) => {
        const checks = await checkSQLService.getMaturityChecks();
        ResponseHelper.success(res, checks);
    }),

    /**
     * 收受支票（建立收受類型的支票）
     */
    receiveCheck: asyncHandler(async (req: Request, res: Response) => {
        // 確保 checkType 為 '收受'
        const data = {
            ...req.body,
            checkType: '收受'
        };
        const result = await checkSQLService.createCheck(data);
        ResponseHelper.created(res, result, '收受支票建立成功');
    })
};



