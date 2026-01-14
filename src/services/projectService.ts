/**
 * 專案相關 API Service
 */

import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';

export interface Project {
    id: string;
    code: string;
    name: string;
    company: string;
    status: string;
    startDate: string;
    endDate: string;
    projectManager: string;
    accountingManager: string;
    accountingSupervisor: string;
    payer: string;
    payee: string;
    collectionStaff: string;
    description?: string;
    isActive?: boolean;
}

/**
 * 專案服務
 */
export const projectService = {
    /**
     * 取得專案列表
     */
    async getProjects(): Promise<ApiResponse<Project[]>> {
        return apiService.get<Project[]>(API_ENDPOINTS.projects.list);
    },

    /**
     * 取得專案詳情
     */
    async getProjectById(id: string): Promise<ApiResponse<Project>> {
        return apiService.get<Project>(API_ENDPOINTS.projects.detail(id));
    },

    /**
     * 新增專案
     */
    async createProject(data: Omit<Project, 'id'>): Promise<ApiResponse<Project>> {
        return apiService.post<Project>(API_ENDPOINTS.projects.create, data);
    },

    /**
     * 更新專案
     */
    async updateProject(id: string, data: Partial<Project>): Promise<ApiResponse<Project>> {
        return apiService.put<Project>(API_ENDPOINTS.projects.update(id), data);
    },

    /**
     * 刪除專案
     */
    async deleteProject(id: string): Promise<ApiResponse<void>> {
        return apiService.delete<void>(API_ENDPOINTS.projects.delete(id));
    },
};
