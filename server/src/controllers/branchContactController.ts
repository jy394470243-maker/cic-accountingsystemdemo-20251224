/**
 * 分行聯絡人控制器
 */

import { Request, Response } from 'express';
import { branchContactSQLService } from '../services/branchContactSQLService';
import { ResponseHelper, asyncHandler } from '../middleware/response';

export const branchContactController = {
    /**
     * 取得所有分行聯絡人
     */
    getBranchContacts: asyncHandler(async (req: Request, res: Response) => {
        const contacts = await branchContactSQLService.getAllBranchContacts();
        ResponseHelper.success(res, contacts);
    }),

    /**
     * 根據分行ID取得聯絡人列表
     */
    getBranchContactsByBranchId: asyncHandler(async (req: Request, res: Response) => {
        const { branchId } = req.params;
        const contacts = await branchContactSQLService.getBranchContactsByBranchId(branchId);
        ResponseHelper.success(res, contacts);
    }),

    /**
     * 取得單一聯絡人
     */
    getBranchContactById: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const contact = await branchContactSQLService.getBranchContactById(id);
        if (!contact) {
            return ResponseHelper.notFound(res, '找不到聯絡人');
        }
        ResponseHelper.success(res, contact);
    }),

    /**
     * 建立聯絡人
     */
    createBranchContact: asyncHandler(async (req: Request, res: Response) => {
        const result = await branchContactSQLService.createBranchContact(req.body);
        ResponseHelper.created(res, result, '建立成功');
    }),

    /**
     * 批次建立聯絡人
     */
    createBranchContacts: asyncHandler(async (req: Request, res: Response) => {
        const { branchId, contacts } = req.body;
        if (!branchId || !Array.isArray(contacts)) {
            return ResponseHelper.validationError(res, '必須提供 branchId 和 contacts 陣列');
        }
        const results = await branchContactSQLService.createBranchContacts(branchId, contacts);
        ResponseHelper.created(res, results, '建立成功');
    }),

    /**
     * 更新聯絡人
     */
    updateBranchContact: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await branchContactSQLService.updateBranchContact(id, req.body);
        ResponseHelper.success(res, result, '更新成功');
    }),

    /**
     * 刪除聯絡人
     */
    deleteBranchContact: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await branchContactSQLService.deleteBranchContact(id);
        ResponseHelper.success(res, null, '刪除成功');
    })
};



