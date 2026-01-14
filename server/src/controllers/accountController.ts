/**
 * 會計科目控制器
 */

import { Request, Response } from 'express';
import * as accountSubjectService from '../services/accountSubjectService';
import { ResponseHelper, asyncHandler } from '../middleware/response';

export const accountController = {
  /**
   * 取得會計科目列表
   */
  getAccountSubjects: asyncHandler(async (req: Request, res: Response) => {
    const subjects = await accountSubjectService.getAllAccountSubjects();
    ResponseHelper.success(res, subjects);
  }),

  /**
   * 取得單一會計科目
   */
  getAccountSubjectById: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const subject = await accountSubjectService.getAccountSubjectById(id);
    if (!subject) {
      return ResponseHelper.notFound(res, '找不到會計科目');
    }
    ResponseHelper.success(res, subject);
  }),

  /**
   * 根據 fullcode 取得會計科目
   */
  getAccountSubjectByFullcode: asyncHandler(async (req: Request, res: Response) => {
    const { fullcode } = req.params;
    const subject = await accountSubjectService.getAccountSubjectByFullcode(fullcode);
    if (!subject) {
      return ResponseHelper.notFound(res, '找不到會計科目');
    }
    ResponseHelper.success(res, subject);
  }),

  /**
   * 建立或更新會計科目（根據 fullcode）
   */
  saveAccountSubject: asyncHandler(async (req: Request, res: Response) => {
    const result = await accountSubjectService.saveAccountSubjectByFullcode(req.body);
    ResponseHelper.success(res, result);
  }),

  /**
   * 建立會計科目
   */
  createAccountSubject: asyncHandler(async (req: Request, res: Response) => {
    const result = await accountSubjectService.createAccountSubject(req.body);
    ResponseHelper.created(res, result);
  }),

  /**
   * 更新會計科目
   */
  updateAccountSubject: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await accountSubjectService.updateAccountSubject(id, req.body);
    ResponseHelper.success(res, result);
  }),

  /**
   * 刪除會計科目
   */
  deleteAccountSubject: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    await accountSubjectService.deleteAccountSubject(id);
    ResponseHelper.success(res, null, '會計科目已刪除');
  }),

  /**
   * 取得子科目列表
   */
  getChildAccountSubjects: asyncHandler(async (req: Request, res: Response) => {
    const { parentId } = req.params;
    const subjects = await accountSubjectService.getChildAccountSubjects(parentId);
    ResponseHelper.success(res, subjects);
  }),
};



