/**
 * 客戶服務層
 * 處理與 SQL Server 的資料互動
 */

import { executeQuery, executeQueryOne, executeCommand, executeTransaction } from '../utils/db';
import { SQLCustomer, SQLCustomerContact, SQLCustomerInvoiceInfo } from '../models/SQLCustomer';

export const customerSQLService = {
  /**
   * 取得所有客戶 (含聯絡人與發票資訊)
   */
  async getAllCustomers() {
    // 1. 取得主表
    const customers = await executeQuery<any>(`
      SELECT 
        id, companyCode, companyName, companyNationality, companyEnglishName,
        companyWebsite, companyCurrency, industry, channel, companyPhone,
        companyFax, companyEmail, mailingFeeDeducted, mailingAddressList,
        currency, companyCategory, notes, isActive, closingDay,
        collectionMonths, paymentDay
      FROM Customers
      ORDER BY companyCode
    `);

    // 2. 取得所有聯絡人
    const contacts = await executeQuery<any>(`SELECT * FROM CustomerContacts WHERE isActive = 1`);

    // 3. 取得所有發票資訊
    const invoices = await executeQuery<any>(`SELECT * FROM CustomerInvoiceInfo`);

    // 組合資料回傳格式以符合前端需求
    return customers.map(c => ({
      ...c,
      // mapping: SQL isActive (bit) -> UI status (string)
      status: c.isActive ? '已啟用' : '未啟用',
      // mapping: SQL mailingAddressList (string) -> UI array
      mailingAddressList: c.mailingAddressList ? JSON.parse(c.mailingAddressList) : [],
      // 組合子表
      contactList: contacts.filter(con => con.customerId === c.id).map(con => ({
        ...con,
        contactName: con.name, // mapping: SQL name -> UI contactName
        jobTitle: con.position // mapping: SQL position -> UI jobTitle
      })),
      invoiceInfoList: invoices.filter(inv => inv.customerId === c.id)
    }));
  },

  /**
   * 建立新客戶 (使用 Transaction 確保完整性)
   */
  async createCustomer(data: any) {
    return await executeTransaction(async (tx) => {
      const customerId = crypto.randomUUID(); // 或由 SQL NEWID() 生成，此處統一前端/後端一致性

      // 1. 插入主表
      const customerQuery = `
        INSERT INTO Customers (
          id, companyCode, companyName, companyNationality, companyEnglishName,
          companyWebsite, companyCurrency, industry, channel, companyPhone,
          companyFax, companyEmail, mailingFeeDeducted, mailingAddressList,
          currency, companyCategory, notes, isActive, closingDay,
          collectionMonths, paymentDay
        ) VALUES (
          @id, @companyCode, @companyName, @companyNationality, @companyEnglishName,
          @companyWebsite, @companyCurrency, @industry, @channel, @companyPhone,
          @companyFax, @companyEmail, @mailingFeeDeducted, @mailingAddressList,
          @currency, @companyCategory, @notes, @isActive, @closingDay,
          @collectionMonths, @paymentDay
        )
      `;

      await executeCommand(customerQuery, {
        id: customerId,
        companyCode: data.companyCode,
        companyName: data.companyName,
        companyNationality: data.companyNationality || null,
        companyEnglishName: data.companyEnglishName || null,
        companyWebsite: data.companyWebsite || null,
        companyCurrency: data.companyCurrency || 'TWD',
        industry: data.industry || null,
        channel: data.channel || null,
        companyPhone: data.companyPhone || null,
        companyFax: data.companyFax || null,
        companyEmail: data.companyEmail || null,
        mailingFeeDeducted: data.mailingFeeDeducted ? 1 : 0,
        mailingAddressList: data.mailingAddressList ? JSON.stringify(data.mailingAddressList) : '[]',
        currency: data.currency || 'TWD',
        companyCategory: data.companyCategory || '客戶',
        notes: data.notes || null,
        isActive: data.status === '已啟用' ? 1 : 0,
        closingDay: data.closingDay || null,
        collectionMonths: data.collectionMonths || null,
        paymentDay: data.paymentDay || null
      });

      // 2. 插入聯絡人
      if (data.contactList && data.contactList.length > 0) {
        for (const contact of data.contactList) {
          const contactQuery = `
            INSERT INTO CustomerContacts (
              id, customerId, name, position, mobile, email, phone, 
              contactType, gender, department, extension, fax, alternatePhone, notes
            ) VALUES (
              @id, @customerId, @name, @position, @mobile, @email, @phone,
              @contactType, @gender, @department, @extension, @fax, @alternatePhone, @notes
            )
          `;
          await executeCommand(contactQuery, {
            id: crypto.randomUUID(),
            customerId: customerId,
            name: contact.contactName,
            position: contact.jobTitle || null,
            mobile: contact.mobile || null,
            email: contact.email || null,
            phone: contact.phone || null,
            contactType: contact.contactType || null,
            gender: contact.gender || null,
            department: contact.department || null,
            extension: contact.extension || null,
            fax: contact.fax || null,
            alternatePhone: contact.alternatePhone || null,
            notes: contact.notes || null
          });
        }
      }

      // 3. 插入發票資訊
      if (data.invoiceInfoList && data.invoiceInfoList.length > 0) {
        for (const inv of data.invoiceInfoList) {
          const invQuery = `
            INSERT INTO CustomerInvoiceInfo (
              id, customerId, taxId, invoiceName, invoiceAddress
            ) VALUES (
              @id, @customerId, @taxId, @invoiceName, @invoiceAddress
            )
          `;
          await executeCommand(invQuery, {
            id: crypto.randomUUID(),
            customerId: customerId,
            taxId: inv.taxId || null,
            invoiceName: inv.invoiceName,
            invoiceAddress: inv.invoiceAddress || null
          });
        }
      }

      return { id: customerId };
    });
  },

  /**
   * 更新客戶
   */
  async updateCustomer(id: string, data: any) {
    return await executeTransaction(async (tx) => {
      // 1. 更新主表
      const customerQuery = `
        UPDATE Customers SET 
          companyCode = @companyCode,
          companyName = @companyName,
          companyNationality = @companyNationality,
          companyEnglishName = @companyEnglishName,
          companyWebsite = @companyWebsite,
          companyCurrency = @companyCurrency,
          industry = @industry,
          channel = @channel,
          companyPhone = @companyPhone,
          companyFax = @companyFax,
          companyEmail = @companyEmail,
          mailingFeeDeducted = @mailingFeeDeducted,
          mailingAddressList = @mailingAddressList,
          currency = @currency,
          companyCategory = @companyCategory,
          notes = @notes,
          isActive = @isActive,
          closingDay = @closingDay,
          collectionMonths = @collectionMonths,
          paymentDay = @paymentDay,
          updatedAt = GETDATE()
        WHERE id = @id
      `;

      await executeCommand(customerQuery, {
        id,
        companyCode: data.companyCode,
        companyName: data.companyName,
        companyNationality: data.companyNationality || null,
        companyEnglishName: data.companyEnglishName || null,
        companyWebsite: data.companyWebsite || null,
        companyCurrency: data.companyCurrency || 'TWD',
        industry: data.industry || null,
        channel: data.channel || null,
        companyPhone: data.companyPhone || null,
        companyFax: data.companyFax || null,
        companyEmail: data.companyEmail || null,
        mailingFeeDeducted: data.mailingFeeDeducted ? 1 : 0,
        mailingAddressList: data.mailingAddressList ? JSON.stringify(data.mailingAddressList) : '[]',
        currency: data.currency || 'TWD',
        companyCategory: data.companyCategory || '客戶',
        notes: data.notes || null,
        isActive: data.status === '已啟用' ? 1 : 0,
        closingDay: data.closingDay || null,
        collectionMonths: data.collectionMonths || null,
        paymentDay: data.paymentDay || null
      });

      // 2. 更新聯絡人 (先刪再增，最簡單的方式)
      await executeCommand(`DELETE FROM CustomerContacts WHERE customerId = @id`, { id });
      if (data.contactList && data.contactList.length > 0) {
        for (const contact of data.contactList) {
          const contactQuery = `
            INSERT INTO CustomerContacts (
              id, customerId, name, position, mobile, email, phone, 
              contactType, gender, department, extension, fax, alternatePhone, notes
            ) VALUES (
              @contactId, @id, @name, @position, @mobile, @email, @phone,
              @contactType, @gender, @department, @extension, @fax, @alternatePhone, @notes
            )
          `;
          await executeCommand(contactQuery, {
            contactId: crypto.randomUUID(),
            id,
            name: contact.contactName,
            position: contact.jobTitle || null,
            mobile: contact.mobile || null,
            email: contact.email || null,
            phone: contact.phone || null,
            contactType: contact.contactType || null,
            gender: contact.gender || null,
            department: contact.department || null,
            extension: contact.extension || null,
            fax: contact.fax || null,
            alternatePhone: contact.alternatePhone || null,
            notes: contact.notes || null
          });
        }
      }

      // 3. 更新發票資訊 (先刪再增)
      await executeCommand(`DELETE FROM CustomerInvoiceInfo WHERE customerId = @id`, { id });
      if (data.invoiceInfoList && data.invoiceInfoList.length > 0) {
        for (const inv of data.invoiceInfoList) {
          const invQuery = `
            INSERT INTO CustomerInvoiceInfo (
              id, customerId, taxId, invoiceName, invoiceAddress
            ) VALUES (
              @invId, @id, @taxId, @invoiceName, @invoiceAddress
            )
          `;
          await executeCommand(invQuery, {
            invId: crypto.randomUUID(),
            id,
            taxId: inv.taxId || null,
            invoiceName: inv.invoiceName,
            invoiceAddress: inv.invoiceAddress || null
          });
        }
      }

      return { id };
    });
  },

  /**
   * 刪除客戶
   */
  async deleteCustomer(id: string) {
    return await executeTransaction(async (tx) => {
      // 由於 SQL 定義了 ON DELETE CASCADE，只需刪除主表
      const affectedRows = await executeCommand(`DELETE FROM Customers WHERE id = @id`, { id });
      return affectedRows > 0;
    });
  }
};
