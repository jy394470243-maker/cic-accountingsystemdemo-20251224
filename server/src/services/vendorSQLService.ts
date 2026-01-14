import { randomUUID } from 'crypto';
import { executeQuery, executeCommand, executeTransaction } from '../utils/db';
// @ts-ignore
import { SQLVendor, SQLVendorContact, SQLVendorInvoiceInfo } from '../models/SQLVendor';

export const vendorSQLService = {
  /**
   * 取得所有廠商 (含聯絡人與發票資訊)
   */
  async getAllVendors() {
    // 1. 取得主表
    const vendors = await executeQuery<any>(`
      SELECT 
        id, companyCode, companyName, companyNationality, companyEnglishName,
        companyWebsite, companyCurrency, industry, channel, companyPhone,
        companyFax, companyEmail, mailingFeeDeducted, mailingAddressList,
        currency, companyCategory, notes, isActive, closingDay,
        collectionMonths, paymentDay
      FROM Vendors
      ORDER BY companyCode
    `);

    // 2. 取得所有聯絡人
    const contacts = await executeQuery<any>(`SELECT * FROM VendorContacts WHERE isActive = 1`);

    // 3. 取得所有發票資訊
    const invoices = await executeQuery<any>(`SELECT * FROM VendorInvoiceInfo`);

    // 組合資料回傳格式以符合前端需求
    return vendors.map(v => ({
      ...v,
      // mapping: SQL isActive (bit) -> UI status (string)
      status: v.isActive ? '已啟用' : '未啟用',
      // mapping: SQL mailingAddressList (string) -> UI array
      mailingAddressList: v.mailingAddressList ? JSON.parse(v.mailingAddressList) : [],
      // 組合子表
      contactList: contacts.filter(con => con.vendorId === v.id).map(con => ({
        ...con,
        contactName: con.contactName, // mapping: SQL contactName -> UI contactName
        jobTitle: con.jobTitle // mapping: SQL jobTitle -> UI jobTitle
      })),
      invoiceInfoList: invoices.filter(inv => inv.vendorId === v.id)
    }));
  },

  /**
   * 建立新廠商 (使用 Transaction 確保完整性)
   */
  async createVendor(data: any) {
    return await executeTransaction(async (tx) => {
      const vendorId = randomUUID();

      // 1. 插入主表
      const vendorQuery = `
        INSERT INTO Vendors (
          [id], [companyCode], [companyName], [companyNationality], [companyEnglishName],
          [companyWebsite], [companyCurrency], [industry], [channel], [companyPhone],
          [companyFax], [companyEmail], [mailingFeeDeducted], [mailingAddressList],
          [currency], [companyCategory], [notes], [isActive], [closingDay],
          [collectionMonths], [paymentDay]
        ) VALUES (
          @id, @companyCode, @companyName, @companyNationality, @companyEnglishName,
          @companyWebsite, @companyCurrency, @industry, @channel, @companyPhone,
          @companyFax, @companyEmail, @mailingFeeDeducted, @mailingAddressList,
          @currency, @companyCategory, @notes, @isActive, @closingDay,
          @collectionMonths, @paymentDay
        )
      `;

      await executeCommand(vendorQuery, {
        id: vendorId,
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
        companyCategory: data.companyCategory || '供應商',
        notes: data.notes || null,
        isActive: data.status === '已啟用' ? 1 : 0,
        closingDay: data.closingDay || null,
        collectionMonths: data.collectionMonths || null,
        paymentDay: data.paymentDay || null
      }, tx);

      // 2. 插入聯絡人
      if (data.contactList && data.contactList.length > 0) {
        for (const contact of data.contactList) {
          const contactQuery = `
            INSERT INTO VendorContacts (
              [id], [vendorId], [contactName], [jobTitle], [mobile], [email], [phone], 
              [contactType], [gender], [department], [extension], [fax], [alternatePhone], [notes]
            ) VALUES (
              @id, @vendorId, @contactName, @jobTitle, @mobile, @email, @phone,
              @contactType, @gender, @department, @extension, @fax, @alternatePhone, @notes
            )
          `;
          await executeCommand(contactQuery, {
            id: randomUUID(),
            vendorId: vendorId,
            contactName: contact.contactName,
            jobTitle: contact.jobTitle || null,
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
          }, tx);
        }
      }

      // 3. 插入發票資訊
      if (data.invoiceInfoList && data.invoiceInfoList.length > 0) {
        for (const inv of data.invoiceInfoList) {
          const invQuery = `
            INSERT INTO VendorInvoiceInfo (
              [id], [vendorId], [taxId], [invoiceName], [invoiceAddress]
            ) VALUES (
              @id, @vendorId, @taxId, @invoiceName, @invoiceAddress
            )
          `;
          await executeCommand(invQuery, {
            id: randomUUID(),
            vendorId: vendorId,
            taxId: inv.taxId || null,
            invoiceName: inv.invoiceName,
            invoiceAddress: inv.invoiceAddress || null
          }, tx);
        }
      }

      return { id: vendorId };
    });
  },

  /**
   * 更新廠商
   */
  async updateVendor(id: string, data: any) {
    return await executeTransaction(async (tx) => {
      // 1. 更新主表
      const vendorQuery = `
        UPDATE Vendors SET 
          [companyCode] = @companyCode,
          [companyName] = @companyName,
          [companyNationality] = @companyNationality,
          [companyEnglishName] = @companyEnglishName,
          [companyWebsite] = @companyWebsite,
          [companyCurrency] = @companyCurrency,
          [industry] = @industry,
          [channel] = @channel,
          [companyPhone] = @companyPhone,
          [companyFax] = @companyFax,
          [companyEmail] = @companyEmail,
          [mailingFeeDeducted] = @mailingFeeDeducted,
          [mailingAddressList] = @mailingAddressList,
          [currency] = @currency,
          [companyCategory] = @companyCategory,
          [notes] = @notes,
          [isActive] = @isActive,
          [closingDay] = @closingDay,
          [collectionMonths] = @collectionMonths,
          [paymentDay] = @paymentDay,
          [updatedAt] = GETDATE()
        WHERE [id] = @id
      `;

      await executeCommand(vendorQuery, {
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
        companyCategory: data.companyCategory || '供應商',
        notes: data.notes || null,
        isActive: data.status === '已啟用' ? 1 : 0,
        closingDay: data.closingDay || null,
        collectionMonths: data.collectionMonths || null,
        paymentDay: data.paymentDay || null
      }, tx);

      // 2. 更新聯絡人 (先刪再增)
      await executeCommand(`DELETE FROM VendorContacts WHERE vendorId = @id`, { id }, tx);
      if (data.contactList && data.contactList.length > 0) {
        for (const contact of data.contactList) {
          const contactQuery = `
            INSERT INTO VendorContacts (
              [id], [vendorId], [contactName], [jobTitle], [mobile], [email], [phone], 
              [contactType], [gender], [department], [extension], [fax], [alternatePhone], [notes]
            ) VALUES (
              @contactId, @id, @contactName, @jobTitle, @mobile, @email, @phone,
              @contactType, @gender, @department, @extension, @fax, @alternatePhone, @notes
            )
          `;
          await executeCommand(contactQuery, {
            contactId: randomUUID(),
            id,
            contactName: contact.contactName,
            jobTitle: contact.jobTitle || null,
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
          }, tx);
        }
      }

      // 3. 更新發票資訊 (先刪再增)
      await executeCommand(`DELETE FROM VendorInvoiceInfo WHERE vendorId = @id`, { id }, tx);
      if (data.invoiceInfoList && data.invoiceInfoList.length > 0) {
        for (const inv of data.invoiceInfoList) {
          const invQuery = `
            INSERT INTO VendorInvoiceInfo (
              [id], [vendorId], [taxId], [invoiceName], [invoiceAddress]
            ) VALUES (
              @invId, @id, @taxId, @invoiceName, @invoiceAddress
            )
          `;
          await executeCommand(invQuery, {
            invId: randomUUID(),
            id,
            taxId: inv.taxId || null,
            invoiceName: inv.invoiceName,
            invoiceAddress: inv.invoiceAddress || null
          }, tx);
        }
      }

      return { id };
    });
  },

  /**
   * 刪除廠商
   */
  async deleteVendor(id: string) {
    return await executeTransaction(async (tx) => {
      // 由於 SQL 定義了 ON DELETE CASCADE，只需刪除主表
      const affectedRows = await executeCommand(`DELETE FROM Vendors WHERE id = @id`, { id }, tx);
      return affectedRows > 0;
    });
  }
};
