/**
 * 分行控制器
 */

import { Request, Response } from 'express';
import { branchSQLService } from '../services/branchSQLService';
import { ResponseHelper, asyncHandler } from '../middleware/response';

export const branchController = {
    /**
     * 取得分行列表
     */
    getBranches: asyncHandler(async (req: Request, res: Response) => {
        const branches = await branchSQLService.getAllBranches();
        // 轉換 isActive 為 status
        const result = branches.map(branch => ({
            ...branch,
            status: branch.isActive ? '啟用' : '停用'
        }));
        ResponseHelper.success(res, result);
    }),

    /**
     * 根據銀行ID取得分行列表
     */
    getBranchesByBankId: asyncHandler(async (req: Request, res: Response) => {
        const { bankId } = req.params;
        const branches = await branchSQLService.getBranchesByBankId(bankId);
        const result = branches.map(branch => ({
            ...branch,
            status: branch.isActive ? '啟用' : '停用'
        }));
        ResponseHelper.success(res, result);
    }),

    /**
     * 根據銀行代碼取得分行列表
     */
    getBranchesByBankCode: asyncHandler(async (req: Request, res: Response) => {
        const { bankCode } = req.params;
        const branches = await branchSQLService.getBranchesByBankCode(bankCode);
        const result = branches.map(branch => ({
            ...branch,
            status: branch.isActive ? '啟用' : '停用'
        }));
        ResponseHelper.success(res, result);
    }),

    /**
     * 取得單一分行
     */
    getBranchById: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const branch = await branchSQLService.getBranchById(id);
        if (!branch) {
            return ResponseHelper.notFound(res, '找不到分行');
        }
        ResponseHelper.success(res, {
            ...branch,
            status: branch.isActive ? '啟用' : '停用'
        });
    }),

    /**
     * 建立分行
     */
    createBranch: asyncHandler(async (req: Request, res: Response) => {
        // 轉換 status 為 isActive
        const data = {
            ...req.body,
            isActive: req.body.status === '啟用' || req.body.isActive === true || req.body.isActive === 1
        };
        const result = await branchSQLService.createBranch(data);
        ResponseHelper.created(res, {
            ...result,
            status: result.isActive ? '啟用' : '停用'
        }, '建立成功');
    }),

    /**
     * 更新分行
     */
    updateBranch: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        // 轉換 status 為 isActive
        const data = {
            ...req.body,
            isActive: req.body.status === '啟用' || req.body.isActive === true || req.body.isActive === 1
        };
        const result = await branchSQLService.updateBranch(id, data);
        ResponseHelper.success(res, {
            ...result,
            status: result.isActive ? '啟用' : '停用'
        }, '更新成功');
    }),

    /**
     * 刪除分行
     */
    deleteBranch: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await branchSQLService.deleteBranch(id);
        ResponseHelper.success(res, null, '刪除成功');
    })
};



