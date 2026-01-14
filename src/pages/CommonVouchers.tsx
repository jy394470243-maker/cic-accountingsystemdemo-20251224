import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Download, Trash2, Circle, CheckCircle2, Eye, Pencil, X, ArrowUpDown, ArrowUp, ArrowDown, ChevronsUpDown, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import * as XLSX from "xlsx";
import { voucherService, VoucherEntry as ServiceVoucherEntry, CommonVoucher as ServiceCommonVoucher } from "@/services/voucherService";
import { projectService, Project } from "@/services/projectService";
import { accountService, AccountSubject } from "@/services/accountService";
import { phraseService, Phrase } from "@/services/phraseService";

interface VoucherEntry {
  id: string | number;
  accountCode: string;
  accountName: string;
  description: string;
  debit: string | number;
  credit: string | number;
  projectId?: string;
  accountCodeOpen?: boolean; // 用於控制 Popover 狀態
  descriptionOpen?: boolean; // 用於控制片語選擇 Popover 狀態
}

interface CommonVoucher {
  id: string;
  code: string;
  name: string;
  remark?: string | null;
  entries?: VoucherEntry[];
  createdAt: string;
  autoTransfer: boolean;
  transferDay?: number | null;
}

export default function CommonVouchers() {
  const navigate = useNavigate();
  const [commonVouchers, setCommonVouchers] = useState<CommonVoucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchField, setSearchField] = useState<"code" | "name" | "remark">("code");
  const [searchValue, setSearchValue] = useState("");
  const [selectedVouchers, setSelectedVouchers] = useState<string[]>([]);
  const [filters, setFilters] = useState<Array<{ id: number; field: string; value: string }>>([]);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // 載入常用傳票列表
  useEffect(() => {
    loadCommonVouchers();
  }, []);

  const loadCommonVouchers = async () => {
    try {
      setLoading(true);
      const response = await voucherService.getCommonVouchers();
      if (response.success && response.data) {
        // 轉換資料格式以匹配前台介面
        const vouchers = response.data.map(v => ({
          ...v,
          entries: v.entries?.map(e => ({
            ...e,
            accountCode: e.accountCode || '',
            accountName: e.accountName || '',
            description: e.description || '',
            debit: typeof e.debit === 'number' ? e.debit.toString() : e.debit || '0',
            credit: typeof e.credit === 'number' ? e.credit.toString() : e.credit || '0',
            accountCodeOpen: false,
            descriptionOpen: false,
          })) || []
        }));
        setCommonVouchers(vouchers);
      }
    } catch (error) {
      toast({
        title: "載入失敗",
        description: "無法載入常用傳票列表",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Add voucher form states
  const [voucherCode, setVoucherCode] = useState("");
  const [voucherName, setVoucherName] = useState("");
  const [voucherRemark, setVoucherRemark] = useState("");
  const [entries, setEntries] = useState<VoucherEntry[]>([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("");
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [currentVoucher, setCurrentVoucher] = useState<CommonVoucher | null>(null);
  const [autoTransfer, setAutoTransfer] = useState(false);
  const [transferDay, setTransferDay] = useState<number>(1);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [accountSubjects, setAccountSubjects] = useState<AccountSubject[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [phrasesList, setPhrasesList] = useState<Phrase[]>([]);
  const [loadingPhrases, setLoadingPhrases] = useState(true);
  
  // 快速新增片語對話框狀態
  const [addPhraseDialogOpen, setAddPhraseDialogOpen] = useState(false);
  const [currentEntryId, setCurrentEntryId] = useState<string | number>("");
  const [newPhraseCode, setNewPhraseCode] = useState("");
  const [newPhraseContent, setNewPhraseContent] = useState("");
  const [newPhraseAccount, setNewPhraseAccount] = useState("general");

  // 載入專案列表
  useEffect(() => {
    loadProjects();
  }, []);

  // 載入會計科目列表
  useEffect(() => {
    loadAccountSubjects();
  }, []);

  // 載入片語列表
  useEffect(() => {
    loadPhrases();
  }, []);

  const loadProjects = async () => {
    try {
      setLoadingProjects(true);
      const response = await projectService.getProjects();
      if (response.success && response.data) {
        setProjects(response.data);
      }
    } catch (error) {
      toast({
        title: "載入專案失敗",
        description: "無法載入專案列表",
        variant: "destructive",
      });
    } finally {
      setLoadingProjects(false);
    }
  };

  const loadAccountSubjects = async () => {
    try {
      setLoadingAccounts(true);
      const response = await accountService.getAccountSubjects();
      if (response.success && response.data) {
        // 將樹狀結構轉換為平鋪列表（遞迴展開）
        const flattenAccounts = (accounts: AccountSubject[]): AccountSubject[] => {
          const result: AccountSubject[] = [];
          accounts.forEach(account => {
            if (account.id && account.fullcode && account.isActive !== false) {
              result.push(account);
            }
            // 如果有 children 屬性（樹狀結構）
            if ((account as any).children && (account as any).children.length > 0) {
              result.push(...flattenAccounts((account as any).children));
            }
          });
          return result;
        };
        const flatAccounts = flattenAccounts(response.data);
        setAccountSubjects(flatAccounts);
      }
    } catch (error) {
      toast({
        title: "載入會計科目失敗",
        description: "無法載入會計科目列表",
        variant: "destructive",
      });
    } finally {
      setLoadingAccounts(false);
    }
  };

  const loadPhrases = async () => {
    try {
      setLoadingPhrases(true);
      const response = await phraseService.getPhrases();
      if (response.success && response.data) {
        setPhrasesList(response.data);
      }
    } catch (error) {
      console.error("載入片語列表失敗:", error);
      toast({
        title: "載入失敗",
        description: "無法載入片語列表",
        variant: "destructive",
      });
    } finally {
      setLoadingPhrases(false);
    }
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const getSortIcon = (field: string) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-2 h-4 w-4" />;
    }
    return sortDirection === "asc" ? <ArrowUp className="ml-2 h-4 w-4" /> : <ArrowDown className="ml-2 h-4 w-4" />;
  };

  const filteredVouchers = commonVouchers.filter((voucher) => {
    if (!searchValue) return true;
    if (searchField === "code") {
      return voucher.code?.toLowerCase().includes(searchValue.toLowerCase()) || false;
    } else if (searchField === "name") {
      return voucher.name?.toLowerCase().includes(searchValue.toLowerCase()) || false;
    } else {
      return (voucher.remark || '').toLowerCase().includes(searchValue.toLowerCase());
    }
  }).sort((a, b) => {
    if (!sortField) return 0;
    
    let aValue: any = a[sortField as keyof CommonVoucher];
    let bValue: any = b[sortField as keyof CommonVoucher];
    
    // 處理分錄數（entries.length）
    if (sortField === "entriesCount") {
      aValue = a.entries?.length || 0;
      bValue = b.entries?.length || 0;
    }
    
    // 處理日期類型
    if (sortField === "createdAt") {
      aValue = new Date(aValue).getTime();
      bValue = new Date(bValue).getTime();
    }
    
    if (sortDirection === "asc") {
      return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
    } else {
      return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
    }
  });

  const handleSelectVoucher = (id: string) => {
    setSelectedVouchers((prev) =>
      prev.includes(id) ? prev.filter((vId) => vId !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedVouchers.length === filteredVouchers.length) {
      setSelectedVouchers([]);
    } else {
      setSelectedVouchers(filteredVouchers.map(v => v.id));
    }
  };

  const isAllSelected = selectedVouchers.length === filteredVouchers.length && filteredVouchers.length > 0;

  const handleExport = () => {
    if (selectedVouchers.length === 0) {
      toast({
        title: "請選擇要匯出的常用傳票",
        variant: "destructive",
      });
      return;
    }

    const exportData = commonVouchers
      .filter((v) => selectedVouchers.includes(v.id))
      .map((voucher) => ({
        名稱: voucher.name,
        備註: voucher.remark,
        分錄數: voucher.entries.length,
        建立日期: voucher.createdAt,
      }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "常用傳票");
    XLSX.writeFile(wb, `常用傳票_${new Date().toLocaleDateString()}.xlsx`);

    toast({
      title: "匯出成功",
      description: `已匯出 ${selectedVouchers.length} 筆常用傳票`,
    });
  };

  const handleAddEntry = () => {
    const newEntry: VoucherEntry = {
      id: entries.length + 1,
      accountCode: "",
      accountName: "",
      description: "",
      debit: "",
      credit: "",
      projectId: selectedProject,
      accountCodeOpen: false, // 確保始終是 boolean，避免 controlled/uncontrolled 警告
      descriptionOpen: false, // 確保始終是 boolean
    };
    setEntries([...entries, newEntry]);
  };

  const handleDeleteEntry = (id: string | number) => {
    setEntries(entries.filter((entry) => entry.id !== id));
  };

  const handleAccountCodeChange = (id: string | number, accountCode: string) => {
    // 使用 fullcode 查找科目
    const selectedAccount = accountSubjects.find(acc => acc.fullcode === accountCode);
    setEntries(
      entries.map((entry) =>
        entry.id === id 
          ? { 
              ...entry, 
              accountCode: accountCode, // 使用 fullcode
              accountName: selectedAccount?.name || "", 
              accountCodeOpen: false // 確保是 boolean
            } 
          : entry
      )
    );
  };

  const toggleAccountCodePopover = (id: string | number, isOpen: boolean) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id 
          ? { ...entry, accountCodeOpen: isOpen ?? false } // 確保始終是 boolean
          : { ...entry, accountCodeOpen: entry.accountCodeOpen ?? false } // 確保其他項目的狀態也是 boolean
      )
    );
  };

  const toggleDescriptionPopover = (id: string | number, isOpen: boolean) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id 
          ? { ...entry, descriptionOpen: isOpen ?? false } // 確保始終是 boolean
          : { ...entry, descriptionOpen: entry.descriptionOpen ?? false } // 確保其他項目的狀態也是 boolean
      )
    );
  };

  const handlePhraseSelect = (id: string | number, phrase: Phrase) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id 
          ? { ...entry, description: phrase.content, descriptionOpen: false } 
          : entry
      )
    );
  };

  // 根據科目篩選片語（包含通用片語 + 科目專屬片語）
  const getFilteredPhrases = (accountCode: string) => {
    if (!accountCode) {
      return phrasesList; // 未選擇科目時顯示全部片語
    }
    // 顯示通用片語 + 該科目專屬片語
    return phrasesList.filter(phrase => 
      phrase.accountCode === "general" || phrase.accountCode === accountCode
    );
  };

  // 生成新的片語代號（與 Phrases 頁面邏輯一致）
  const generatePhraseCode = () => {
    if (!phrasesList || phrasesList.length === 0) return "PHR001";

    const maxCode = phrasesList.reduce((max, phrase) => {
      // 增加防錯檢查，避免 code 為 undefined 或 null
      if (!phrase || !phrase.code || typeof phrase.code !== 'string') {
        return max;
      }

      const match = phrase.code.match(/\d+/);
      const num = match ? parseInt(match[0], 10) : 0;
      return num > max ? num : max;
    }, 0);
    return `PHR${String(maxCode + 1).padStart(3, '0')}`;
  };

  // 快速新增片語
  const handleQuickAddPhrase = async () => {
    if (!newPhraseContent.trim()) {
      toast({
        title: "請輸入片語內容",
        description: "請輸入片語內容",
        variant: "destructive",
      });
      return;
    }

    // 檢查片語代號唯一性
    if (newPhraseCode && phrasesList.some(p => p.code === newPhraseCode)) {
      toast({
        title: "片語代號重複",
        description: "此片語代號已存在，請重新生成",
        variant: "destructive",
      });
      setNewPhraseCode(generatePhraseCode());
      return;
    }

    try {
      const accountCode = newPhraseAccount || "general";
      const selectedAccount = accountCode !== "general" 
        ? accountSubjects.find(a => a.fullcode === accountCode || a.code === accountCode)
        : null;
      const phraseData: Omit<Phrase, 'id'> = {
        code: newPhraseCode || "", // 使用自動生成的代號
        content: newPhraseContent,
        accountCode: accountCode,
        accountName: accountCode === "general" ? "通用片語" : (selectedAccount?.name || ""),
      };

      const response = await phraseService.createPhrase(phraseData);
      if (response.success && response.data) {
        const newPhrase = response.data;
        setPhrasesList([...phrasesList, newPhrase]);

        // 如果有当前分录ID，自动填入片语
        if (currentEntryId) {
          handlePhraseSelect(currentEntryId, newPhrase);
        }

        toast({
          title: "新增成功",
          description: `片語「${newPhraseContent}」已新增`,
        });

        // 重置表單
        setNewPhraseCode("");
        setNewPhraseContent("");
        setNewPhraseAccount("general"); // 重置為通用片語
        setCurrentEntryId("");
        setAddPhraseDialogOpen(false);
      } else {
        throw new Error(response.error || response.message || "新增片語失敗");
      }
    } catch (error: any) {
      console.error("新增片語失敗:", error);
      toast({
        title: "新增失敗",
        description: error.message || "無法新增片語，請稍後再試",
        variant: "destructive",
      });
    }
  };

  const handleEntryChange = (id: string | number, field: keyof VoucherEntry, value: string) => {
    setEntries(
      entries.map((entry) => {
        if (entry.id === id) {
          return { ...entry, [field]: value };
        }
        return entry;
      })
    );
  };

  const handleProjectChange = (projectId: string) => {
    const project = projects.find((p) => p.id === projectId);
    // 確保空字串被轉換為空字串（用於清空選擇）
    const normalizedProjectId = projectId && projectId.trim() ? projectId : "";
    setSelectedProject(normalizedProjectId);
    setSelectedCompany(project?.company || "");
    setEntries(
      entries.map((entry) => ({
        ...entry,
        projectId: normalizedProjectId,
      }))
    );
  };

  const validateVoucherEntries = () => {
    // 驗證是否有分錄
    if (entries.length === 0) {
      toast({
        title: "儲存失敗",
        description: "請至少新增一筆分錄",
        variant: "destructive",
      });
      return false;
    }

    const debitSum = entries.reduce((sum, entry) => sum + (parseFloat(String(entry.debit)) || 0), 0);
    const creditSum = entries.reduce((sum, entry) => sum + (parseFloat(String(entry.credit)) || 0), 0);

    // 驗證借貸是否平衡
    if (debitSum !== creditSum) {
      toast({
        title: "借貸不平衡",
        description: `借方金額 ${debitSum.toLocaleString()} 與貸方金額 ${creditSum.toLocaleString()} 不相等`,
        variant: "destructive",
      });
      return false;
    }

    // 驗證借貸金額不可都為0
    if (debitSum === 0 && creditSum === 0) {
      toast({
        title: "儲存失敗",
        description: "分錄金額不可全為零",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleSaveVoucher = async () => {
    if (!voucherCode.trim()) {
      toast({
        title: "請輸入常用傳票代號",
        variant: "destructive",
      });
      return;
    }

    if (!voucherName.trim()) {
      toast({
        title: "請輸入名稱",
        variant: "destructive",
      });
      return;
    }

    if (!validateVoucherEntries()) {
      return;
    }

    try {
      const entryData = entries.map(e => ({
        id: String(e.id),
        accountCode: e.accountCode,
        accountName: e.accountName,
        description: e.description || '',
        debit: parseFloat(String(e.debit)) || 0,
        credit: parseFloat(String(e.credit)) || 0,
        // 確保空字串或 undefined 被轉換為 null
        projectId: (e.projectId && e.projectId.trim()) ? e.projectId : null,
      }));

      const response = await voucherService.createCommonVoucher({
        code: voucherCode,
        name: voucherName,
        remark: voucherRemark || null,
        autoTransfer: autoTransfer,
        transferDay: autoTransfer ? transferDay : null,
        entries: entryData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      if (response.success) {
        toast({
          title: "儲存成功",
          description: autoTransfer 
            ? `常用傳票已新增，將於 ${transferDay} 日自動轉入傳票管理`
            : "常用傳票已新增",
        });
        loadCommonVouchers();
        // Reset form
        setVoucherCode("");
        setVoucherName("");
        setVoucherRemark("");
        setEntries([]);
        setSelectedProject("");
        setSelectedCompany("");
        setAutoTransfer(false);
        setTransferDay(1);
        setAddDialogOpen(false);
      }
    } catch (error: any) {
      toast({
        title: "儲存失敗",
        description: error.message || "無法新增常用傳票",
        variant: "destructive",
      });
    }
  };

  const handleUpdateVoucher = async () => {
    if (!currentVoucher) return;

    if (!voucherCode.trim()) {
      toast({
        title: "請輸入常用傳票代號",
        variant: "destructive",
      });
      return;
    }

    if (!voucherName.trim()) {
      toast({
        title: "請輸入名稱",
        variant: "destructive",
      });
      return;
    }

    // 驗證分錄（如果有的話）
    if (entries.length > 0) {
      if (!validateVoucherEntries()) {
        return;
      }
    }

    try {
      console.log('=== 開始更新常用傳票 ===');
      console.log('傳票 ID:', currentVoucher.id);
      console.log('表頭資料:', {
        code: voucherCode,
        name: voucherName,
        remark: voucherRemark,
        autoTransfer: autoTransfer,
        transferDay: transferDay,
      });
      console.log('分錄數量:', entries.length);
      const entryData = entries.map(e => ({
        id: String(e.id),
        accountCode: e.accountCode,
        accountName: e.accountName,
        description: e.description || '',
        debit: parseFloat(String(e.debit)) || 0,
        credit: parseFloat(String(e.credit)) || 0,
        // 確保空字串或 undefined 被轉換為 null
        projectId: (e.projectId && e.projectId.trim()) ? e.projectId : null,
      }));

      const updateData = {
        code: voucherCode,
        name: voucherName,
        remark: voucherRemark || null,
        autoTransfer: autoTransfer,
        transferDay: autoTransfer ? transferDay : null,
        entries: entryData,
      };

      console.log('準備發送更新請求，資料:', JSON.stringify(updateData, null, 2));

      const response = await voucherService.updateCommonVoucher(currentVoucher.id, updateData);

      console.log('API 回應:', JSON.stringify(response, null, 2));

      if (response.success) {
        toast({
          title: "更新成功",
          description: "常用傳票已更新",
        });
        loadCommonVouchers();
        // Reset form
        setVoucherCode("");
        setVoucherName("");
        setVoucherRemark("");
        setEntries([]);
        setSelectedProject("");
        setSelectedCompany("");
        setAutoTransfer(false);
        setTransferDay(1);
        setCurrentVoucher(null);
        setEditDialogOpen(false);
      } else {
        // 處理 API 返回失敗的情況
        console.error('API 返回失敗:', response);
        const errorMessage = response.error || response.message || "無法更新常用傳票";
        console.error('錯誤訊息:', errorMessage);
        toast({
          title: "更新失敗",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error('=== 更新常用傳票發生錯誤 ===');
      console.error('錯誤物件:', error);
      console.error('錯誤訊息:', error.message);
      console.error('錯誤堆疊:', error.stack);
      if (error.response) {
        console.error('錯誤回應:', error.response);
      }
      const errorMessage = error.message || error.error || error.response?.data?.error || error.response?.data?.message || "無法更新常用傳票，請檢查網路連線或稍後再試";
      toast({
        title: "更新失敗",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const totalDebit = entries.reduce((sum, entry) => sum + (parseFloat(String(entry.debit)) || 0), 0);
  const totalCredit = entries.reduce((sum, entry) => sum + (parseFloat(String(entry.credit)) || 0), 0);
  const difference = totalDebit - totalCredit;

  const handleView = (voucher: CommonVoucher) => {
    setCurrentVoucher(voucher);
    setViewDialogOpen(true);
  };

  const handleEdit = (voucher: CommonVoucher) => {
    setCurrentVoucher(voucher);
    setVoucherCode(voucher.code);
    setVoucherName(voucher.name);
    setVoucherRemark(voucher.remark || ""); // 確保不是 null，使用空字串
    setEntries(voucher.entries || []);
    setAutoTransfer(voucher.autoTransfer || false);
    setTransferDay(voucher.transferDay || 1);
    
    // 設置專案選擇：從分錄中取得 projectId（如果所有分錄都有相同的 projectId）
    if (voucher.entries && voucher.entries.length > 0) {
      const firstEntryProjectId = voucher.entries[0]?.projectId;
      // 檢查所有分錄是否都有相同的 projectId
      const allSameProject = voucher.entries.every(entry => entry.projectId === firstEntryProjectId);
      if (allSameProject && firstEntryProjectId) {
        const project = projects.find(p => p.id === firstEntryProjectId);
        setSelectedProject(firstEntryProjectId);
        setSelectedCompany(project?.company || "");
      } else {
        // 如果分錄有不同的專案，清空選擇
        setSelectedProject("");
        setSelectedCompany("");
      }
    } else {
      // 沒有分錄時清空選擇
      setSelectedProject("");
      setSelectedCompany("");
    }
    
    setEditDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await voucherService.deleteCommonVoucher(id);
      if (response.success) {
        toast({
          title: "刪除成功",
          description: "常用傳票已刪除",
        });
        loadCommonVouchers();
      }
    } catch (error: any) {
      toast({
        title: "刪除失敗",
        description: error.message || "無法刪除常用傳票",
        variant: "destructive",
      });
    }
  };

  const [perPage, setPerPage] = useState("10");
  
  // 分頁狀態
  const [currentPage, setCurrentPage] = useState(1);

  // 分頁計算邏輯
  const itemsPerPage = parseInt(perPage, 10);
  const totalPages = Math.ceil(filteredVouchers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedVouchers = filteredVouchers.slice(startIndex, endIndex);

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

  return (
    <>
      <div className="p-6 pt-4 w-full min-w-0">
        <div className="space-y-4 w-full min-w-0">
          {/* 頁面標題與按鈕 */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="shrink-0">
              <h1 className="text-2xl font-semibold text-foreground">常用傳票管理</h1>
              <p className="text-muted-foreground mt-1">管理和維護常用傳票範本</p>
            </div>
            <div className="flex gap-3 flex-wrap">
              <Button onClick={() => navigate("/add-common-voucher")}>
                <Plus className="mr-2 h-4 w-4" />
                新增
              </Button>
              <Button 
                variant="destructive" 
                onClick={async () => {
                  if (selectedVouchers.length === 0) {
                    toast({
                      title: "請選擇要刪除的常用傳票",
                      variant: "destructive",
                    });
                    return;
                  }
                  try {
                    // 批量刪除
                    const deletePromises = selectedVouchers.map(id => voucherService.deleteCommonVoucher(id));
                    await Promise.all(deletePromises);
                    setSelectedVouchers([]);
                    loadCommonVouchers();
                    toast({
                      title: "刪除成功",
                      description: `已刪除 ${selectedVouchers.length} 筆常用傳票`,
                    });
                  } catch (error: any) {
                    toast({
                      title: "刪除失敗",
                      description: error.message || "無法刪除常用傳票",
                      variant: "destructive",
                    });
                  }
                }}
                disabled={selectedVouchers.length === 0}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                刪除
              </Button>
              <Button variant="secondary" onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" />
                匯出
              </Button>
            </div>
          </div>

          {/* 篩選區塊 */}
          <div className="w-full bg-card border border-border rounded-lg p-4">
            <div className="flex gap-3 items-center">
              <Select value={searchField} onValueChange={(value: "code" | "name" | "remark") => setSearchField(value)}>
                <SelectTrigger className="w-[160px] border-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  <SelectItem value="code">常用傳票代號</SelectItem>
                  <SelectItem value="name">名稱</SelectItem>
                  <SelectItem value="remark">備註</SelectItem>
                </SelectContent>
              </Select>
              <Input
                placeholder="輸入搜尋內容"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="w-64 border-2"
              />
              <Select value={perPage} onValueChange={setPerPage}>
                <SelectTrigger className="w-[120px] border-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  <SelectItem value="10">每頁 10 筆</SelectItem>
                  <SelectItem value="20">每頁 20 筆</SelectItem>
                  <SelectItem value="50">每頁 50 筆</SelectItem>
                  <SelectItem value="100">每頁 100 筆</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {/* 表格區塊 */}
          <Card className="w-full">
            <CardContent className="p-6">
              <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <button
                      onClick={handleSelectAll}
                      className="flex items-center justify-center w-full"
                    >
                      {isAllSelected ? (
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                      ) : (
                        <Circle className="w-5 h-5 text-muted-foreground" />
                      )}
                    </button>
                  </TableHead>
                  <TableHead className="w-[120px]">操作</TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort("code")}
                      className="h-8 px-2 hover:bg-transparent"
                    >
                      常用傳票代號
                      {getSortIcon("code")}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort("name")}
                      className="h-8 px-2 hover:bg-transparent"
                    >
                      名稱
                      {getSortIcon("name")}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort("remark")}
                      className="h-8 px-2 hover:bg-transparent"
                    >
                      備註
                      {getSortIcon("remark")}
                    </Button>
                  </TableHead>
                  <TableHead className="text-right">
                    <Button
                      variant="ghost"
                      onClick={() => handleSort("entriesCount")}
                      className="h-8 px-2 hover:bg-transparent"
                    >
                      分錄數
                      {getSortIcon("entriesCount")}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort("createdAt")}
                      className="h-8 px-2 hover:bg-transparent"
                    >
                      建立日期
                      {getSortIcon("createdAt")}
                    </Button>
                  </TableHead>
                  <TableHead>自動轉出</TableHead>
                  <TableHead>轉出日期</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                      載入中...
                    </TableCell>
                  </TableRow>
                ) : paginatedVouchers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                      暫無資料
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedVouchers.map((voucher) => (
                  <TableRow key={voucher.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedVouchers.includes(voucher.id)}
                        onCheckedChange={() => handleSelectVoucher(voucher.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleView(voucher)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEdit(voucher)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(voucher.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{voucher.code}</TableCell>
                    <TableCell className="font-medium">{voucher.name}</TableCell>
                    <TableCell className="text-muted-foreground">{voucher.remark || "-"}</TableCell>
                    <TableCell className="text-right">{voucher.entries?.length || 0}</TableCell>
                    <TableCell>{new Date(voucher.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Checkbox checked={voucher.autoTransfer || false} disabled />
                    </TableCell>
                    <TableCell>
                      {voucher.autoTransfer && voucher.transferDay ? `${voucher.transferDay}` : "-"}
                    </TableCell>
                  </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          {/* 分頁控制 */}
          {!loading && filteredVouchers.length > 0 && (
            <div className="px-6 pb-6 border-t mt-4">
              <div className="flex flex-col items-center gap-3 pt-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>
                    顯示第 {startIndex + 1} - {Math.min(endIndex, filteredVouchers.length)} 筆，共 {filteredVouchers.length} 筆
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

      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新增常用傳票</DialogTitle>
            <DialogDescription>
              建立新的常用傳票範本
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="space-y-2 flex-1">
                  <Label htmlFor="voucherCode">常用傳票代號 <span className="text-destructive">*</span></Label>
                  <Input
                    id="voucherCode"
                    value={voucherCode}
                    onChange={(e) => setVoucherCode(e.target.value)}
                    placeholder="請輸入代號"
                  />
                </div>
                <div className="space-y-2 flex-[2]">
                  <Label htmlFor="voucherName">名稱 <span className="text-destructive">*</span></Label>
                  <Input
                    id="voucherName"
                    value={voucherName}
                    onChange={(e) => setVoucherName(e.target.value)}
                    placeholder="請輸入名稱"
                  />
                </div>
                <div className="flex items-end gap-4 flex-1">
                  <div className="flex items-center space-x-2 pb-2">
                    <Checkbox 
                      id="autoTransfer"
                      checked={autoTransfer}
                      onCheckedChange={(checked) => setAutoTransfer(checked as boolean)}
                    />
                    <Label htmlFor="autoTransfer" className="cursor-pointer whitespace-nowrap">
                      自動轉出傳票
                    </Label>
                  </div>
                  {autoTransfer && (
                    <div className="space-y-2">
                      <Label htmlFor="transferDay">轉出日期</Label>
                      <Select 
                        value={transferDay.toString()} 
                        onValueChange={(value) => setTransferDay(Number(value))}
                      >
                        <SelectTrigger id="transferDay" className="w-[100px]">
                          <SelectValue placeholder="選擇日期" />
                        </SelectTrigger>
                        <SelectContent className="max-h-[200px]">
                          {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                            <SelectItem key={day} value={day.toString()}>
                              {day} 日
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="voucherRemark">備註</Label>
                <Textarea
                  id="voucherRemark"
                  value={voucherRemark || ""}
                  onChange={(e) => setVoucherRemark(e.target.value)}
                  placeholder="請輸入備註"
                  className="min-h-[80px]"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="space-y-2 flex-1">
                  <Label>專案名稱</Label>
                  <Select value={selectedProject} onValueChange={handleProjectChange} disabled={loadingProjects}>
                    <SelectTrigger>
                      <SelectValue placeholder={loadingProjects ? "載入中..." : "選擇專案"} />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.length === 0 && !loadingProjects ? (
                        <SelectItem value="" disabled>無可用專案</SelectItem>
                      ) : (
                        projects.map((project) => (
                          <SelectItem key={project.id} value={project.id}>
                            {project.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 flex-1">
                  <Label>公司名稱</Label>
                  <Input value={selectedCompany || ""} disabled />
                </div>
                <div className="flex items-end flex-1">
                  <Button onClick={handleAddEntry} size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    新增分錄
                  </Button>
                </div>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">序號</TableHead>
                      <TableHead>科目編號</TableHead>
                      <TableHead>科目名稱</TableHead>
                      <TableHead>摘要說明</TableHead>
                      <TableHead className="text-right">借方金額</TableHead>
                      <TableHead className="text-right">貸方金額</TableHead>
                      <TableHead className="w-[100px]">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {entries.map((entry, index) => (
                      <TableRow key={entry.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>
                          <Popover 
                            open={entry.accountCodeOpen ?? false} 
                            onOpenChange={(open) => toggleAccountCodePopover(entry.id, open ?? false)}
                          >
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                className={cn(
                                  "w-24 h-9 justify-between",
                                  !entry.accountCode && "text-muted-foreground"
                                )}
                                disabled={loadingAccounts}
                              >
                                {entry.accountCode || (loadingAccounts ? "載入中..." : "選擇")}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[250px] p-0">
                              <Command
                                filter={(value, search) => {
                                  const lowerSearch = search.toLowerCase();
                                  const lowerValue = value.toLowerCase();
                                  // 支援搜尋科目代號（1-9開頭）和名稱
                                  if (lowerValue.includes(lowerSearch)) {
                                    return 1;
                                  }
                                  return 0;
                                }}
                              >
                                <CommandInput placeholder="搜尋科目代號或名稱..." className="flex-1" />
                                <CommandList>
                                  <CommandEmpty>沒有找到科目</CommandEmpty>
                                  <CommandGroup>
                                    {accountSubjects.map((account) => (
                                      <CommandItem
                                        key={account.id || account.fullcode}
                                        value={`${account.fullcode} ${account.name}`}
                                        onSelect={() => handleAccountCodeChange(entry.id, account.fullcode)}
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            entry.accountCode === account.fullcode ? "opacity-100" : "opacity-0"
                                          )}
                                        />
                                        {account.fullcode} - {account.name}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </TableCell>
                        <TableCell>
                          <Input value={entry.accountName || ""} disabled />
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Input
                              value={entry.description || ""}
                              onChange={(e) => handleEntryChange(entry.id, "description", e.target.value)}
                              placeholder="摘要說明"
                              className="flex-1"
                            />
                            <Popover 
                              open={entry.descriptionOpen ?? false} 
                              onOpenChange={(open) => toggleDescriptionPopover(entry.id, open ?? false)}
                            >
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-9 w-9 shrink-0"
                                >
                                  <ChevronsUpDown className="h-4 w-4" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-[300px] p-0">
                                <Command>
                                  <div className="flex items-center border-b px-3">
                                    <CommandInput placeholder="搜尋片語..." className="flex-1" />
                                    <Button 
                                      variant="ghost" 
                                      size="icon"
                                      className="h-8 w-8 shrink-0"
                                      title="新增片語"
                                      onClick={() => {
                                        setCurrentEntryId(entry.id);
                                        // 自動生成片語代號
                                        setNewPhraseCode(generatePhraseCode());
                                        // 如果當前分錄有選擇科目，則預設為該科目，否則為通用片語
                                        setNewPhraseAccount(entry.accountCode || "general");
                                        setNewPhraseContent("");
                                        setAddPhraseDialogOpen(true);
                                        toggleDescriptionPopover(entry.id, false);
                                      }}
                                    >
                                      <Plus className="h-4 w-4" />
                                    </Button>
                                  </div>
                                  <CommandList>
                                    <CommandEmpty>沒有找到片語</CommandEmpty>
                                    <CommandGroup>
                                      {getFilteredPhrases(entry.accountCode).map((phrase) => (
                                        <CommandItem
                                          key={phrase.id}
                                          value={`${phrase.content} ${phrase.accountCode} ${phrase.accountName}`}
                                          onSelect={() => handlePhraseSelect(entry.id, phrase)}
                                        >
                                          <Check
                                            className={cn(
                                              "mr-2 h-4 w-4",
                                              entry.description === phrase.content ? "opacity-100" : "opacity-0"
                                            )}
                                          />
                                          <div className="flex flex-col">
                                            <span>{phrase.content}</span>
                                            <span className="text-xs text-muted-foreground">
                                              {phrase.accountCode} - {phrase.accountName}
                                            </span>
                                          </div>
                                        </CommandItem>
                                      ))}
                                    </CommandGroup>
                                  </CommandList>
                                </Command>
                              </PopoverContent>
                            </Popover>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={entry.debit}
                            onChange={(e) => handleEntryChange(entry.id, "debit", e.target.value)}
                            placeholder="0"
                            className="text-right"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={entry.credit}
                            onChange={(e) => handleEntryChange(entry.id, "credit", e.target.value)}
                            placeholder="0"
                            className="text-right"
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteEntry(entry.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex justify-end gap-6 text-sm font-medium">
                <div>借方合計: <span className="text-primary">{totalDebit.toLocaleString()}</span></div>
                <div>貸方合計: <span className="text-primary">{totalCredit.toLocaleString()}</span></div>
                <div>
                  平衡差額: 
                  <span className={difference === 0 ? "text-success" : "text-destructive"}>
                    {difference.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSaveVoucher}>
              儲存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>檢視常用傳票</DialogTitle>
            <DialogDescription>
              查看常用傳票的詳細資訊
            </DialogDescription>
          </DialogHeader>
          
          {currentVoucher && (
            <div className="space-y-6">
              <Card>
                <CardContent className="p-6 space-y-3">
                  <div className="flex gap-4">
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">常用傳票代號</Label>
                      <Input value={currentVoucher.code || ""} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1 flex-[2]">
                      <Label className="text-sm">名稱</Label>
                      <Input value={currentVoucher.name || ""} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="flex items-end gap-4 flex-1">
                      <div className="flex items-center space-x-2 pb-2">
                        <Checkbox 
                          checked={currentVoucher.autoTransfer || false}
                          disabled
                        />
                        <Label className="text-sm whitespace-nowrap">
                          自動轉出傳票
                        </Label>
                      </div>
                      {currentVoucher.autoTransfer && (
                        <div className="space-y-1">
                          <Label className="text-sm">轉出日期</Label>
                          <Input 
                            value={currentVoucher.transferDay ? `${currentVoucher.transferDay} 日` : "-"} 
                            disabled 
                            className="bg-muted border-2 h-9 w-[100px]" 
                          />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-sm">備註</Label>
                    <Textarea
                      value={currentVoucher.remark || ""}
                      disabled
                      className="min-h-[60px] bg-muted border-2"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">專案名稱</Label>
                      <Input 
                        value={currentVoucher.entries && currentVoucher.entries[0]?.projectId ? projects.find(p => p.id === currentVoucher.entries[0].projectId)?.name || "-" : "-"} 
                        disabled 
                        className="bg-muted border-2 h-9" 
                      />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">公司名稱</Label>
                      <Input 
                        value={currentVoucher.entries && currentVoucher.entries[0]?.projectId ? projects.find(p => p.id === currentVoucher.entries[0].projectId)?.company || "-" : "-"} 
                        disabled 
                        className="bg-muted border-2 h-9" 
                      />
                    </div>
                    <div className="flex-1"></div>
                  </div>

                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/50">
                          <TableHead className="w-[50px]">序號</TableHead>
                          <TableHead>科目編號</TableHead>
                          <TableHead>科目名稱</TableHead>
                          <TableHead>摘要說明</TableHead>
                          <TableHead className="text-right">借方金額</TableHead>
                          <TableHead className="text-right">貸方金額</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {currentVoucher.entries.map((entry, index) => (
                          <TableRow key={entry.id}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell>{entry.accountCode}</TableCell>
                            <TableCell>{entry.accountName}</TableCell>
                            <TableCell>{entry.description}</TableCell>
                            <TableCell className="text-right">{entry.debit ? parseFloat(String(entry.debit)).toLocaleString() : "-"}</TableCell>
                            <TableCell className="text-right">{entry.credit ? parseFloat(String(entry.credit)).toLocaleString() : "-"}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  <div className="flex justify-end gap-6 text-sm font-medium">
                    <div>借方合計: <span className="text-primary">{currentVoucher.entries.reduce((sum, e) => sum + (parseFloat(String(e.debit)) || 0), 0).toLocaleString()}</span></div>
                    <div>貸方合計: <span className="text-primary">{currentVoucher.entries.reduce((sum, e) => sum + (parseFloat(String(e.credit)) || 0), 0).toLocaleString()}</span></div>
                    <div>
                      平衡差額: 
                      <span className={currentVoucher.entries.reduce((sum, e) => sum + (parseFloat(String(e.debit)) || 0), 0) - currentVoucher.entries.reduce((sum, e) => sum + (parseFloat(String(e.credit)) || 0), 0) === 0 ? "text-success" : "text-destructive"}>
                        {(currentVoucher.entries.reduce((sum, e) => sum + (parseFloat(String(e.debit)) || 0), 0) - currentVoucher.entries.reduce((sum, e) => sum + (parseFloat(String(e.credit)) || 0), 0)).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <DialogFooter className="justify-center sm:justify-center">
            <Button variant="secondary" onClick={() => setViewDialogOpen(false)}>關閉</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>編輯常用傳票</DialogTitle>
            <DialogDescription>
              修改常用傳票的資訊和分錄明細
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6 space-y-3">
                <div className="flex gap-4">
                  <div className="space-y-1 flex-1">
                    <Label htmlFor="editVoucherCode" className="text-sm">常用傳票代號 <span className="text-destructive">*</span></Label>
                    <Input
                      id="editVoucherCode"
                      value={voucherCode}
                      onChange={(e) => setVoucherCode(e.target.value)}
                      placeholder="請輸入代號"
                      className="border-2 h-9"
                    />
                  </div>
                  <div className="space-y-1 flex-[2]">
                    <Label htmlFor="editVoucherName" className="text-sm">名稱 <span className="text-destructive">*</span></Label>
                    <Input
                      id="editVoucherName"
                      value={voucherName}
                      onChange={(e) => setVoucherName(e.target.value)}
                      placeholder="請輸入名稱"
                      className="border-2 h-9"
                    />
                  </div>
                  <div className="flex items-end gap-4 flex-1">
                    <div className="flex items-center space-x-2 pb-2">
                      <Checkbox 
                        id="editAutoTransfer"
                        checked={autoTransfer}
                        onCheckedChange={(checked) => setAutoTransfer(checked as boolean)}
                      />
                      <Label htmlFor="editAutoTransfer" className="cursor-pointer text-sm whitespace-nowrap">
                        自動轉出傳票
                      </Label>
                    </div>
                    {autoTransfer && (
                      <div className="space-y-1">
                        <Label htmlFor="editTransferDay" className="text-sm">轉出日期</Label>
                        <Select 
                          value={transferDay.toString()} 
                          onValueChange={(value) => setTransferDay(Number(value))}
                        >
                          <SelectTrigger id="editTransferDay" className="border-2 h-9 w-[100px]">
                            <SelectValue placeholder="選擇日期" />
                          </SelectTrigger>
                          <SelectContent className="max-h-[200px]">
                            {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                              <SelectItem key={day} value={day.toString()}>
                                {day} 日
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="editVoucherRemark" className="text-sm">備註</Label>
                  <Textarea
                    id="editVoucherRemark"
                    value={voucherRemark || ""}
                    onChange={(e) => setVoucherRemark(e.target.value)}
                    placeholder="請輸入備註"
                    className="min-h-[60px] border-2"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">專案名稱</Label>
                      <Select value={selectedProject} onValueChange={handleProjectChange} disabled={loadingProjects}>
                        <SelectTrigger className="border-2 h-9">
                          <SelectValue placeholder={loadingProjects ? "載入中..." : "選擇專案"} />
                        </SelectTrigger>
                        <SelectContent>
                          {projects.length === 0 && !loadingProjects ? (
                            <SelectItem value="" disabled>無可用專案</SelectItem>
                          ) : (
                            projects.map((project) => (
                              <SelectItem key={project.id} value={project.id}>
                                {project.name}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  <div className="space-y-1 flex-1">
                    <Label className="text-sm">公司名稱</Label>
                    <Input value={selectedCompany || ""} disabled className="bg-muted border-2 h-9" />
                  </div>
                  <div className="flex items-end flex-1">
                    <Button onClick={handleAddEntry} size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      新增分錄
                    </Button>
                  </div>
                </div>

                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="w-[50px]">序號</TableHead>
                        <TableHead>科目編號</TableHead>
                        <TableHead>科目名稱</TableHead>
                        <TableHead>摘要說明</TableHead>
                        <TableHead className="text-right">借方金額</TableHead>
                        <TableHead className="text-right">貸方金額</TableHead>
                        <TableHead className="w-[100px]">操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {entries.map((entry, index) => (
                        <TableRow key={entry.id}>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell>
                            <Popover 
                              open={entry.accountCodeOpen ?? false} 
                              onOpenChange={(open) => toggleAccountCodePopover(entry.id, open ?? false)}
                            >
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  role="combobox"
                                  className={cn(
                                    "w-24 h-9 justify-between",
                                    !entry.accountCode && "text-muted-foreground"
                                  )}
                                  disabled={loadingAccounts}
                                >
                                  {entry.accountCode || (loadingAccounts ? "載入中..." : "選擇")}
                                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-[250px] p-0">
                                <Command
                                  filter={(value, search) => {
                                    const lowerSearch = search.toLowerCase();
                                    const lowerValue = value.toLowerCase();
                                    // 支援搜尋科目代號（1-9開頭）和名稱
                                    if (lowerValue.includes(lowerSearch)) {
                                      return 1;
                                    }
                                    return 0;
                                  }}
                                >
                                  <CommandInput placeholder="搜尋科目代號或名稱..." className="flex-1" />
                                  <CommandList>
                                    <CommandEmpty>沒有找到科目</CommandEmpty>
                                    <CommandGroup>
                                      {accountSubjects.map((account) => (
                                        <CommandItem
                                          key={account.id || account.fullcode}
                                          value={`${account.fullcode} ${account.name}`}
                                          onSelect={() => handleAccountCodeChange(entry.id, account.fullcode)}
                                        >
                                          <Check
                                            className={cn(
                                              "mr-2 h-4 w-4",
                                              entry.accountCode === account.fullcode ? "opacity-100" : "opacity-0"
                                            )}
                                          />
                                          {account.fullcode} - {account.name}
                                        </CommandItem>
                                      ))}
                                    </CommandGroup>
                                  </CommandList>
                                </Command>
                              </PopoverContent>
                            </Popover>
                          </TableCell>
                          <TableCell>
                            <Input value={entry.accountName || ""} disabled className="bg-muted h-9" />
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Input
                                value={entry.description || ""}
                                onChange={(e) => handleEntryChange(entry.id, "description", e.target.value)}
                                placeholder="摘要說明"
                                className="h-9 flex-1"
                              />
                              <Popover 
                                open={entry.descriptionOpen ?? false} 
                                onOpenChange={(open) => toggleDescriptionPopover(entry.id, open ?? false)}
                              >
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-9 w-9 shrink-0"
                                  >
                                    <ChevronsUpDown className="h-4 w-4" />
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[300px] p-0">
                                  <Command>
                                    <div className="flex items-center border-b px-3">
                                      <CommandInput placeholder="搜尋片語..." className="flex-1" />
                                      <Button 
                                        variant="ghost" 
                                        size="icon"
                                        className="h-8 w-8 shrink-0"
                                        title="新增片語"
                                        onClick={() => {
                                          setCurrentEntryId(entry.id);
                                          // 自動生成片語代號
                                          setNewPhraseCode(generatePhraseCode());
                                          // 如果當前分錄有選擇科目，則預設為該科目，否則為通用片語
                                          setNewPhraseAccount(entry.accountCode || "general");
                                          setNewPhraseContent("");
                                          setAddPhraseDialogOpen(true);
                                          toggleDescriptionPopover(entry.id, false);
                                        }}
                                      >
                                        <Plus className="h-4 w-4" />
                                      </Button>
                                    </div>
                                    <CommandList>
                                      <CommandEmpty>沒有找到片語</CommandEmpty>
                                      <CommandGroup>
                                        {getFilteredPhrases(entry.accountCode).map((phrase) => (
                                          <CommandItem
                                            key={phrase.id}
                                            value={`${phrase.content} ${phrase.accountCode} ${phrase.accountName}`}
                                            onSelect={() => handlePhraseSelect(entry.id, phrase)}
                                          >
                                            <Check
                                              className={cn(
                                                "mr-2 h-4 w-4",
                                                entry.description === phrase.content ? "opacity-100" : "opacity-0"
                                              )}
                                            />
                                            <div className="flex flex-col">
                                              <span>{phrase.content}</span>
                                              <span className="text-xs text-muted-foreground">
                                                {phrase.accountCode} - {phrase.accountName}
                                              </span>
                                            </div>
                                          </CommandItem>
                                        ))}
                                      </CommandGroup>
                                    </CommandList>
                                  </Command>
                                </PopoverContent>
                              </Popover>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={entry.debit}
                              onChange={(e) => handleEntryChange(entry.id, "debit", e.target.value)}
                              placeholder="0"
                              className="text-right h-9"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={entry.credit}
                              onChange={(e) => handleEntryChange(entry.id, "credit", e.target.value)}
                              placeholder="0"
                              className="text-right h-9"
                            />
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteEntry(entry.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex justify-end gap-6 text-sm font-medium">
                  <div>借方合計: <span className="text-primary">{totalDebit.toLocaleString()}</span></div>
                  <div>貸方合計: <span className="text-primary">{totalCredit.toLocaleString()}</span></div>
                  <div>
                    平衡差額: 
                    <span className={difference === 0 ? "text-success" : "text-destructive"}>
                      {difference.toLocaleString()}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <DialogFooter className="justify-center sm:justify-center">
            <Button variant="secondary" onClick={() => setEditDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleUpdateVoucher}>
              確認
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 快速新增片語對話框（與 Phrases 頁面功能一致） */}
      <Dialog open={addPhraseDialogOpen} onOpenChange={(open) => {
        setAddPhraseDialogOpen(open);
        if (!open) {
          // 對話框關閉時重置表單
          setNewPhraseCode("");
          setNewPhraseContent("");
          setNewPhraseAccount("general");
          setCurrentEntryId("");
        }
      }}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>新增片語</DialogTitle>
            <DialogDescription className="sr-only">新增片語的詳細資訊</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm">片語代號</Label>
              <Input value={newPhraseCode} disabled className="bg-muted border-2" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">片語類型 <span className="text-destructive">*</span></Label>
              <Select value={newPhraseAccount || "general"} onValueChange={setNewPhraseAccount}>
                <SelectTrigger className="border-2">
                  <SelectValue placeholder="請選擇片語類型" />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  <SelectItem value="general">通用片語</SelectItem>
                  {accountSubjects.map((account) => (
                    <SelectItem key={account.id || account.fullcode} value={account.fullcode || account.code}>
                      {account.fullcode || account.code} - {account.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-sm">片語內容 <span className="text-destructive">*</span></Label>
              <Input
                value={newPhraseContent}
                onChange={(e) => setNewPhraseContent(e.target.value)}
                placeholder="請輸入片語內容"
                className="border-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => {
              // 重置表單
              setNewPhraseCode("");
              setNewPhraseContent("");
              setNewPhraseAccount("general");
              setCurrentEntryId("");
              setAddPhraseDialogOpen(false);
            }}>
              取消
            </Button>
            <Button onClick={handleQuickAddPhrase}>
              確認新增
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
