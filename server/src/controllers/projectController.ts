/**
 * 專案控制器
 */

import { Request, Response } from 'express';
import { projectSQLService } from '../services/projectSQLService';
import { ResponseHelper, asyncHandler } from '../middleware/response';

export const projectController = {
    /**
     * 取得專案列表
     */
    getProjects: asyncHandler(async (req: Request, res: Response) => {
        const projects = await projectSQLService.getAllProjects();
        ResponseHelper.success(res, projects);
    }),

    /**
     * 取得單一專案
     */
    getProjectById: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const project = await projectSQLService.getProjectById(id);
        if (!project) {
            return ResponseHelper.notFound(res, '找不到專案');
        }
        ResponseHelper.success(res, project);
    }),

    /**
     * 建立專案
     */
    createProject: asyncHandler(async (req: Request, res: Response) => {
        const result = await projectSQLService.createProject(req.body);
        ResponseHelper.created(res, result, '建立成功');
    }),

    /**
     * 更新專案
     */
    updateProject: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await projectSQLService.updateProject(id, req.body);
        ResponseHelper.success(res, result, '更新成功');
    }),

    /**
     * 刪除專案
     */
    deleteProject: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await projectSQLService.deleteProject(id);
        ResponseHelper.success(res, null, '刪除成功');
    })
};
