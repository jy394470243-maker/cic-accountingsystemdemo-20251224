/**
 * 片語控制器
 */

import { Request, Response } from 'express';
import { phraseSQLService } from '../services/phraseSQLService';
import { ResponseHelper, asyncHandler } from '../middleware/response';

export const phraseController = {
    /**
     * 取得片語列表
     */
    getPhrases: asyncHandler(async (req: Request, res: Response) => {
        const phrases = await phraseSQLService.getAllPhrases();
        ResponseHelper.success(res, phrases);
    }),

    /**
     * 建立片語
     */
    createPhrase: asyncHandler(async (req: Request, res: Response) => {
        const result = await phraseSQLService.createPhrase(req.body);
        ResponseHelper.created(res, result, '建立成功');
    }),

    /**
     * 更新片語
     */
    updatePhrase: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await phraseSQLService.updatePhrase(id, req.body);
        ResponseHelper.success(res, result, '更新成功');
    }),

    /**
     * 刪除片語
     */
    deletePhrase: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await phraseSQLService.deletePhrase(id);
        ResponseHelper.success(res, null, '刪除成功');
    })
};
