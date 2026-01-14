/**
 * 銀行帳戶控制器
 */

import { Request, Response } from 'express';
import { bankAccountSQLService } from '../services/bankAccountSQLService';
import { ResponseHelper, asyncHandler } from '../middleware/response';

export const bankAccountController = {
    /**
     * 取得銀行帳戶列表
     */
    getBankAccounts: asyncHandler(async (req: Request, res: Response) => {
        const accounts = await bankAccountSQLService.getAllBankAccounts();
        // 轉換 isActive 為 status
        const result = accounts.map(account => ({
            ...account,
            status: account.isActive ? '正常' : '停用'
        }));
        ResponseHelper.success(res, result);
    }),

    /**
     * 取得單一銀行帳戶
     */
    getBankAccountById: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const account = await bankAccountSQLService.getBankAccountById(id);
        if (!account) {
            return ResponseHelper.notFound(res, '找不到銀行帳戶');
        }
        ResponseHelper.success(res, {
            ...account,
            status: account.isActive ? '正常' : '停用'
        });
    }),

    /**
     * 建立銀行帳戶
     */
    createBankAccount: asyncHandler(async (req: Request, res: Response) => {
        // 轉換 status 為 isActive
        const data = {
            ...req.body,
            isActive: req.body.status === '正常' || req.body.isActive === true || req.body.isActive === 1
        };
        const result = await bankAccountSQLService.createBankAccount(data);
        ResponseHelper.created(res, {
            ...result,
            status: result.isActive ? '正常' : '停用'
        }, '建立成功');
    }),

    /**
     * 更新銀行帳戶
     */
    updateBankAccount: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        // 轉換 status 為 isActive
        const data = {
            ...req.body,
            isActive: req.body.status === '正常' || req.body.isActive === true || req.body.isActive === 1
        };
        const result = await bankAccountSQLService.updateBankAccount(id, data);
        ResponseHelper.success(res, {
            ...result,
            status: result.isActive ? '正常' : '停用'
        }, '更新成功');
    }),

    /**
     * 刪除銀行帳戶
     */
    deleteBankAccount: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await bankAccountSQLService.deleteBankAccount(id);
        ResponseHelper.success(res, null, '刪除成功');
    })
};



