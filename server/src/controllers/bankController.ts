/**
 * 銀行控制器
 */

import { Request, Response } from 'express';
import { bankSQLService } from '../services/bankSQLService';
import { ResponseHelper, asyncHandler } from '../middleware/response';

export const bankController = {
    /**
     * 取得銀行列表
     */
    getBanks: asyncHandler(async (req: Request, res: Response) => {
        const banks = await bankSQLService.getAllBanks();
        // 轉換 isActive 為 status
        const result = banks.map(bank => ({
            ...bank,
            status: bank.isActive ? '啟用' : '停用'
        }));
        ResponseHelper.success(res, result);
    }),

    /**
     * 取得單一銀行
     */
    getBankById: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const bank = await bankSQLService.getBankById(id);
        if (!bank) {
            return ResponseHelper.notFound(res, '找不到銀行');
        }
        ResponseHelper.success(res, {
            ...bank,
            status: bank.isActive ? '啟用' : '停用'
        });
    }),

    /**
     * 建立銀行
     */
    createBank: asyncHandler(async (req: Request, res: Response) => {
        try {
            // 轉換 status 為 isActive
            const data = {
                ...req.body,
                isActive: req.body.status === '啟用' || req.body.isActive === true || req.body.isActive === 1
            };
            const result = await bankSQLService.createBank(data);
            ResponseHelper.created(res, {
                ...result,
                status: result.isActive ? '啟用' : '停用'
            }, '建立成功');
        } catch (error: any) {
            // 處理銀行代碼重複等驗證錯誤
            if (error.message && error.message.includes('已存在')) {
                return ResponseHelper.validationError(res, error.message);
            }
            throw error; // 重新拋出其他錯誤，由 errorHandler 處理
        }
    }),

    /**
     * 更新銀行
     */
    updateBank: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        // 轉換 status 為 isActive
        const data = {
            ...req.body,
            isActive: req.body.status === '啟用' || req.body.isActive === true || req.body.isActive === 1
        };
        const result = await bankSQLService.updateBank(id, data);
        ResponseHelper.success(res, {
            ...result,
            status: result.isActive ? '啟用' : '停用'
        }, '更新成功');
    }),

    /**
     * 刪除銀行
     */
    deleteBank: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await bankSQLService.deleteBank(id);
        ResponseHelper.success(res, null, '刪除成功');
    })
};

