
import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';

export type RoleStatus = "已啟用" | "未啟用";

export interface Permission {
    id: string;
    name: string;
    category: string;
    description?: string;
}

export interface Role {
    id: string;
    roleCode: string;
    roleName: string;
    description: string;
    permissions: string[];
    status: RoleStatus;
    userCount: number;
    createdDate: string;
    updatedDate: string;
}

export const roleService = {
    /**
     * 取得所有角色
     */
    async getRoles(): Promise<ApiResponse<Role[]>> {
        return apiService.get<Role[]>(API_ENDPOINTS.roles.list);
    },

    /**
     * 取得所有權限
     */
    async getPermissions(): Promise<ApiResponse<Permission[]>> {
        return apiService.get<Permission[]>(API_ENDPOINTS.permissions.list);
    },

    /**
     * 建立角色
     */
    async createRole(data: Partial<Role>): Promise<ApiResponse<{ id: string }>> {
        return apiService.post<{ id: string }>(API_ENDPOINTS.roles.create, data);
    },

    /**
     * 更新角色
     */
    async updateRole(id: string, data: Partial<Role>): Promise<ApiResponse<{ id: string }>> {
        return apiService.put<{ id: string }>(API_ENDPOINTS.roles.update(id), data);
    },

    /**
     * 刪除角色
     */
    async deleteRole(id: string): Promise<ApiResponse<void>> {
        return apiService.delete<void>(API_ENDPOINTS.roles.delete(id));
    }
};
