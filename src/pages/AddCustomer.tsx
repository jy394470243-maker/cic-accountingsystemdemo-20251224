import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, Users, ArrowUp, ArrowDown, Pencil, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { customerService } from "@/services/customerService";
import { InvoiceInfo, Contact } from "@/types/common";
import { generateId } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

export default function AddCustomer() {
  const navigate = useNavigate();
  const contactRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [editingContactIndex, setEditingContactIndex] = useState<number | null>(null);
  const [selectedContacts, setSelectedContacts] = useState<Set<string>>(new Set());
  const [currentContact, setCurrentContact] = useState<Contact>({
    id: "",
    contactType: "",
    contactName: "",
    gender: "",
    department: "",
    jobTitle: "",
    phone: "",
    extension: "",
    fax: "",
    mobile: "",
    alternatePhone: "",
    email: "",
    notes: "",
  });

  const [formData, setFormData] = useState({
    companyCode: "",
    companyName: "",
    companyNationality: "",
    companyEnglishName: "",
    companyWebsite: "",
    companyCurrency: "TWD",
    industry: "",
    channel: "",
    companyPhone: "",
    companyFax: "",
    companyEmail: "",
    invoiceInfoList: [{ id: generateId(), taxId: "", invoiceName: "", invoiceAddress: "" }] as InvoiceInfo[],
    contactList: [] as Contact[],
    mailingFeeDeducted: false,
    mailingAddressList: [""] as string[],
    // 付款條件
    closingDay: "" as string,
    collectionMonths: "" as string,
    paymentDay: "" as string,
    notes: "",
    status: "已啟用" as "已啟用" | "未啟用",
  });

  const handleSubmit = async () => {
    if (!formData.companyName.trim()) {
      toast.error("請輸入公司名稱");
      return;
    }

    const response = await customerService.createCustomer({
      ...formData,
      companyCategory: "客戶"
    });

    if (response.success) {
      toast.success("新增成功");
      navigate("/customers");
    } else {
      toast.error(response.error || "操作失敗");
    }
  };

  const addInvoiceInfo = () => {
    setFormData({
      ...formData,
      invoiceInfoList: [...formData.invoiceInfoList, { id: generateId(), taxId: "", invoiceName: "", invoiceAddress: "" }],
    });
  };

  const updateInvoiceInfo = (index: number, field: keyof InvoiceInfo, value: string) => {
    const updated = [...formData.invoiceInfoList];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, invoiceInfoList: updated });
  };

  const removeInvoiceInfo = (index: number) => {
    if (formData.invoiceInfoList.length > 1) {
      setFormData({
        ...formData,
        invoiceInfoList: formData.invoiceInfoList.filter((_, i) => i !== index),
      });
    }
  };

  const addMailingAddress = () => {
    setFormData({
      ...formData,
      mailingAddressList: [...formData.mailingAddressList, ""],
    });
  };

  const updateMailingAddress = (index: number, value: string) => {
    const updated = [...formData.mailingAddressList];
    updated[index] = value;
    setFormData({ ...formData, mailingAddressList: updated });
  };

  const removeMailingAddress = (index: number) => {
    if (formData.mailingAddressList.length > 1) {
      setFormData({
        ...formData,
        mailingAddressList: formData.mailingAddressList.filter((_, i) => i !== index),
      });
    }
  };

  const openAddContactDialog = () => {
    setCurrentContact({
      id: generateId(),
      contactType: "",
      contactName: "",
      gender: "",
      department: "",
      jobTitle: "",
      phone: "",
      extension: "",
      fax: "",
      mobile: "",
      alternatePhone: "",
      email: "",
      notes: "",
    });
    setEditingContactIndex(null);
    setIsViewMode(false);
    setIsContactDialogOpen(true);
  };

  const openViewContactDialog = (index: number) => {
    setCurrentContact({ ...formData.contactList[index] });
    setEditingContactIndex(index);
    setIsViewMode(true);
    setIsContactDialogOpen(true);
  };

  const openEditContactDialog = (index: number) => {
    setCurrentContact({ ...formData.contactList[index] });
    setEditingContactIndex(index);
    setIsViewMode(false);
    setIsContactDialogOpen(true);
  };

  const saveContact = () => {
    if (editingContactIndex !== null) {
      const updated = [...formData.contactList];
      updated[editingContactIndex] = currentContact;
      setFormData({ ...formData, contactList: updated });
    } else {
      setFormData({
        ...formData,
        contactList: [...formData.contactList, currentContact],
      });
    }
    setIsContactDialogOpen(false);
  };

  const removeContact = (index: number) => {
    setFormData({
      ...formData,
      contactList: formData.contactList.filter((_, i) => i !== index),
    });
  };

  const confirmDeleteSelected = () => {
    setIsDeleteAlertOpen(true);
  };

  const toggleSelectContact = (id: string) => {
    const newSelected = new Set(selectedContacts);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedContacts(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedContacts.size === formData.contactList.length) {
      setSelectedContacts(new Set());
    } else {
      setSelectedContacts(new Set(formData.contactList.map(c => c.id)));
    }
  };

  const deleteSelectedContacts = () => {
    setFormData({
      ...formData,
      contactList: formData.contactList.filter(c => !selectedContacts.has(c.id)),
    });
    setSelectedContacts(new Set());
  };

  const scrollToSection = (ref: React.RefObject<HTMLDivElement>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToBottom = () => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
  };

  return (
    <div className="p-6 pt-4">
      {/* 快捷按鈕 */}
      <div className="fixed right-8 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-2">
        <Button
          variant="default"
          size="icon"
          onClick={() => scrollToSection(contactRef)}
          title="跳到聯絡人"
          className="shadow-lg hover-scale"
        >
          <Users className="h-4 w-4" />
        </Button>
        <div className="border-t border-primary/20 my-2" />
        <Button
          variant="default"
          size="icon"
          onClick={scrollToTop}
          title="回到最上方"
          className="shadow-lg hover-scale"
        >
          <ArrowUp className="h-4 w-4" />
        </Button>
        <Button
          variant="default"
          size="icon"
          onClick={scrollToBottom}
          title="移到最下方"
          className="shadow-lg hover-scale"
        >
          <ArrowDown className="h-4 w-4" />
        </Button>
      </div>

      <div className="max-w-[1400px] mx-auto space-y-6">
        <div ref={topRef} className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/customers")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">新增客戶</h1>
            <p className="text-muted-foreground mt-1">填寫客戶資訊</p>
          </div>
        </div>

        <Card className="p-6">
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>客戶代號</Label>
                <Input
                  placeholder="輸入框"
                  value={formData.companyCode}
                  onChange={(e) => setFormData({ ...formData, companyCode: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>公司名稱</Label>
                <Input
                  placeholder="輸入框"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>公司簡稱</Label>
                <Input
                  placeholder="輸入框"
                  value={formData.companyNationality}
                  onChange={(e) => setFormData({ ...formData, companyNationality: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>公司英文名</Label>
                <Input
                  placeholder="輸入框"
                  value={formData.companyEnglishName}
                  onChange={(e) => setFormData({ ...formData, companyEnglishName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>公司網站</Label>
                <Input
                  placeholder="輸入框"
                  value={formData.companyWebsite}
                  onChange={(e) => setFormData({ ...formData, companyWebsite: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>公司常用幣別</Label>
                <Select value={formData.companyCurrency} onValueChange={(value) => setFormData({ ...formData, companyCurrency: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="選擇幣別" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TWD">台幣 (TWD)</SelectItem>
                    <SelectItem value="USD">美金 (USD)</SelectItem>
                    <SelectItem value="JPY">日圓 (JPY)</SelectItem>
                    <SelectItem value="EUR">歐元 (EUR)</SelectItem>
                    <SelectItem value="GBP">英鎊 (GBP)</SelectItem>
                    <SelectItem value="CNY">人民幣 (CNY)</SelectItem>
                    <SelectItem value="HKD">港幣 (HKD)</SelectItem>
                    <SelectItem value="SGD">新加坡幣 (SGD)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>郵寄費</Label>
                <div className="flex items-center space-x-2 h-10">
                  <Checkbox
                    id="mailingFee"
                    checked={formData.mailingFeeDeducted}
                    onCheckedChange={(checked) => setFormData({ ...formData, mailingFeeDeducted: checked as boolean })}
                  />
                  <label
                    htmlFor="mailingFee"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    內扣
                  </label>
                </div>
              </div>
              <div className="space-y-2">
                <Label>狀態</Label>
                <Select value={formData.status} onValueChange={(value: "已啟用" | "未啟用") => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="已啟用">已啟用</SelectItem>
                    <SelectItem value="未啟用">未啟用</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>結帳日</Label>
                <Input
                  placeholder="1-31"
                  value={formData.closingDay}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      closingDay: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>收款月數</Label>
                <Input
                  placeholder="輸入收款月數"
                  value={formData.collectionMonths}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      collectionMonths: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>入款日</Label>
                <Input
                  placeholder="1-31"
                  value={formData.paymentDay}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      paymentDay: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>行業別</Label>
                <Select value={formData.industry} onValueChange={(value) => setFormData({ ...formData, industry: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="選擇行業別" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="製造業">製造業</SelectItem>
                    <SelectItem value="科技業">科技業</SelectItem>
                    <SelectItem value="金融業">金融業</SelectItem>
                    <SelectItem value="服務業">服務業</SelectItem>
                    <SelectItem value="零售業">零售業</SelectItem>
                    <SelectItem value="批發業">批發業</SelectItem>
                    <SelectItem value="貿易業">貿易業</SelectItem>
                    <SelectItem value="建築業">建築業</SelectItem>
                    <SelectItem value="餐飲業">餐飲業</SelectItem>
                    <SelectItem value="醫療業">醫療業</SelectItem>
                    <SelectItem value="教育業">教育業</SelectItem>
                    <SelectItem value="運輸業">運輸業</SelectItem>
                    <SelectItem value="其他">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>通路</Label>
                <Select value={formData.channel} onValueChange={(value) => setFormData({ ...formData, channel: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="選擇通路" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="直銷">直銷</SelectItem>
                    <SelectItem value="經銷商">經銷商</SelectItem>
                    <SelectItem value="代理商">代理商</SelectItem>
                    <SelectItem value="電商平台">電商平台</SelectItem>
                    <SelectItem value="實體門市">實體門市</SelectItem>
                    <SelectItem value="線上通路">線上通路</SelectItem>
                    <SelectItem value="批發通路">批發通路</SelectItem>
                    <SelectItem value="零售通路">零售通路</SelectItem>
                    <SelectItem value="其他">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>公司電話</Label>
                <Input
                  placeholder="輸入框"
                  value={formData.companyPhone}
                  onChange={(e) => setFormData({ ...formData, companyPhone: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>傳真</Label>
                <Input
                  placeholder="輸入框"
                  value={formData.companyFax}
                  onChange={(e) => setFormData({ ...formData, companyFax: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>公司信箱</Label>
                <Input
                  placeholder="輸入框"
                  type="email"
                  value={formData.companyEmail}
                  onChange={(e) => setFormData({ ...formData, companyEmail: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-3">
              {formData.invoiceInfoList.map((info, index) => (
                <div key={info.id} className="flex gap-4 items-end">
                  <div className="w-[200px] space-y-2">
                    <Label>指定發票統編</Label>
                    <Input
                      placeholder="輸入框"
                      value={info.taxId}
                      onChange={(e) => updateInvoiceInfo(index, 'taxId', e.target.value)}
                    />
                  </div>
                  <div className="w-[240px] space-y-2">
                    <Label>指定發票抬頭</Label>
                    <Input
                      placeholder="輸入框"
                      value={info.invoiceName}
                      onChange={(e) => updateInvoiceInfo(index, 'invoiceName', e.target.value)}
                    />
                  </div>
                  <div className="flex-1 flex gap-2 items-end">
                    <div className="flex-1 space-y-2">
                      <Label>發票地址</Label>
                      <Input
                        placeholder="輸入框"
                        value={info.invoiceAddress}
                        onChange={(e) => updateInvoiceInfo(index, 'invoiceAddress', e.target.value)}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={addInvoiceInfo}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                    {formData.invoiceInfoList.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeInvoiceInfo(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>通訊地址</Label>
                <Button type="button" variant="outline" size="sm" onClick={addMailingAddress}>
                  <Plus className="h-4 w-4 mr-1" />
                  新增地址
                </Button>
              </div>
              {formData.mailingAddressList.map((address, index) => (
                <div key={index} className="flex gap-2 items-end">
                  <div className="flex-1 space-y-2">
                    {index === 0 && <Label className="text-xs text-muted-foreground">地址 {index + 1}</Label>}
                    {index > 0 && <Label className="text-xs text-muted-foreground">地址 {index + 1}</Label>}
                    <Input
                      placeholder="輸入地址"
                      value={address}
                      onChange={(e) => updateMailingAddress(index, e.target.value)}
                    />
                  </div>
                  {formData.mailingAddressList.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeMailingAddress(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <Label>備註</Label>
              <Textarea
                placeholder="輸入框"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>

            {/* 聯絡人區塊 */}
            <div ref={contactRef} className="border-t pt-6 mt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">聯絡人</h3>
                <div className="flex gap-2">
                  <Button type="button" onClick={openAddContactDialog}>
                    <Plus className="mr-2 h-4 w-4" />
                    新增
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={confirmDeleteSelected}
                    disabled={selectedContacts.size === 0}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    刪除
                  </Button>
                </div>
              </div>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          checked={formData.contactList.length > 0 && selectedContacts.size === formData.contactList.length}
                          onCheckedChange={toggleSelectAll}
                        />
                      </TableHead>
                      <TableHead className="w-24">操作</TableHead>
                      <TableHead>聯絡人類別</TableHead>
                      <TableHead>連絡人名稱</TableHead>
                      <TableHead>性別</TableHead>
                      <TableHead>部門</TableHead>
                      <TableHead>職稱</TableHead>
                      <TableHead>電話</TableHead>
                      <TableHead>分機</TableHead>
                      <TableHead>傳真</TableHead>
                      <TableHead>行動電話</TableHead>
                      <TableHead>備用電話</TableHead>
                      <TableHead>E-mail</TableHead>
                      <TableHead>備註</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {formData.contactList.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={14} className="text-center text-muted-foreground py-8">
                          暫無聯絡人，請點選「新增」按鈕建立
                        </TableCell>
                      </TableRow>
                    ) : (
                      formData.contactList.map((contact, index) => (
                        <TableRow key={contact.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedContacts.has(contact.id)}
                              onCheckedChange={() => toggleSelectContact(contact.id)}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => openViewContactDialog(index)}
                                title="檢視"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditContactDialog(index)}
                                title="編輯"
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                          <TableCell>{contact.contactType}</TableCell>
                          <TableCell>{contact.contactName}</TableCell>
                          <TableCell>{contact.gender}</TableCell>
                          <TableCell>{contact.department}</TableCell>
                          <TableCell>{contact.jobTitle}</TableCell>
                          <TableCell>{contact.phone}</TableCell>
                          <TableCell>{contact.extension}</TableCell>
                          <TableCell>{contact.fax}</TableCell>
                          <TableCell>{contact.mobile}</TableCell>
                          <TableCell>{contact.alternatePhone}</TableCell>
                          <TableCell>{contact.email}</TableCell>
                          <TableCell className="max-w-[200px] truncate">{contact.notes}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>

            <div className="flex justify-center gap-2 pt-4">
              <Button variant="outline" onClick={() => navigate("/customers")}>
                取消
              </Button>
              <Button onClick={handleSubmit}>
                確認
              </Button>
            </div>
          </div>
        </Card>
      </div>


      {/* 聯絡人 Dialog */}
      <Dialog open={isContactDialogOpen} onOpenChange={setIsContactDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isViewMode ? "檢視聯絡人" : editingContactIndex !== null ? "編輯聯絡人" : "新增聯絡人"}
            </DialogTitle>
            <DialogDescription>
              {isViewMode ? "查看此聯絡人的詳細資訊。" : "請填寫聯絡人的姓名、職稱與聯繫方式。"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>聯絡人類別</Label>
                <Input
                  placeholder="輸入框"
                  value={currentContact.contactType}
                  onChange={(e) => setCurrentContact({ ...currentContact, contactType: e.target.value })}
                  disabled={isViewMode}
                />
              </div>
              <div className="space-y-2">
                <Label>連絡人名稱</Label>
                <Input
                  placeholder="輸入框"
                  value={currentContact.contactName}
                  onChange={(e) => setCurrentContact({ ...currentContact, contactName: e.target.value })}
                  disabled={isViewMode}
                />
              </div>
              <div className="space-y-2">
                <Label>性別</Label>
                <Select
                  value={currentContact.gender}
                  onValueChange={(value) => setCurrentContact({ ...currentContact, gender: value })}
                  disabled={isViewMode}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="選擇性別" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>部門</Label>
                <Input
                  placeholder="輸入框"
                  value={currentContact.department}
                  onChange={(e) => setCurrentContact({ ...currentContact, department: e.target.value })}
                  disabled={isViewMode}
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>職稱</Label>
                <Input
                  placeholder="輸入框"
                  value={currentContact.jobTitle}
                  onChange={(e) => setCurrentContact({ ...currentContact, jobTitle: e.target.value })}
                  disabled={isViewMode}
                />
              </div>
              <div className="space-y-2">
                <Label>電話</Label>
                <Input
                  placeholder="輸入框"
                  value={currentContact.phone}
                  onChange={(e) => setCurrentContact({ ...currentContact, phone: e.target.value })}
                  disabled={isViewMode}
                />
              </div>
              <div className="space-y-2">
                <Label>分機</Label>
                <Input
                  placeholder="輸入框"
                  value={currentContact.extension}
                  onChange={(e) => setCurrentContact({ ...currentContact, extension: e.target.value })}
                  disabled={isViewMode}
                />
              </div>
              <div className="space-y-2">
                <Label>傳真</Label>
                <Input
                  placeholder="輸入框"
                  value={currentContact.fax}
                  onChange={(e) => setCurrentContact({ ...currentContact, fax: e.target.value })}
                  disabled={isViewMode}
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>行動電話</Label>
                <Input
                  placeholder="輸入框"
                  value={currentContact.mobile}
                  onChange={(e) => setCurrentContact({ ...currentContact, mobile: e.target.value })}
                  disabled={isViewMode}
                />
              </div>
              <div className="space-y-2">
                <Label>備用電話</Label>
                <Input
                  placeholder="輸入框"
                  value={currentContact.alternatePhone}
                  onChange={(e) => setCurrentContact({ ...currentContact, alternatePhone: e.target.value })}
                  disabled={isViewMode}
                />
              </div>
              <div className="space-y-2 col-span-2">
                <Label>E-mail</Label>
                <Input
                  placeholder="輸入框"
                  type="email"
                  value={currentContact.email}
                  onChange={(e) => setCurrentContact({ ...currentContact, email: e.target.value })}
                  disabled={isViewMode}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>備註</Label>
              <Textarea
                placeholder="輸入框"
                value={currentContact.notes}
                onChange={(e) => setCurrentContact({ ...currentContact, notes: e.target.value })}
                disabled={isViewMode}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsContactDialogOpen(false)}>
              {isViewMode ? "關閉" : "取消"}
            </Button>
            {!isViewMode && (
              <Button onClick={saveContact}>
                確認
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 刪除確認 Dialog */}
      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認刪除</AlertDialogTitle>
            <AlertDialogDescription>
              確定要刪除選取的 {selectedContacts.size} 筆聯絡人嗎？此操作無法復原。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={deleteSelectedContacts}>
              確認刪除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
