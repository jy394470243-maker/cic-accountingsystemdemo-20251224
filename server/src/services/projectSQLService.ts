/**
 * 專案服務層
 * 處理與 SQL Server 的資料互動
 */

import { executeQuery, executeCommand } from '../utils/db';
import crypto from 'crypto';

export const projectSQLService = {
    /**
     * 取得所有專案
     */
    async getAllProjects() {
        return await executeQuery<any>(`
      SELECT 
        id, code, name, company, status, startDate, endDate,
        projectManager, accountingManager, accountingSupervisor,
        payer, payee, collectionStaff, description, isActive,
        createdAt, updatedAt
      FROM Projects
      ORDER BY code
    `);
    },

    /**
     * 取得單一專案
     */
    async getProjectById(id: string) {
        const result = await executeQuery<any>(`
      SELECT * FROM Projects WHERE id = @id
    `, { id });
        return result[0];
    },

    /**
     * 建立新專案
     */
    async createProject(data: any) {
        const id = crypto.randomUUID();
        const query = `
      INSERT INTO Projects (
        id, code, name, company, status, startDate, endDate,
        projectManager, accountingManager, accountingSupervisor,
        payer, payee, collectionStaff, description, isActive
      ) VALUES (
        @id, @code, @name, @company, @status, @startDate, @endDate,
        @projectManager, @accountingManager, @accountingSupervisor,
        @payer, @payee, @collectionStaff, @description, @isActive
      )
    `;
        await executeCommand(query, {
            id,
            code: data.code,
            name: data.name,
            company: data.company || null,
            status: data.status || '規劃中',
            startDate: data.startDate || null,
            endDate: data.endDate || null,
            projectManager: data.projectManager || null,
            accountingManager: data.accountingManager || null,
            accountingSupervisor: data.accountingSupervisor || null,
            payer: data.payer || null,
            payee: data.payee || null,
            collectionStaff: data.collectionStaff || null,
            description: data.description || null,
            isActive: 1
        });
        return await this.getProjectById(id);
    },

    /**
     * 更新專案
     */
    async updateProject(id: string, data: any) {
        const query = `
      UPDATE Projects SET 
        name = @name,
        company = @company,
        status = @status,
        startDate = @startDate,
        endDate = @endDate,
        projectManager = @projectManager,
        accountingManager = @accountingManager,
        accountingSupervisor = @accountingSupervisor,
        payer = @payer,
        payee = @payee,
        collectionStaff = @collectionStaff,
        description = @description,
        updatedAt = GETDATE()
      WHERE id = @id
    `;
        await executeCommand(query, {
            id,
            name: data.name,
            company: data.company || null,
            status: data.status,
            startDate: data.startDate || null,
            endDate: data.endDate || null,
            projectManager: data.projectManager || null,
            accountingManager: data.accountingManager || null,
            accountingSupervisor: data.accountingSupervisor || null,
            payer: data.payer || null,
            payee: data.payee || null,
            collectionStaff: data.collectionStaff || null,
            description: data.description || null
        });
        return await this.getProjectById(id);
    },

    /**
     * 刪除專案
     */
    async deleteProject(id: string) {
        const affectedRows = await executeCommand(`DELETE FROM Projects WHERE id = @id`, { id });
        return affectedRows > 0;
    }
};
