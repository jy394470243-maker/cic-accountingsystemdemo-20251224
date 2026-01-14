
import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';

export type UserStatus = "已啟用" | "未啟用";

export interface User {
    id: string;
    userCode: string;
    username: string;
    password?: string;
    roleIds: string[];
    roleNames: string[];
    department: string;
    position: string;
    phone: string;
    extension: string;
    fax: string;
    mobile: string;
    backupPhone: string;
    email: string;
    remark: string;
    status: UserStatus;
    createdAt?: string;
    updatedAt?: string;
}

export const userService = {
    /**
     * 取得所有使用者
     */
    async getUsers(): Promise<ApiResponse<User[]>> {
        return apiService.get<User[]>(API_ENDPOINTS.users.list);
    },

    /**
     * 取得單一使用者
     */
    async getUserById(id: string): Promise<ApiResponse<User>> {
        return apiService.get<User>(API_ENDPOINTS.users.detail(id));
    },

    /**
     * 根據 username 取得使用者
     */
    async getUserByUsername(username: string): Promise<ApiResponse<User>> {
        const url = `${API_ENDPOINTS.users.byUsername}?username=${encodeURIComponent(username)}`;
        return apiService.get<User>(url);
    },

    /**
     * 根據 userCode 取得使用者
     */
    async getUserByUserCode(userCode: string): Promise<ApiResponse<User>> {
        const url = `${API_ENDPOINTS.users.byUserCode}?userCode=${encodeURIComponent(userCode)}`;
        return apiService.get<User>(url);
    },

    /**
     * 建立使用者
     */
    async createUser(data: Partial<User>): Promise<ApiResponse<{ id: string }>> {
        return apiService.post<{ id: string }>(API_ENDPOINTS.users.create, data);
    },

    /**
     * 更新使用者
     */
    async updateUser(id: string, data: Partial<User>): Promise<ApiResponse<{ id: string }>> {
        return apiService.put<{ id: string }>(API_ENDPOINTS.users.update(id), data);
    },

    /**
     * 刪除使用者
     */
    async deleteUser(id: string): Promise<ApiResponse<void>> {
        return apiService.delete<void>(API_ENDPOINTS.users.delete(id));
    },

    /**
     * 驗證使用者登入
     */
    async login(username: string, password: string): Promise<ApiResponse<User>> {
        return apiService.post<User>(API_ENDPOINTS.users.login, { username, password });
    }
};
