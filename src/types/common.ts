/**
 * 共享類型定義
 */

export interface InvoiceInfo {
  id: string;
  taxId: string;
  invoiceName: string;
  invoiceAddress: string;
}

export interface Contact {
  id: string;
  contactType: string;
  contactName: string;
  gender: string;
  department: string;
  jobTitle: string;
  phone: string;
  extension: string;
  fax: string;
  mobile: string;
  alternatePhone: string;
  email: string;
  notes: string;
}

export interface Address {
  id: string;
  addressType: string;
  addressName: string;
  postalCode: string;
  address: string;
  notes: string;
}
