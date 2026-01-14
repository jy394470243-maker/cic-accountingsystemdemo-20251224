import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Download, Eye, Pencil, Plus, ToggleLeft, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { generateId } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { vendorService, Vendor } from "@/services/vendorService";
import { Contact, InvoiceInfo } from "@/types/common";

export default function Vendors() {
  const navigate = useNavigate();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchField, setSearchField] = useState<string>("name");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [selectedVendors, setSelectedVendors] = useState<Set<string>>(new Set());
  const [viewingVendor, setViewingVendor] = useState<Vendor | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [deletingVendorId, setDeletingVendorId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isBatchDeleteDialogOpen, setIsBatchDeleteDialogOpen] = useState(false);
  const [isAdjustDialogOpen, setIsAdjustDialogOpen] = useState(false);
  const [adjustStatus, setAdjustStatus] = useState<"已啟用" | "未啟用">("已啟用");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [formData, setFormData] = useState({
    companyCode: "",
    companyName: "",
    companyNationality: "", // 公司簡稱（現有命名沿用）
    companyEnglishName: "",
    companyWebsite: "",
    companyCurrency: "TWD",
    invoiceInfoList: [{ id: generateId(), taxId: "", invoiceName: "", invoiceAddress: "" }] as InvoiceInfo[],
    contactList: [] as Contact[],
    mailingFeeDeducted: false,
    mailingAddressList: [""] as string[],
    // 付款條件
    closingDay: undefined as number | undefined,
    collectionMonths: undefined as number | undefined,
    paymentDay: undefined as number | undefined,
    notes: "",
    status: "已啟用" as "已啟用" | "未啟用",
    companyCategory: "供應商",
  });

  // 聯絡人管理（對齊 /add-vendor）
  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
  const [isContactViewMode, setIsContactViewMode] = useState(false);
  const [contactDeleteAlertOpen, setContactDeleteAlertOpen] = useState(false);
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

  useEffect(() => {
    loadVendors();
  }, []);

  const loadVendors = async () => {
    setLoading(true);
    const response = await vendorService.getVendors();
    if (response.success && response.data) {
      setVendors(response.data);
    } else {
      toast.error(response.error || "載入廠商資料失敗");
    }
    setLoading(false);
  };

  const handleSubmit = async () => {
    if (!formData.companyName.trim()) {
      toast.error("請輸入公司名稱");
      return;
    }

    const payload = {
      ...formData,
      companyCategory: "供應商" as const,
    };

    const response = editingVendor
      ? await vendorService.updateVendor(editingVendor.id, payload)
      : await vendorService.createVendor(payload);

    if (response.success) {
      toast.success(editingVendor ? "更新成功" : "新增成功");
      setIsDialogOpen(false);
      resetForm();
      loadVendors();
    } else {
      toast.error(response.error || "操作失敗");
    }
  };

  const handleDelete = (id: string) => {
    setDeletingVendorId(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingVendorId) return;

    const response = await vendorService.deleteVendor(deletingVendorId);
    if (response.success) {
      toast.success("刪除成功");
      loadVendors();
    } else {
      toast.error(response.error || "刪除失敗");
    }
    setIsDeleteDialogOpen(false);
    setDeletingVendorId(null);
  };

  const handleBatchDelete = () => {
    if (selectedVendors.size === 0) {
      toast.error("請選擇要刪除的廠商");
      return;
    }
    setIsBatchDeleteDialogOpen(true);
  };

  const confirmBatchDelete = async () => {
    let successCount = 0;
    for (const id of Array.from(selectedVendors)) {
      const response = await vendorService.deleteVendor(id);
      if (response.success) {
        successCount++;
      }
    }

    if (successCount > 0) {
      toast.success(`已刪除 ${successCount} 筆廠商`);
      setSelectedVendors(new Set());
      loadVendors();
    }
    setIsBatchDeleteDialogOpen(false);
  };

  const handleView = (vendor: Vendor) => {
    setViewingVendor(vendor);
    setIsViewDialogOpen(true);
  };

  const handleEdit = (vendor: Vendor) => {
    setEditingVendor(vendor);
    setSelectedContacts(new Set());
    setFormData({
      companyCode: vendor.companyCode || "",
      companyName: vendor.companyName,
      companyNationality: vendor.companyNationality || "",
      companyEnglishName: vendor.companyEnglishName || "",
      companyWebsite: vendor.companyWebsite || "",
      companyCurrency: vendor.companyCurrency || "TWD",
      invoiceInfoList:
        vendor.invoiceInfoList && vendor.invoiceInfoList.length > 0
          ? vendor.invoiceInfoList
          : [{ id: generateId(), taxId: "", invoiceName: "", invoiceAddress: "" }],
      contactList: vendor.contactList || [],
      mailingFeeDeducted: vendor.mailingFeeDeducted ?? false,
      mailingAddressList:
        vendor.mailingAddressList && vendor.mailingAddressList.length > 0 ? vendor.mailingAddressList : [""],
      closingDay: vendor.closingDay,
      collectionMonths: vendor.collectionMonths,
      paymentDay: vendor.paymentDay,
      notes: vendor.notes || "",
      status: vendor.status,
      companyCategory: "供應商",
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setEditingVendor(null);
    setSelectedContacts(new Set());
    setFormData({
      companyCode: "",
      companyName: "",
      companyNationality: "",
      companyEnglishName: "",
      companyWebsite: "",
      companyCurrency: "TWD",
      invoiceInfoList: [{ id: generateId(), taxId: "", invoiceName: "", invoiceAddress: "" }],
      contactList: [],
      mailingFeeDeducted: false,
      mailingAddressList: [""],
      closingDay: undefined,
      collectionMonths: undefined,
      paymentDay: undefined,
      notes: "",
      status: "已啟用" as "已啟用" | "未啟用",
      companyCategory: "供應商",
    });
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
    setIsContactViewMode(false);
    setIsContactDialogOpen(true);
  };

  const openViewContactDialog = (index: number) => {
    setCurrentContact({ ...formData.contactList[index] });
    setEditingContactIndex(index);
    setIsContactViewMode(true);
    setIsContactDialogOpen(true);
  };

  const openEditContactDialog = (index: number) => {
    setCurrentContact({ ...formData.contactList[index] });
    setEditingContactIndex(index);
    setIsContactViewMode(false);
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

  const toggleSelectContact = (id: string) => {
    const newSelected = new Set(selectedContacts);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedContacts(newSelected);
  };

  const toggleSelectAllContacts = () => {
    if (selectedContacts.size === formData.contactList.length) {
      setSelectedContacts(new Set());
    } else {
      setSelectedContacts(new Set(formData.contactList.map((c) => c.id)));
    }
  };

  const confirmDeleteSelectedContacts = () => {
    if (selectedContacts.size === 0) {
      toast.error("請選擇要刪除的聯絡人");
      return;
    }
    setContactDeleteAlertOpen(true);
  };

  const deleteSelectedContacts = () => {
    setFormData({
      ...formData,
      contactList: formData.contactList.filter((c) => !selectedContacts.has(c.id)),
    });
    setSelectedContacts(new Set());
    setContactDeleteAlertOpen(false);
  };

  const toggleVendorSelection = (id: string) => {
    const newSelection = new Set(selectedVendors);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedVendors(newSelection);
  };

  const filteredVendors = vendors.filter((vendor) => {
    const searchLower = searchTerm.toLowerCase();
    let matchesSearch = true;
    if (searchTerm) {
      if (searchField === "name") {
        matchesSearch = vendor.companyName.toLowerCase().includes(searchLower);
      } else if (searchField === "code") {
        matchesSearch = (vendor.companyCode || "").toLowerCase().includes(searchLower);
      }
    }
    const matchesStatus = statusFilter === "all" || vendor.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const [perPage, setPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);

  // 計算分頁
  const itemsPerPage = parseInt(perPage, 10);
  const totalPages = Math.ceil(filteredVendors.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedVendors = filteredVendors.slice(startIndex, endIndex);

  // 當每頁筆數改變時，重置到第一頁
  useEffect(() => {
    setCurrentPage(1);
  }, [perPage]);

  // 當過濾結果改變導致當前頁超出總頁數時，自動調整
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  // 分頁控制函數
  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePageClick = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <>
      <div className="p-6 pt-4 w-full min-w-0">
        <div className="space-y-4 w-full min-w-0">
          {/* 頁面標題與按鈕 */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="shrink-0">
              <h1 className="text-2xl font-semibold text-foreground">廠商資料</h1>
              <p className="text-muted-foreground mt-1">管理和維護廠商資訊</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button onClick={() => navigate("/add-vendor")}>
                <Plus className="mr-2 h-4 w-4" />
                新增
              </Button>
              <Button
                variant="destructive"
                onClick={handleBatchDelete}
                disabled={selectedVendors.size === 0}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                刪除
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  if (selectedVendors.size === 0) {
                    toast.error("請選擇要調整的廠商");
                    return;
                  }
                  setIsAdjustDialogOpen(true);
                }}
                disabled={selectedVendors.size === 0}
              >
                <ToggleLeft className="mr-2 h-4 w-4" />
                調整
              </Button>
              <Button variant="secondary">
                <Download className="mr-2 h-4 w-4" />
                匯出
              </Button>
            </div>
          </div>

          {/* 篩選區塊 */}
          <div className="w-full bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Select value={searchField} onValueChange={setSearchField}>
                <SelectTrigger className="w-[140px] border-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">公司名稱</SelectItem>
                  <SelectItem value="code">公司代號</SelectItem>
                </SelectContent>
              </Select>
              <Input
                placeholder="輸入搜尋內容"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64 border-2"
              />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px] border-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部狀態</SelectItem>
                  <SelectItem value="已啟用">已啟用</SelectItem>
                  <SelectItem value="未啟用">未啟用</SelectItem>
                </SelectContent>
              </Select>
              <Select value={perPage} onValueChange={setPerPage}>
                <SelectTrigger className="w-[120px] border-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">每頁 10 筆</SelectItem>
                  <SelectItem value="20">每頁 20 筆</SelectItem>
                  <SelectItem value="50">每頁 50 筆</SelectItem>
                  <SelectItem value="100">每頁 100 筆</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* 資料列表 */}
          <Card className="w-full">
            <CardContent className="p-6">
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">載入中...</div>
              ) : filteredVendors.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">暫無資料</div>
              ) : (
                <div className="border rounded-lg overflow-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-4 py-3 w-[50px]">
                          <Checkbox
                            checked={paginatedVendors.length > 0 && paginatedVendors.every(v => selectedVendors.has(v.id))}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedVendors(new Set(paginatedVendors.map(v => v.id)));
                              } else {
                                setSelectedVendors(new Set());
                              }
                            }}
                          />
                        </th>
                        <th className="px-4 py-3 w-[120px] text-left text-sm font-medium">操作</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">公司代號</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">公司名稱</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">公司簡稱</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedVendors.map((vendor) => (
                        <tr key={vendor.id} className="border-t hover:bg-muted/50">
                          <td className="px-4 py-3">
                            <Checkbox
                              checked={selectedVendors.has(vendor.id)}
                              onCheckedChange={() => toggleVendorSelection(vendor.id)}
                            />
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleView(vendor)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleEdit(vendor)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={() => handleDelete(vendor.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm">{vendor.companyCode || "-"}</td>
                          <td className="px-4 py-3 text-sm">{vendor.companyName}</td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{vendor.companyNationality || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {/* 分頁控制 */}
              {!loading && filteredVendors.length > 0 && (
                <div className="px-6 pb-6 border-t mt-4">
                  <div className="flex flex-col items-center gap-3 pt-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>
                        顯示第 {startIndex + 1} - {Math.min(endIndex, filteredVendors.length)} 筆，共 {filteredVendors.length} 筆
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handlePreviousPage}
                        disabled={currentPage === 1}
                      >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        上一頁
                      </Button>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                          .filter((page) => page !== 1)
                          .map((page) => (
                            <Button
                              key={page}
                              variant={currentPage === page ? "default" : "outline"}
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() => handlePageClick(page)}
                            >
                              {page}
                            </Button>
                          ))}
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <span>第</span>
                        <span className="font-medium">{currentPage}</span>
                        <span>頁，共</span>
                        <span className="font-medium">{totalPages}</span>
                        <span>頁</span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleNextPage}
                        disabled={currentPage === totalPages}
                      >
                        下一頁
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 檢視對話框 - 對齊 /add-vendor */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>檢視廠商</DialogTitle>
            <DialogDescription>
              查看廠商的詳細資訊、發票設定及聯絡人列表。
            </DialogDescription>
          </DialogHeader>

          {viewingVendor && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>廠商代號</Label>
                  <div className="text-sm p-2 bg-muted rounded">{viewingVendor.companyCode || "-"}</div>
                </div>
                <div className="space-y-2">
                  <Label>公司名稱</Label>
                  <div className="text-sm p-2 bg-muted rounded">{viewingVendor.companyName}</div>
                </div>
                <div className="space-y-2">
                  <Label>公司簡稱</Label>
                  <div className="text-sm p-2 bg-muted rounded">{viewingVendor.companyNationality || "-"}</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>公司英文名</Label>
                  <div className="text-sm p-2 bg-muted rounded">{viewingVendor.companyEnglishName || "-"}</div>
                </div>
                <div className="space-y-2">
                  <Label>公司網站</Label>
                  <div className="text-sm p-2 bg-muted rounded">{viewingVendor.companyWebsite || "-"}</div>
                </div>
                <div className="space-y-2">
                  <Label>公司常用幣別</Label>
                  <div className="text-sm p-2 bg-muted rounded">{viewingVendor.companyCurrency || "TWD"}</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>郵寄費</Label>
                  <div className="text-sm p-2 bg-muted rounded">{viewingVendor.mailingFeeDeducted ? "內扣" : "-"}</div>
                </div>
                <div className="space-y-2">
                  <Label>狀態</Label>
                  <div className={`text-sm p-2 rounded ${viewingVendor.status === "已啟用" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                    {viewingVendor.status}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>結帳日</Label>
                  <div className="text-sm p-2 bg-muted rounded">{viewingVendor.closingDay ? `${viewingVendor.closingDay} 日` : "-"}</div>
                </div>
                <div className="space-y-2">
                  <Label>收款月數</Label>
                  <div className="text-sm p-2 bg-muted rounded">{viewingVendor.collectionMonths ? `${viewingVendor.collectionMonths} 個月` : "-"}</div>
                </div>
                <div className="space-y-2">
                  <Label>入款日</Label>
                  <div className="text-sm p-2 bg-muted rounded">{viewingVendor.paymentDay ? `${viewingVendor.paymentDay} 日` : "-"}</div>
                </div>
              </div>

              <div className="space-y-3">
                <Label>指定發票抬頭</Label>
                {viewingVendor.invoiceInfoList.map((info) => (
                  <div key={info.id} className="grid grid-cols-3 gap-4 p-3 bg-muted rounded">
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">指定發票統編</Label>
                      <div className="text-sm">{info.taxId || "-"}</div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">指定發票抬頭</Label>
                      <div className="text-sm">{info.invoiceName || "-"}</div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">發票地址</Label>
                      <div className="text-sm">{info.invoiceAddress || "-"}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <Label>通訊地址</Label>
                {viewingVendor.mailingAddressList && viewingVendor.mailingAddressList.length > 0 ? (
                  viewingVendor.mailingAddressList.map((addr, idx) => (
                    <div key={idx} className="text-sm p-2 bg-muted rounded">{addr || "-"}</div>
                  ))
                ) : (
                  <div className="text-sm p-2 bg-muted rounded">-</div>
                )}
              </div>

              <div className="space-y-2">
                <Label>備註</Label>
                <div className="text-sm p-2 bg-muted rounded min-h-[60px] whitespace-pre-wrap">{viewingVendor.notes || "-"}</div>
              </div>

              {/* 聯絡人表格 */}
              <div className="border-t pt-4 mt-4">
                <Label className="text-lg font-semibold">聯絡人</Label>
                <div className="border rounded-lg mt-2 overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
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
                      {(!viewingVendor.contactList || viewingVendor.contactList.length === 0) ? (
                        <TableRow>
                          <TableCell colSpan={12} className="text-center text-muted-foreground py-4">暫無聯絡人</TableCell>
                        </TableRow>
                      ) : (
                        viewingVendor.contactList.map((c) => (
                          <TableRow key={c.id}>
                            <TableCell>{c.contactType || "-"}</TableCell>
                            <TableCell>{c.contactName || "-"}</TableCell>
                            <TableCell>{c.gender || "-"}</TableCell>
                            <TableCell>{c.department || "-"}</TableCell>
                            <TableCell>{c.jobTitle || "-"}</TableCell>
                            <TableCell>{c.phone || "-"}</TableCell>
                            <TableCell>{c.extension || "-"}</TableCell>
                            <TableCell>{c.fax || "-"}</TableCell>
                            <TableCell>{c.mobile || "-"}</TableCell>
                            <TableCell>{c.alternatePhone || "-"}</TableCell>
                            <TableCell>{c.email || "-"}</TableCell>
                            <TableCell className="max-w-[150px] truncate">{c.notes || "-"}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>關閉</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 編輯對話框 - 對齊 /add-vendor */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingVendor ? "編輯廠商" : "新增廠商"}</DialogTitle>
            <DialogDescription>
              {editingVendor ? "更新現有廠商的資訊。" : "填寫新廠商的基本資料、發票資訊與聯絡人。"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>廠商代號</Label>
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
                  <SelectTrigger><SelectValue placeholder="選擇幣別" /></SelectTrigger>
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
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>郵寄費</Label>
                <div className="flex items-center space-x-2 h-10">
                  <Checkbox
                    id="mailingFee"
                    checked={formData.mailingFeeDeducted}
                    onCheckedChange={(checked) => setFormData({ ...formData, mailingFeeDeducted: checked as boolean })}
                  />
                  <label htmlFor="mailingFee" className="text-sm font-medium leading-none">內扣</label>
                </div>
              </div>
              <div className="space-y-2">
                <Label>狀態</Label>
                <Select value={formData.status} onValueChange={(value: "已啟用" | "未啟用") => setFormData({ ...formData, status: value })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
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
                  type="number"
                  min={1}
                  max={31}
                  placeholder="1-31"
                  value={formData.closingDay ?? ""}
                  onChange={(e) => setFormData({ ...formData, closingDay: e.target.value === "" ? undefined : Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>收款月數</Label>
                <Input
                  type="number"
                  min={0}
                  placeholder="輸入收款月數"
                  value={formData.collectionMonths ?? ""}
                  onChange={(e) => setFormData({ ...formData, collectionMonths: e.target.value === "" ? undefined : Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>入款日</Label>
                <Input
                  type="number"
                  min={1}
                  max={31}
                  placeholder="1-31"
                  value={formData.paymentDay ?? ""}
                  onChange={(e) => setFormData({ ...formData, paymentDay: e.target.value === "" ? undefined : Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="space-y-3">
              {formData.invoiceInfoList.map((info, index) => (
                <div key={info.id} className="flex gap-4 items-end">
                  <div className="w-[200px] space-y-2">
                    <Label>指定發票統編</Label>
                    <Input placeholder="輸入框" value={info.taxId} onChange={(e) => updateInvoiceInfo(index, 'taxId', e.target.value)} />
                  </div>
                  <div className="w-[240px] space-y-2">
                    <Label>指定發票抬頭</Label>
                    <Input placeholder="輸入框" value={info.invoiceName} onChange={(e) => updateInvoiceInfo(index, 'invoiceName', e.target.value)} />
                  </div>
                  <div className="flex-1 flex gap-2 items-end">
                    <div className="flex-1 space-y-2">
                      <Label>發票地址</Label>
                      <Input placeholder="輸入框" value={info.invoiceAddress} onChange={(e) => updateInvoiceInfo(index, 'invoiceAddress', e.target.value)} />
                    </div>
                    <Button type="button" variant="ghost" size="icon" onClick={addInvoiceInfo}><Plus className="h-4 w-4" /></Button>
                    {formData.invoiceInfoList.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" onClick={() => removeInvoiceInfo(index)}><Trash2 className="h-4 w-4" /></Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>通訊地址</Label>
                <Button type="button" variant="outline" size="sm" onClick={addMailingAddress}><Plus className="h-4 w-4 mr-1" />新增地址</Button>
              </div>
              {formData.mailingAddressList.map((address, index) => (
                <div key={index} className="flex gap-2 items-end">
                  <div className="flex-1 space-y-2">
                    <Label className="text-xs text-muted-foreground">地址 {index + 1}</Label>
                    <Input placeholder="輸入地址" value={address} onChange={(e) => updateMailingAddress(index, e.target.value)} />
                  </div>
                  {formData.mailingAddressList.length > 1 && (
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeMailingAddress(index)}><Trash2 className="h-4 w-4" /></Button>
                  )}
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <Label>備註</Label>
              <Textarea placeholder="輸入框" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
            </div>

            {/* 聯絡人區塊 */}
            <div className="border-t pt-4 mt-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">聯絡人</h3>
                <div className="flex gap-2">
                  <Button type="button" onClick={openAddContactDialog}><Plus className="mr-2 h-4 w-4" />新增</Button>
                  <Button type="button" variant="destructive" onClick={confirmDeleteSelectedContacts} disabled={selectedContacts.size === 0}><Trash2 className="mr-2 h-4 w-4" />刪除</Button>
                </div>
              </div>
              <div className="border rounded-lg overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox checked={formData.contactList.length > 0 && selectedContacts.size === formData.contactList.length} onCheckedChange={toggleSelectAllContacts} />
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
                        <TableCell colSpan={14} className="text-center text-muted-foreground py-8">暫無聯絡人，請點選「新增」按鈕建立</TableCell>
                      </TableRow>
                    ) : (
                      formData.contactList.map((contact, index) => (
                        <TableRow key={contact.id}>
                          <TableCell><Checkbox checked={selectedContacts.has(contact.id)} onCheckedChange={() => toggleSelectContact(contact.id)} /></TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button type="button" variant="ghost" size="icon" onClick={() => openViewContactDialog(index)} title="檢視"><Eye className="h-4 w-4" /></Button>
                              <Button type="button" variant="ghost" size="icon" onClick={() => openEditContactDialog(index)} title="編輯"><Pencil className="h-4 w-4" /></Button>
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
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>取消</Button>
            <Button onClick={handleSubmit}>確認</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 聯絡人 Dialog */}
      <Dialog open={isContactDialogOpen} onOpenChange={setIsContactDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isContactViewMode ? "檢視聯絡人" : editingContactIndex !== null ? "編輯聯絡人" : "新增聯絡人"}</DialogTitle>
            <DialogDescription>
              {isContactViewMode ? "查看聯絡人的詳細資訊。" : "請填寫聯絡人的基本資料與聯繫方式。"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>聯絡人類別</Label>
                <Input placeholder="輸入框" value={currentContact.contactType} onChange={(e) => setCurrentContact({ ...currentContact, contactType: e.target.value })} disabled={isContactViewMode} />
              </div>
              <div className="space-y-2">
                <Label>連絡人名稱</Label>
                <Input placeholder="輸入框" value={currentContact.contactName} onChange={(e) => setCurrentContact({ ...currentContact, contactName: e.target.value })} disabled={isContactViewMode} />
              </div>
              <div className="space-y-2">
                <Label>性別</Label>
                <Select value={currentContact.gender} onValueChange={(value) => setCurrentContact({ ...currentContact, gender: value })} disabled={isContactViewMode}>
                  <SelectTrigger><SelectValue placeholder="選擇性別" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>部門</Label>
                <Input placeholder="輸入框" value={currentContact.department} onChange={(e) => setCurrentContact({ ...currentContact, department: e.target.value })} disabled={isContactViewMode} />
              </div>
            </div>
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>職稱</Label>
                <Input placeholder="輸入框" value={currentContact.jobTitle} onChange={(e) => setCurrentContact({ ...currentContact, jobTitle: e.target.value })} disabled={isContactViewMode} />
              </div>
              <div className="space-y-2">
                <Label>電話</Label>
                <Input placeholder="輸入框" value={currentContact.phone} onChange={(e) => setCurrentContact({ ...currentContact, phone: e.target.value })} disabled={isContactViewMode} />
              </div>
              <div className="space-y-2">
                <Label>分機</Label>
                <Input placeholder="輸入框" value={currentContact.extension} onChange={(e) => setCurrentContact({ ...currentContact, extension: e.target.value })} disabled={isContactViewMode} />
              </div>
              <div className="space-y-2">
                <Label>傳真</Label>
                <Input placeholder="輸入框" value={currentContact.fax} onChange={(e) => setCurrentContact({ ...currentContact, fax: e.target.value })} disabled={isContactViewMode} />
              </div>
            </div>
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>行動電話</Label>
                <Input placeholder="輸入框" value={currentContact.mobile} onChange={(e) => setCurrentContact({ ...currentContact, mobile: e.target.value })} disabled={isContactViewMode} />
              </div>
              <div className="space-y-2">
                <Label>備用電話</Label>
                <Input placeholder="輸入框" value={currentContact.alternatePhone} onChange={(e) => setCurrentContact({ ...currentContact, alternatePhone: e.target.value })} disabled={isContactViewMode} />
              </div>
              <div className="space-y-2 col-span-2">
                <Label>E-mail</Label>
                <Input placeholder="輸入框" type="email" value={currentContact.email} onChange={(e) => setCurrentContact({ ...currentContact, email: e.target.value })} disabled={isContactViewMode} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>備註</Label>
              <Textarea placeholder="輸入框" value={currentContact.notes} onChange={(e) => setCurrentContact({ ...currentContact, notes: e.target.value })} disabled={isContactViewMode} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsContactDialogOpen(false)}>{isContactViewMode ? "關閉" : "取消"}</Button>
            {!isContactViewMode && <Button onClick={saveContact}>確認</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 聯絡人刪除確認 */}
      <AlertDialog open={contactDeleteAlertOpen} onOpenChange={setContactDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認刪除</AlertDialogTitle>
            <AlertDialogDescription>確定要刪除選取的 {selectedContacts.size} 筆聯絡人嗎？此操作無法復原。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={deleteSelectedContacts}>確認刪除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 刪除確認對話框 */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認刪除</AlertDialogTitle>
            <AlertDialogDescription>確定要刪除此廠商嗎？此操作無法復原。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>確認刪除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 批量刪除確認對話框 */}
      <AlertDialog open={isBatchDeleteDialogOpen} onOpenChange={setIsBatchDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認刪除</AlertDialogTitle>
            <AlertDialogDescription>確定要刪除選中的 {selectedVendors.size} 筆廠商嗎？此操作無法復原。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmBatchDelete}>確認刪除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 批次調整狀態對話框 */}
      <Dialog open={isAdjustDialogOpen} onOpenChange={setIsAdjustDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>批次調整狀態</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">將選中的 {selectedVendors.size} 個廠商狀態調整為：</p>
            <div className="space-y-2">
              <Label>選擇狀態</Label>
              <Select value={adjustStatus} onValueChange={(value: "已啟用" | "未啟用") => setAdjustStatus(value)}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="已啟用">已啟用</SelectItem>
                  <SelectItem value="未啟用">未啟用</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAdjustDialogOpen(false)}>取消</Button>
            <Button onClick={() => {
              const updatedVendors = vendors.map((v) => (selectedVendors.has(v.id) ? { ...v, status: adjustStatus } : v));
              setVendors(updatedVendors);
              toast.success(`已調整 ${selectedVendors.size} 筆廠商狀態為「${adjustStatus}」`);
              setSelectedVendors(new Set());
              setIsAdjustDialogOpen(false);
            }}>確認調整</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
