import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { voucherService, Voucher as BaseVoucher, VoucherEntry as BaseVoucherEntry } from "@/services/voucherService";
import { projectService, Project } from "@/services/projectService";
import { userService, User } from "@/services/userService";
import { accountService, AccountSubject } from "@/services/accountService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, Pencil, Trash2, ChevronDown, Calendar as CalendarIcon, X, CheckCircle2, Plus, ArrowUpDown, ArrowUp, ArrowDown, ChevronsUpDown, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import * as XLSX from 'xlsx';

type VoucherStatus = "草稿" | "審核中" | "審核通過" | "已過帳" | "已退回";
type VoucherSource = "拋轉傳票" | "支票轉入" | "常用傳票" | "";

interface VoucherEntry extends BaseVoucherEntry {
  debitAmount?: number; // 前台顯示用（與 debit 相同）
  creditAmount?: number; // 前台顯示用（與 credit 相同）
  project?: string; // 從 Projects JOIN 取得（前台顯示用）
  projectName?: string; // 從 Projects JOIN 取得
  accountCodeOpen?: boolean; // 用於控制 Popover 狀態
}

interface Voucher extends Omit<BaseVoucher, 'entries' | 'status' | 'source'> {
  status: VoucherStatus;
  source?: VoucherSource;
  description?: string; // 前台顯示用（與 remarks 相同）
  entries?: VoucherEntry[];
}

// 會計科目資料
const accountSubjects = [
  { code: "1144", name: "應收帳款" },
  { code: "4101", name: "營業收入" },
  { code: "1101", name: "現金" },
  { code: "1102", name: "銀行存款" },
  { code: "2141", name: "應付帳款" },
  { code: "5101", name: "營業成本" },
];

// 專案資料來源（與專案管理模組同步）
const projects = [
  {
    id: "1",
    name: "網站重建專案",
    company: "ABC科技公司",
  },
  {
    id: "2",
    name: "ERP系統導入",
    company: "XYZ企業",
  },
  {
    id: "3",
    name: "行動APP開發",
    company: "創新科技",
  },
];

// 移除 mock 資料，改用 API
/*
const mockVouchers: Voucher[] = [
  // 草稿狀態 (10筆)
  { id: "1", serialNumber: "20250901001", voucherNumber: "", date: "2025-09-01", project: "網站重建專案", description: "辦公用品採購", amount: 5000, status: "草稿", source: "" },
  { id: "2", serialNumber: "20250915001", voucherNumber: "", date: "2025-09-15", project: "ERP系統導入", description: "設備維護費", amount: 12000, status: "草稿", source: "" },
  { id: "3", serialNumber: "20251001001", voucherNumber: "", date: "2025-10-01", project: "行動APP開發", description: "差旅費報銷", amount: 8500, status: "草稿", source: "" },
  { id: "4", serialNumber: "20251015001", voucherNumber: "", date: "2025-10-15", project: "網站重建專案", description: "顧問諮詢費", amount: 35000, status: "草稿", source: "" },
  { id: "5", serialNumber: "20251020002", voucherNumber: "", date: "2025-10-20", project: "ERP系統導入", description: "員工培訓教材", amount: 4500, status: "草稿", source: "" },
  { id: "6", serialNumber: "20251022002", voucherNumber: "", date: "2025-10-22", project: "行動APP開發", description: "測試設備採購", amount: 28000, status: "草稿", source: "" },
  { id: "7", serialNumber: "20251025001", voucherNumber: "", date: "2025-10-25", project: "網站重建專案", description: "網頁設計外包費", amount: 45000, status: "草稿", source: "" },
  { id: "8", serialNumber: "20251028001", voucherNumber: "", date: "2025-10-28", project: "ERP系統導入", description: "資料庫授權費", amount: 68000, status: "草稿", source: "" },
  { id: "9", serialNumber: "20251030001", voucherNumber: "", date: "2025-10-30", project: "行動APP開發", description: "雲端服務費用", amount: 15000, status: "草稿", source: "" },
  { id: "10", serialNumber: "20251101001", voucherNumber: "", date: "2025-11-01", project: "網站重建專案", description: "行銷物料印刷", amount: 8800, status: "草稿", source: "" },
  
  // 審核中狀態 (10筆)
  { id: "11", serialNumber: "20250905001", voucherNumber: "", date: "2025-09-05", project: "ERP系統導入", description: "員工薪資", amount: 150000, status: "審核中", source: "常用傳票" },
  { id: "12", serialNumber: "20250920001", voucherNumber: "", date: "2025-09-20", project: "行動APP開發", description: "軟體授權費", amount: 48000, status: "審核中", source: "" },
  { id: "13", serialNumber: "20251005001", voucherNumber: "", date: "2025-10-05", project: "網站重建專案", description: "辦公室租金", amount: 50000, status: "審核中", source: "常用傳票" },
  { id: "14", serialNumber: "20251018001", voucherNumber: "", date: "2025-10-18", project: "ERP系統導入", description: "培訓課程費", amount: 15000, status: "審核中", source: "" },
  { id: "15", serialNumber: "20251021001", voucherNumber: "", date: "2025-10-21", project: "行動APP開發", description: "API介接費用", amount: 32000, status: "審核中", source: "" },
  { id: "16", serialNumber: "20251024001", voucherNumber: "", date: "2025-10-24", project: "網站重建專案", description: "SEO優化服務", amount: 25000, status: "審核中", source: "" },
  { id: "17", serialNumber: "20251026001", voucherNumber: "", date: "2025-10-26", project: "ERP系統導入", description: "硬體維護費", amount: 18000, status: "審核中", source: "常用傳票" },
  { id: "18", serialNumber: "20251029001", voucherNumber: "", date: "2025-10-29", project: "行動APP開發", description: "UI設計外包費", amount: 55000, status: "審核中", source: "" },
  { id: "19", serialNumber: "20251031001", voucherNumber: "", date: "2025-10-31", project: "網站重建專案", description: "資安檢測費用", amount: 42000, status: "審核中", source: "" },
  { id: "20", serialNumber: "20251102001", voucherNumber: "", date: "2025-11-02", project: "ERP系統導入", description: "系統整合費", amount: 85000, status: "審核中", source: "常用傳票" },
  
  // 審核通過狀態 (10筆)
  { id: "21", serialNumber: "20250908001", voucherNumber: "", date: "2025-09-08", project: "網站重建專案", description: "水電費支付", amount: 15000, status: "審核通過", source: "常用傳票" },
  { id: "22", serialNumber: "20250925001", voucherNumber: "", date: "2025-09-25", project: "行動APP開發", description: "伺服器租賃費", amount: 22000, status: "審核通過", source: "" },
  { id: "23", serialNumber: "20251008001", voucherNumber: "", date: "2025-10-08", project: "ERP系統導入", description: "辦公設備採購", amount: 68000, status: "審核通過", source: "" },
  { id: "24", serialNumber: "20251020001", voucherNumber: "", date: "2025-10-20", project: "網站重建專案", description: "網域續約費用", amount: 3600, status: "審核通過", source: "" },
  { id: "25", serialNumber: "20251023001", voucherNumber: "", date: "2025-10-23", project: "行動APP開發", description: "App Store上架費", amount: 3200, status: "審核通過", source: "" },
  { id: "26", serialNumber: "20251025002", voucherNumber: "", date: "2025-10-25", project: "ERP系統導入", description: "顧問服務費", amount: 120000, status: "審核通過", source: "" },
  { id: "27", serialNumber: "20251027001", voucherNumber: "", date: "2025-10-27", project: "網站重建專案", description: "SSL憑證費用", amount: 5800, status: "審核通過", source: "" },
  { id: "28", serialNumber: "20251029002", voucherNumber: "", date: "2025-10-29", project: "行動APP開發", description: "推播服務費", amount: 8500, status: "審核通過", source: "常用傳票" },
  { id: "29", serialNumber: "20251101002", voucherNumber: "", date: "2025-11-01", project: "ERP系統導入", description: "資料備份服務", amount: 12000, status: "審核通過", source: "" },
  { id: "30", serialNumber: "20251103001", voucherNumber: "", date: "2025-11-03", project: "網站重建專案", description: "CDN流量費用", amount: 9500, status: "審核通過", source: "" },
  
  // 已過帳狀態 (10筆)
  { id: "31", serialNumber: "20250902001", voucherNumber: "V20250902001", date: "2025-09-02", project: "網站重建專案", description: "水電費", amount: 3500, status: "已過帳", source: "" },
  { id: "32", serialNumber: "20250910001", voucherNumber: "V20250910001", date: "2025-09-10", project: "ERP系統導入", description: "進銷存系統轉入-採購單PO20250910", amount: 25000, status: "已過帳", source: "拋轉傳票" },
  { id: "33", serialNumber: "20250918001", voucherNumber: "V20250918001", date: "2025-09-18", project: "行動APP開發", description: "支票收款", amount: 50000, status: "已過帳", source: "支票轉入" },
  { id: "34", serialNumber: "20251003001", voucherNumber: "V20251003001", date: "2025-10-03", project: "網站重建專案", description: "電信費用", amount: 5800, status: "已過帳", source: "" },
  { id: "35", serialNumber: "20251010001", voucherNumber: "V20251010001", date: "2025-10-10", project: "ERP系統導入", description: "進銷存系統轉入-銷貨單SO20251010", amount: 88000, status: "已過帳", source: "拋轉傳票" },
  { id: "36", serialNumber: "20251016001", voucherNumber: "V20251016001", date: "2025-10-16", project: "行動APP開發", description: "廣告投放費用", amount: 42000, status: "已過帳", source: "" },
  { id: "37", serialNumber: "20251019001", voucherNumber: "V20251019001", date: "2025-10-19", project: "網站重建專案", description: "客戶支票兌現", amount: 75000, status: "已過帳", source: "支票轉入" },
  { id: "38", serialNumber: "20251022001", voucherNumber: "V20251022001", date: "2025-10-22", project: "ERP系統導入", description: "進銷存系統轉入-採購單PO20251022", amount: 156000, status: "已過帳", source: "拋轉傳票" },
  { id: "39", serialNumber: "20251025003", voucherNumber: "V20251025003", date: "2025-10-25", project: "行動APP開發", description: "專案獎金發放", amount: 200000, status: "已過帳", source: "" },
  { id: "40", serialNumber: "20251028002", voucherNumber: "V20251028002", date: "2025-10-28", project: "網站重建專案", description: "供應商支票付款", amount: 180000, status: "已過帳", source: "支票轉入" },
  
  // 已退回狀態 (10筆)
  { id: "41", serialNumber: "20250912001", voucherNumber: "", date: "2025-09-12", project: "行動APP開發", description: "退貨處理", amount: 2000, status: "已退回", source: "" },
  { id: "42", serialNumber: "20250928001", voucherNumber: "", date: "2025-09-28", project: "網站重建專案", description: "誤報費用-需重新填寫", amount: 7500, status: "已退回", source: "" },
  { id: "43", serialNumber: "20251012001", voucherNumber: "", date: "2025-10-12", project: "ERP系統導入", description: "憑證不符-已退回修正", amount: 18000, status: "已退回", source: "" },
  { id: "44", serialNumber: "20251022003", voucherNumber: "", date: "2025-10-22", project: "行動APP開發", description: "金額錯誤-需更正", amount: 9800, status: "已退回", source: "" },
  { id: "45", serialNumber: "20251024002", voucherNumber: "", date: "2025-10-24", project: "網站重建專案", description: "科目選擇錯誤", amount: 15600, status: "已退回", source: "" },
  { id: "46", serialNumber: "20251026002", voucherNumber: "", date: "2025-10-26", project: "ERP系統導入", description: "缺少附件-已退回", amount: 33000, status: "已退回", source: "" },
  { id: "47", serialNumber: "20251028003", voucherNumber: "", date: "2025-10-28", project: "行動APP開發", description: "專案代碼錯誤", amount: 12500, status: "已退回", source: "" },
  { id: "48", serialNumber: "20251030002", voucherNumber: "", date: "2025-10-30", project: "網站重建專案", description: "借貸不平衡-退回修正", amount: 28000, status: "已退回", source: "" },
  { id: "49", serialNumber: "20251101003", voucherNumber: "", date: "2025-11-01", project: "ERP系統導入", description: "重複傳票-已退回", amount: 45000, status: "已退回", source: "" },
  { id: "50", serialNumber: "20251103002", voucherNumber: "", date: "2025-11-03", project: "行動APP開發", description: "日期填寫錯誤", amount: 6200, status: "已退回", source: "" },
];
*/

const getStatusBadgeVariant = (status: VoucherStatus) => {
  switch (status) {
    case "草稿":
      return "secondary"; // 灰色
    case "審核中":
      return "default"; // 藍色
    case "審核通過":
      return "outline"; // 綠色外框
    case "已過帳":
      return "outline"; // 綠色外框
    case "已退回":
      return "destructive"; // 紅色
    default:
      return "secondary";
  }
};

// 格式化日期，只顯示日期部分（去掉時間）
const formatDateOnly = (dateString: string | undefined | null): string => {
  if (!dateString) return '-';
  
  // 如果是 ISO 格式（包含 T），只取日期部分
  if (dateString.includes('T')) {
    return dateString.split('T')[0];
  }
  
  // 如果已經是 YYYY-MM-DD 格式，直接返回
  if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return dateString;
  }
  
  // 嘗試解析為日期
  try {
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      return date.toISOString().split('T')[0];
    }
  } catch (e) {
    // 解析失敗，返回原值
  }
  
  return dateString;
};

const getStatusBadgeClass = (status: VoucherStatus) => {
  switch (status) {
    case "草稿":
      return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"; // 灰色
    case "審核中":
      return "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"; // 藍色
    case "審核通過":
      return "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"; // 綠色
    case "已過帳":
      return "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300"; // 紫色
    case "已退回":
      return "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300"; // 紅色
    default:
      return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
  }
};

const Vouchers = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchField, setSearchField] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [filters, setFilters] = useState<Array<{ id: number; field: string; value: string }>>([]);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVouchers, setSelectedVouchers] = useState<string[]>([]);
  const [sortField, setSortField] = useState<string | null>("date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [projectsList, setProjectsList] = useState<Project[]>([]);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [accountSubjectsList, setAccountSubjectsList] = useState<AccountSubject[]>([]);
  
  // 預設顯示兩個月的資料
  const getTwoMonthsAgo = () => {
    const date = new Date();
    date.setMonth(date.getMonth() - 2);
    date.setHours(0, 0, 0, 0);
    return date;
  };
  
  const getToday = () => {
    const date = new Date();
    date.setHours(23, 59, 59, 999);
    return date;
  };
  
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: getTwoMonthsAgo(),
    to: getToday(),
  });
  const [tempDateRange, setTempDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  });
  const [datePopoverOpen, setDatePopoverOpen] = useState(false);
  
  // 載入傳票列表、專案列表、使用者列表和會計科目列表
  useEffect(() => {
    loadVouchers();
    loadProjects();
    loadUsers();
    loadAccountSubjects();
  }, []);

  const loadVouchers = async () => {
    try {
      setLoading(true);
      const response = await voucherService.getVouchers();
      if (response.success && response.data) {
        // 轉換資料格式以匹配前台介面
        const vouchersData: Voucher[] = response.data.map((v: any) => {
          const voucher: Voucher = {
            id: v.id,
            serialNumber: v.serialNumber,
            voucherNumber: v.voucherNumber,
            date: v.date,
            projectId: v.projectId,
            project: v.project || v.projectName || '',
            projectName: v.projectName,
            remarks: v.remarks,
            description: v.description || v.remarks || '',
            amount: v.amount,
            status: v.status as VoucherStatus, // 轉換為 VoucherStatus 類型
            source: (v.source || '') as VoucherSource,
            accountant: v.accountant,
            supervisor: v.supervisor,
            accountantReviewTime: v.accountantReviewTime,
            supervisorReviewTime: v.supervisorReviewTime,
            createdBy: v.createdBy,
            createdAt: v.createdAt,
            updatedAt: v.updatedAt,
            entries: v.entries?.map(e => ({
              ...e,
              project: e.project || e.projectName || '',
              debit: e.debit || e.debitAmount || 0,
              credit: e.credit || e.creditAmount || 0,
              debitAmount: e.debitAmount || e.debit || 0,
              creditAmount: e.creditAmount || e.credit || 0,
            })) || []
          };
          return voucher;
        });
        setVouchers(vouchersData);
      }
    } catch (error) {
      console.error("載入傳票列表失敗:", error);
      toast({
        title: "載入失敗",
        description: "無法載入傳票列表",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadProjects = async () => {
    try {
      const response = await projectService.getProjects();
      if (response.success && response.data) {
        setProjectsList(response.data);
      }
    } catch (error) {
      console.error("載入專案列表失敗:", error);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await userService.getUsers();
      if (response.success && response.data) {
        setUsersList(response.data);
      }
    } catch (error) {
      console.error("載入使用者列表失敗:", error);
    }
  };

  const loadAccountSubjects = async () => {
    try {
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
        setAccountSubjectsList(flatAccounts);
      }
    } catch (error) {
      console.error("載入會計科目列表失敗:", error);
      toast({
        title: "載入失敗",
        description: "無法載入會計科目列表",
        variant: "destructive",
      });
    }
  };
  
  // Dialog states
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [unsavedChangesDialogOpen, setUnsavedChangesDialogOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);
  const [editedVoucher, setEditedVoucher] = useState<Voucher | null>(null);
  const [editEntries, setEditEntries] = useState<VoucherEntry[]>([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [accountantApproved, setAccountantApproved] = useState(false);
  const [supervisorApproved, setSupervisorApproved] = useState(false);
  const [accountantReviewTime, setAccountantReviewTime] = useState<string | null>(null);
  const [supervisorReviewTime, setSupervisorReviewTime] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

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

  const filteredVouchers = vouchers.filter((voucher) => {
    const searchLower = searchTerm.toLowerCase();
    
    // 根據選擇的欄位進行搜尋
    let matchesSearch = true;
    if (searchTerm) {
      if (!searchField || searchField === "all") {
        // 全選：搜尋所有欄位
        matchesSearch =
          voucher.serialNumber.toLowerCase().includes(searchLower) ||
          (voucher.voucherNumber || '').toLowerCase().includes(searchLower) ||
          (voucher.project || voucher.projectName || '').toLowerCase().includes(searchLower) ||
          (voucher.description || voucher.remarks || '').toLowerCase().includes(searchLower);
      } else if (searchField === "serialNumber") {
        matchesSearch = voucher.serialNumber.toLowerCase().includes(searchLower);
      } else if (searchField === "voucherNumber") {
        matchesSearch = voucher.voucherNumber.toLowerCase().includes(searchLower);
      } else if (searchField === "project") {
        matchesSearch = (voucher.project || voucher.projectName || '').toLowerCase().includes(searchLower);
      } else if (searchField === "description") {
        matchesSearch = (voucher.description || voucher.remarks || '').toLowerCase().includes(searchLower);
      }
    }
    
    const matchesStatus = statusFilter === "all" || voucher.status === statusFilter;
    
    // 日期區間過濾
    let matchesDateRange = true;
    if (dateRange.from || dateRange.to) {
      const voucherDate = new Date(voucher.date);
      voucherDate.setHours(0, 0, 0, 0);
      
      if (dateRange.from && dateRange.to) {
        const fromDate = new Date(dateRange.from);
        fromDate.setHours(0, 0, 0, 0);
        const toDate = new Date(dateRange.to);
        toDate.setHours(0, 0, 0, 0);
        matchesDateRange = voucherDate >= fromDate && voucherDate <= toDate;
      } else if (dateRange.from) {
        const fromDate = new Date(dateRange.from);
        fromDate.setHours(0, 0, 0, 0);
        matchesDateRange = voucherDate >= fromDate;
      } else if (dateRange.to) {
        const toDate = new Date(dateRange.to);
        toDate.setHours(0, 0, 0, 0);
        matchesDateRange = voucherDate <= toDate;
      }
    }
    
    return matchesSearch && matchesStatus && matchesDateRange;
  }).sort((a, b) => {
    if (!sortField) return 0;
    
    let aValue: any = a[sortField as keyof Voucher];
    let bValue: any = b[sortField as keyof Voucher];
    
    // 處理數字類型
    if (sortField === "amount") {
      aValue = Number(aValue);
      bValue = Number(bValue);
    }
    
    // 處理日期類型
    if (sortField === "date") {
      aValue = new Date(aValue).getTime();
      bValue = new Date(bValue).getTime();
    }
    
    if (sortDirection === "asc") {
      return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
    } else {
      return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
    }
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedVouchers(filteredVouchers.map((v) => v.id));
    } else {
      setSelectedVouchers([]);
    }
  };

  const handleSelectVoucher = (voucherId: string, checked: boolean) => {
    if (checked) {
      setSelectedVouchers([...selectedVouchers, voucherId]);
    } else {
      setSelectedVouchers(selectedVouchers.filter((id) => id !== voucherId));
    }
  };

  const handleView = (voucher: Voucher) => {
    setSelectedVoucher(voucher);
    setViewDialogOpen(true);
  };

  const handleEdit = async (voucher: Voucher) => {
    // 檢查是否可以編輯
    if (voucher.status === "審核中" || voucher.status === "已過帳" || voucher.source === "拋轉傳票" || voucher.source === "支票轉入") {
      toast({
        title: "無法編輯",
        description: "此傳票狀態或來源不允許編輯",
        variant: "destructive",
      });
      return;
    }

    try {
      // 載入完整的傳票資料（包含 entries）
      const response = await voucherService.getVoucherById(voucher.id);
      if (response.success && response.data) {
        const fullVoucher = response.data;
        setEditedVoucher(fullVoucher as any);
        
        // 初始化分錄資料
        if (fullVoucher.entries && fullVoucher.entries.length > 0) {
          const formattedEntries: VoucherEntry[] = fullVoucher.entries.map((entry: any) => {
            // 確保 accountCode 使用 fullcode（如果有的話）
            let accountCode = entry.accountCode || '';
            // 如果有 accountId，嘗試從 accountSubjectsList 查找對應的 fullcode
            if (entry.accountId && accountSubjectsList.length > 0) {
              const account = accountSubjectsList.find(acc => acc.id === entry.accountId);
              if (account) {
                accountCode = account.fullcode || account.code || accountCode;
              }
            }
            
            return {
              id: entry.id || Date.now().toString() + Math.random().toString(),
              voucherId: entry.voucherId,
              accountId: entry.accountId,
              accountCode: accountCode,
              accountName: entry.accountName || '',
              description: entry.description || '',
              debit: typeof entry.debit === 'number' ? entry.debit : parseFloat(entry.debit || '0'),
              credit: typeof entry.credit === 'number' ? entry.credit : parseFloat(entry.credit || '0'),
              debitAmount: typeof entry.debit === 'number' ? entry.debit : parseFloat(entry.debit || '0'),
              creditAmount: typeof entry.credit === 'number' ? entry.credit : parseFloat(entry.credit || '0'),
              project: entry.projectName || entry.project || '',
              projectId: entry.projectId || '',
              accountCodeOpen: false,
            };
          });
          setEditEntries(formattedEntries);
        } else {
          setEditEntries([]);
        }
        
        setHasUnsavedChanges(false);
        setEditDialogOpen(true);
      } else {
        throw new Error(response.message || '載入傳票資料失敗');
      }
    } catch (error: any) {
      console.error("載入傳票資料失敗:", error);
      toast({
        title: "載入失敗",
        description: error.message || "無法載入傳票資料",
        variant: "destructive",
      });
      // 如果載入失敗，回退到導航到 add-voucher 頁面
      navigate("/add-voucher", { state: { voucherId: voucher.id } });
    }
  };

  // 分錄操作函數
  const handleAddEditEntry = () => {
    const newEntry: VoucherEntry = {
      id: Date.now().toString(),
      project: editedVoucher?.project || "",
      accountCode: "",
      accountName: "",
      debit: 0,
      credit: 0,
      debitAmount: 0,
      creditAmount: 0,
      description: "",
      accountCodeOpen: false,
    };
    setEditEntries((prev) => [...prev, newEntry]);
    setHasUnsavedChanges(true);
  };

  const handleDeleteEditEntry = (id: string) => {
    setEditEntries((prev) => prev.filter((entry) => entry.id !== id));
    setHasUnsavedChanges(true);
  };

  const toggleAccountCodePopover = (id: string, isOpen: boolean) => {
    setEditEntries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, accountCodeOpen: isOpen } : entry
      )
    );
  };

  const handleEditEntryChange = (id: string, field: keyof VoucherEntry | Record<string, any>, value?: any) => {
    setEditEntries((prevEntries) =>
      prevEntries.map((entry) => {
        if (entry.id === id) {
          if (typeof field === "object") {
            return { ...entry, ...field };
          }
          
          if (field === "accountCode") {
            // 從 accountSubjectsList 查找（完整列表，有 id）
            let account = accountSubjectsList.find((acc) => acc.code === value || acc.fullcode === value);
            if (!account) {
              // 如果找不到，再從硬編碼的 accountSubjects 查找（僅用於顯示）
              const hardcodedAccount = accountSubjects.find((acc) => acc.code === value);
              if (hardcodedAccount) {
                return {
                  ...entry,
                  accountCode: value as string,
                  accountName: hardcodedAccount.name || "",
                  accountCodeOpen: false, // 選擇後關閉 Popover
                };
              }
            }
            return {
              ...entry,
              accountCode: value as string,
              accountName: account?.name || "",
              accountId: account?.id || entry.accountId || "",
              accountCodeOpen: false, // 選擇後關閉 Popover
            };
          }
          if (field === "project") {
            // 當專案變更時，更新 projectId
            const selectedProject = projectsList.find((p) => p.name === value);
            return {
              ...entry,
              project: value,
              projectId: selectedProject?.id || entry.projectId || "",
            };
          }
          return { ...entry, [field]: value };
        }
        return entry;
      })
    );
    setHasUnsavedChanges(true);
  };

  const handleDelete = (voucher: Voucher) => {
    setSelectedVoucher(voucher);
    setDeleteDialogOpen(true);
  };

  const handleReview = (voucher: Voucher) => {
    setSelectedVoucher(voucher);
    
    // 根據已保存的審核時間來判斷審核狀態
    // 如果 accountantReviewTime 有值，表示會計審核已完成
    const hasAccountantReview = !!voucher.accountantReviewTime;
    // 如果 supervisorReviewTime 有值，表示主管審核已完成
    const hasSupervisorReview = !!voucher.supervisorReviewTime;
    
    // 根據審核時間來設置審核狀態
    setAccountantApproved(hasAccountantReview);
    setSupervisorApproved(hasSupervisorReview);
    
    // 使用審核時間欄位（accountantReviewTime、supervisorReviewTime）
    // 如果傳票有審核時間，使用對應的審核時間
    setAccountantReviewTime(voucher.accountantReviewTime || null);
    setSupervisorReviewTime(voucher.supervisorReviewTime || null);
    
    setReviewDialogOpen(true);
  };

  const handleAccountantApprove = () => {
    setAccountantApproved(true);
    setAccountantReviewTime(new Date().toISOString());
  };

  const handleSupervisorApprove = () => {
    setSupervisorApproved(true);
    setSupervisorReviewTime(new Date().toISOString());
  };

  const handleSaveReview = async () => {
    if (!selectedVoucher) return;

    // 至少需要會計人員審核才能儲存
    if (!accountantApproved) {
      toast({
        title: "請完成審核",
        description: "請先點選會計人員的審核按鈕",
        variant: "destructive",
      });
      return;
    }

    try {
      // 如果兩個都審核通過，狀態更新為「審核通過」
      // 如果只有會計人員審核，狀態保持「審核中」
      const newStatus = (accountantApproved && supervisorApproved) ? "審核通過" : "審核中";
      
      // 構建更新資料，包含審核人員資訊和審核時間
      const updateData: any = {
        status: newStatus,
      };

      // 如果會計人員已審核，更新會計人員欄位和審核時間
      if (accountantApproved) {
        // 如果有會計人員資訊，更新會計人員欄位
        if (selectedVoucher.accountant) {
          updateData.accountant = selectedVoucher.accountant;
        }
        // 保存審核時間：如果當前有審核時間（剛點擊審核按鈕），使用當前時間；如果已有保存的審核時間，保留原有時間
        if (accountantReviewTime) {
          updateData.accountantReviewTime = accountantReviewTime;
        } else if (selectedVoucher.accountantReviewTime) {
          updateData.accountantReviewTime = selectedVoucher.accountantReviewTime;
        }
      }

      // 如果主管已審核，更新主管欄位和審核時間
      if (supervisorApproved) {
        // 如果有主管資訊，更新主管欄位
        if (selectedVoucher.supervisor) {
          updateData.supervisor = selectedVoucher.supervisor;
        }
        // 保存審核時間：如果當前有審核時間（剛點擊審核按鈕），使用當前時間；如果已有保存的審核時間，保留原有時間
        if (supervisorReviewTime) {
          updateData.supervisorReviewTime = supervisorReviewTime;
        } else if (selectedVoucher.supervisorReviewTime) {
          updateData.supervisorReviewTime = selectedVoucher.supervisorReviewTime;
        }
      }

      // 更新資料庫中的傳票狀態
      const response = await voucherService.updateVoucher(selectedVoucher.id, updateData);
      
      if (response.success) {
        // 更新前端狀態，包含審核時間
        setVouchers(vouchers.map((v) => 
          v.id === selectedVoucher.id 
            ? { 
                ...v, 
                status: newStatus as VoucherStatus,
                accountant: accountantApproved && selectedVoucher.accountant ? selectedVoucher.accountant : v.accountant,
                supervisor: supervisorApproved && selectedVoucher.supervisor ? selectedVoucher.supervisor : v.supervisor,
                accountantReviewTime: accountantApproved && accountantReviewTime ? accountantReviewTime : v.accountantReviewTime,
                supervisorReviewTime: supervisorApproved && supervisorReviewTime ? supervisorReviewTime : v.supervisorReviewTime,
              }
            : v
        ));
        toast({
          title: "儲存成功",
          description: supervisorApproved 
            ? `傳票 ${selectedVoucher.serialNumber} 已審核通過`
            : `傳票 ${selectedVoucher.serialNumber} 會計人員已審核，等待主管審核`,
        });
        setReviewDialogOpen(false);
        setSelectedVoucher(null);
        setAccountantApproved(false);
        setSupervisorApproved(false);
        setAccountantReviewTime(null);
        setSupervisorReviewTime(null);
        setRejectReason("");
        // 重新載入列表以確保資料同步
        loadVouchers();
      } else {
        throw new Error(response.message || '更新失敗');
      }
    } catch (error: any) {
      console.error("審核傳票失敗:", error);
      toast({
        title: "儲存失敗",
        description: error.message || "無法更新傳票狀態",
        variant: "destructive",
      });
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      toast({
        title: "請輸入退回原因",
        description: "退回原因不能為空",
        variant: "destructive",
      });
      return;
    }

    if (selectedVoucher) {
      try {
        // 更新資料庫中的傳票狀態
        const response = await voucherService.updateVoucher(selectedVoucher.id, {
          status: "已退回",
          remarks: rejectReason, // 將退回原因存入備註
        });
        
        if (response.success) {
          // 更新前端狀態
          setVouchers(vouchers.map((v) => 
            v.id === selectedVoucher.id 
              ? { ...v, status: "已退回" as VoucherStatus }
              : v
          ));
          toast({
            title: "已退回傳票",
            description: `傳票 ${selectedVoucher.serialNumber} 已退回，原因：${rejectReason}`,
          });
          setReviewDialogOpen(false);
          setSelectedVoucher(null);
          setAccountantApproved(false);
          setSupervisorApproved(false);
          setRejectReason("");
          // 重新載入列表以確保資料同步
          loadVouchers();
        } else {
          throw new Error(response.message || '更新失敗');
        }
      } catch (error: any) {
        console.error("退回傳票失敗:", error);
        toast({
          title: "退回失敗",
          description: error.message || "無法更新傳票狀態",
          variant: "destructive",
        });
      }
    }
  };

  const handleExportToGovernment = () => {
    if (selectedVouchers.length === 0) {
      toast({
        title: "請選擇傳票",
        description: "請至少選擇一個審核通過的傳票進行匯出",
        variant: "destructive",
      });
      return;
    }

    const selectedData = vouchers.filter((v) => selectedVouchers.includes(v.id));
    const approvedVouchers = selectedData.filter((v) => v.status === "審核通過");

    if (approvedVouchers.length === 0) {
      toast({
        title: "無可匯出傳票",
        description: "請選擇狀態為「審核通過」的傳票",
        variant: "destructive",
      });
      return;
    }

    // 更新狀態為已過帳並產生傳票編號
    setVouchers(vouchers.map((v) => {
      if (approvedVouchers.find((av) => av.id === v.id)) {
        return { 
          ...v, 
          status: "已過帳" as VoucherStatus, 
          voucherNumber: `V${v.serialNumber}` 
        };
      }
      return v;
    }));

    toast({
      title: "匯出成功",
      description: `已匯出 ${approvedVouchers.length} 個傳票至財政部`,
    });

    setSelectedVouchers([]);
  };

  const confirmDelete = async () => {
    if (selectedVoucher) {
      try {
        const response = await voucherService.deleteVoucher(selectedVoucher.id);
        if (response.success) {
          toast({
            title: "已刪除",
            description: `傳票 ${selectedVoucher.serialNumber} 已被刪除`,
          });
          setDeleteDialogOpen(false);
          setSelectedVoucher(null);
          // 重新載入列表
          loadVouchers();
        } else {
          throw new Error(response.message || '刪除失敗');
        }
      } catch (error: any) {
        console.error("刪除傳票失敗:", error);
        toast({
          title: "刪除失敗",
          description: error.message || "無法刪除傳票",
          variant: "destructive",
        });
      }
    }
  };

  const handleEditFieldChange = (field: keyof Voucher | Record<string, any>, value?: any) => {
    if (editedVoucher) {
      if (typeof field === "object") {
        setEditedVoucher((prev) => prev ? { ...prev, ...field } : null);
      } else {
        setEditedVoucher((prev) => prev ? { ...prev, [field]: value } : null);
      }
      setHasUnsavedChanges(true);
    }
  };

  const handleSaveEdit = async (isDraft: boolean) => {
    if (editedVoucher) {
      // 確認按鈕時需驗證：有分錄且借貸平衡
      if (!isDraft) {
        // 驗證是否有分錄
        if (editEntries.length === 0) {
          toast({
            title: "儲存失敗",
            description: "請至少新增一筆分錄",
            variant: "destructive",
          });
          return;
        }

        // 驗證借貸平衡
        const totalDebit = editEntries.reduce((sum, e) => sum + (e.debitAmount || e.debit || 0), 0);
        const totalCredit = editEntries.reduce((sum, e) => sum + (e.creditAmount || e.credit || 0), 0);
        
        if (totalDebit !== totalCredit) {
          toast({
            title: "借貸不平衡",
            description: `借方金額 ${totalDebit.toLocaleString()} 與貸方金額 ${totalCredit.toLocaleString()} 不相等`,
            variant: "destructive",
          });
          return;
        }

        // 驗證借貸金額不可都為0
        if (totalDebit === 0 && totalCredit === 0) {
          toast({
            title: "儲存失敗",
            description: "分錄金額不可全為零",
            variant: "destructive",
          });
          return;
        }
      }
      
      try {
        const totalDebit = editEntries.reduce((sum, e) => sum + (e.debitAmount || e.debit || 0), 0);
        
        // 確保每個分錄都有正確的 accountId 和 projectId
        const entriesWithIds = editEntries.map(e => {
          // 如果沒有 accountId 但有 accountCode，從 accountSubjectsList 查找
          let accountId = e.accountId;
          if (!accountId && e.accountCode) {
            const account = accountSubjectsList.find(acc => 
              acc.code === e.accountCode || acc.fullcode === e.accountCode
            );
            if (account) {
              accountId = account.id;
            }
          }
          
          // 如果沒有 projectId 但有 project，從 projectsList 查找
          let projectId = e.projectId;
          if (!projectId && e.project) {
            const project = projectsList.find(p => p.name === e.project);
            if (project) {
              projectId = project.id;
            }
          }
          
          // 確保 accountCode 使用 fullcode（如果有的話）
          let accountCode = e.accountCode;
          if (accountId) {
            const account = accountSubjectsList.find(acc => acc.id === accountId);
            if (account) {
              accountCode = account.fullcode || account.code || accountCode;
            }
          }
          
          return {
            ...e,
            accountId: accountId,
            accountCode: accountCode, // 明確包含科目代號（使用 fullcode）
            accountName: e.accountName, // 明確包含科目名稱
            project: e.project, // 明確包含專案
            projectId: projectId, // 明確包含專案ID
            debit: e.debitAmount || e.debit || 0,
            credit: e.creditAmount || e.credit || 0,
          };
        });
        
        const updatedVoucher = {
          ...editedVoucher,
          status: isDraft ? "草稿" : "審核中", // 草稿按鈕存為草稿，確認按鈕存為審核中
          amount: totalDebit,
          remarks: editedVoucher.description || editedVoucher.remarks,
          description: editedVoucher.description || editedVoucher.remarks,
          entries: entriesWithIds,
          // 如果是編輯模式重新儲存（特別是從已退回狀態），清空審核時間以重新審核
          accountantReviewTime: null,
          supervisorReviewTime: null,
        };
        
        const response = await voucherService.updateVoucher(editedVoucher.id, updatedVoucher);
        if (response.success) {
          toast({
            title: isDraft ? "暫存成功" : "儲存成功",
            description: `傳票 ${editedVoucher.serialNumber} 已${isDraft ? "暫存為草稿" : "儲存為審核中"}`,
          });
          setEditDialogOpen(false);
          setHasUnsavedChanges(false);
          setEditedVoucher(null);
          setEditEntries([]);
          // 重新載入列表
          loadVouchers();
        } else {
          throw new Error(response.message || '更新失敗');
        }
      } catch (error: any) {
        console.error("更新傳票失敗:", error);
        toast({
          title: "更新失敗",
          description: error.message || "無法更新傳票",
          variant: "destructive",
        });
      }
    }
  };

  const handleCloseEditDialog = () => {
    if (hasUnsavedChanges) {
      setUnsavedChangesDialogOpen(true);
    } else {
      setEditDialogOpen(false);
      setEditedVoucher(null);
      setSelectedVoucher(null);
      setEditEntries([]);
    }
  };

  const confirmCloseWithoutSaving = () => {
    setEditDialogOpen(false);
    setUnsavedChangesDialogOpen(false);
    setHasUnsavedChanges(false);
    setEditedVoucher(null);
    setSelectedVoucher(null);
    setEditEntries([]);
  };

  const handleExportExcel = () => {
    if (selectedVouchers.length === 0) {
      toast({
        title: "請選擇傳票",
        description: "請至少選擇一個傳票進行匯出",
        variant: "destructive",
      });
      return;
    }

    const selectedData = vouchers.filter((v) => selectedVouchers.includes(v.id));
    const exportData = selectedData.map((v) => ({
      流水編號: v.serialNumber,
      傳票編號: v.status === "已過帳" ? v.voucherNumber : "-",
      傳票日期: v.date,
      專案: v.project,
      金額: v.amount,
      交易摘要: v.description,
      狀態: v.status,
      來源: v.source || "-",
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "傳票");
    XLSX.writeFile(wb, `傳票匯出_${new Date().toLocaleDateString()}.xlsx`);

    toast({
      title: "匯出成功",
      description: `已匯出 ${selectedVouchers.length} 個傳票`,
    });
  };


  const [perPage, setPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);

  // 計算分頁
  const itemsPerPage = parseInt(perPage, 10);
  const totalPages = Math.ceil(filteredVouchers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedVouchers = filteredVouchers.slice(startIndex, endIndex);

  // 當每頁筆數改變時，重置到第一頁
  useEffect(() => {
    setCurrentPage(1);
  }, [perPage, filteredVouchers.length]);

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
              <h1 className="text-2xl font-semibold text-foreground">傳票管理</h1>
              <p className="text-muted-foreground mt-1">管理和查看所有傳票記錄</p>
            </div>
            <div className="flex gap-3 flex-wrap">
              <Button onClick={() => navigate("/add-voucher")}>
                <Plus className="mr-2 h-4 w-4" />
                新增
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="secondary">
                    匯出 <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-background z-50">
                  <DropdownMenuItem onClick={handleExportToGovernment}>
                    匯出至財政部
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportExcel}>
                    匯出Excel
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* 篩選區塊 */}
          <div className="w-full bg-card border border-border rounded-lg p-4">
            <div className="flex flex-col gap-2">
              <div className="flex gap-3 items-center">
                <Select value={searchField} onValueChange={setSearchField}>
                  <SelectTrigger className="w-[140px] border-2">
                    <SelectValue placeholder="搜尋欄位" />
                  </SelectTrigger>
                  <SelectContent className="bg-background z-50">
                    <SelectItem value="all">全選</SelectItem>
                    <SelectItem value="serialNumber">流水編號</SelectItem>
                    <SelectItem value="voucherNumber">傳票編號</SelectItem>
                    <SelectItem value="project">專案</SelectItem>
                    <SelectItem value="description">交易摘要</SelectItem>
                  </SelectContent>
                </Select>
                <div className="relative w-[300px]">
                  <Input
                    placeholder="請輸入搜尋條件..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-background border-2 pr-20"
                  />
                  <div className="absolute right-0 top-0 h-full flex items-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-full px-3 hover:bg-transparent"
                      onClick={() => {
                        const maxFilters = 2;
                        if (filters.length < maxFilters) {
                          setFilters([...filters, { id: Date.now(), field: "serialNumber", value: "" }]);
                        } else {
                          toast({
                            title: "已達上限",
                            description: "篩選條件數量已達上限",
                            variant: "destructive",
                          });
                        }
                      }}
                      disabled={filters.length >= 2}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                    <Popover open={datePopoverOpen} onOpenChange={setDatePopoverOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className={cn(
                            "h-full px-3 hover:bg-transparent",
                            (dateRange.from || dateRange.to) && "text-primary"
                          )}
                          onClick={() => {
                            setTempDateRange(dateRange);
                            setDatePopoverOpen(true);
                          }}
                        >
                          <CalendarIcon className="h-4 w-4" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 bg-background z-50" align="end">
                        <div className="p-3 space-y-3 pointer-events-auto">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium">選擇日期區間</p>
                            {(tempDateRange.from || tempDateRange.to) && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-auto p-1"
                                onClick={() => setTempDateRange({ from: undefined, to: undefined })}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                          <Calendar
                            mode="range"
                            selected={{ from: tempDateRange.from, to: tempDateRange.to }}
                            onSelect={(range) => {
                              setTempDateRange({
                                from: range?.from,
                                to: range?.to,
                              });
                            }}
                            numberOfMonths={2}
                            className="pointer-events-auto"
                          />
                          {(tempDateRange.from || tempDateRange.to) && (
                            <div className="text-xs text-muted-foreground border-t pt-2">
                              {tempDateRange.from && format(tempDateRange.from, "yyyy-MM-dd")}
                              {tempDateRange.from && tempDateRange.to && " ~ "}
                              {tempDateRange.to && format(tempDateRange.to, "yyyy-MM-dd")}
                            </div>
                          )}
                          <div className="border-t pt-2">
                            <Button
                              className="w-full"
                              onClick={() => {
                                setDateRange(tempDateRange);
                                setDatePopoverOpen(false);
                              }}
                            >
                              套用
                            </Button>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px] border-2">
                    <SelectValue placeholder="狀態" />
                  </SelectTrigger>
                  <SelectContent className="bg-background z-50">
                    <SelectItem value="all">全部狀態</SelectItem>
                    <SelectItem value="草稿">草稿</SelectItem>
                    <SelectItem value="審核中">審核中</SelectItem>
                    <SelectItem value="審核通過">審核通過</SelectItem>
                    <SelectItem value="已過帳">已過帳</SelectItem>
                    <SelectItem value="已退回">已退回</SelectItem>
                  </SelectContent>
                </Select>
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
              {/* 額外篩選條件 */}
              {filters.map((filter) => (
                <div key={filter.id} className="flex items-center gap-3">
                  <Select
                    value={filter.field}
                    onValueChange={(value) => {
                      setFilters(filters.map(f => f.id === filter.id ? { ...f, field: value } : f));
                    }}
                  >
                    <SelectTrigger className="w-[140px] border-2">
                      <SelectValue placeholder="搜尋欄位" />
                    </SelectTrigger>
                    <SelectContent className="bg-background z-50">
                      <SelectItem value="serialNumber">流水編號</SelectItem>
                      <SelectItem value="voucherNumber">傳票編號</SelectItem>
                      <SelectItem value="project">專案</SelectItem>
                      <SelectItem value="description">交易摘要</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="relative w-[300px]">
                    <Input
                      placeholder="請輸入搜尋條件..."
                      value={filter.value}
                      onChange={(e) => {
                        setFilters(filters.map(f => f.id === filter.id ? { ...f, value: e.target.value } : f));
                      }}
                      className="bg-background border-2 pr-10"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setFilters(filters.filter(f => f.id !== filter.id))}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 表格區塊 */}
          <Card className="w-full overflow-hidden">
            <CardContent className="p-6 overflow-x-auto">
                <Table className="min-w-max">
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                       <TableHead className="w-[50px]">
                         <Checkbox
                           checked={
                             filteredVouchers.length > 0 &&
                             selectedVouchers.length === filteredVouchers.length
                           }
                           onCheckedChange={handleSelectAll}
                         />
                       </TableHead>
                        <TableHead className="w-[120px] whitespace-nowrap">操作</TableHead>
                        <TableHead className="min-w-[140px]">
                          <Button
                            variant="ghost"
                            onClick={() => handleSort("serialNumber")}
                            className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                          >
                            流水編號
                            {getSortIcon("serialNumber")}
                          </Button>
                        </TableHead>
                        <TableHead className="min-w-[140px]">
                          <Button
                            variant="ghost"
                            onClick={() => handleSort("voucherNumber")}
                            className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                          >
                            傳票編號
                            {getSortIcon("voucherNumber")}
                          </Button>
                        </TableHead>
                        <TableHead className="min-w-[140px]">
                          <Button
                            variant="ghost"
                            onClick={() => handleSort("project")}
                            className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                          >
                            專案
                            {getSortIcon("project")}
                          </Button>
                        </TableHead>
                        <TableHead className="min-w-[140px]">
                          <Button
                            variant="ghost"
                            onClick={() => handleSort("date")}
                            className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                          >
                            傳票日期
                            {getSortIcon("date")}
                          </Button>
                        </TableHead>
                        <TableHead className="min-w-[140px] text-right">
                          <Button
                            variant="ghost"
                            onClick={() => handleSort("amount")}
                            className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                          >
                            金額
                            {getSortIcon("amount")}
                          </Button>
                        </TableHead>
                        <TableHead className="min-w-[200px]">
                          <Button
                            variant="ghost"
                            onClick={() => handleSort("description")}
                            className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                          >
                            交易摘要
                            {getSortIcon("description")}
                          </Button>
                        </TableHead>
                        <TableHead className="min-w-[120px]">
                          <Button
                            variant="ghost"
                            onClick={() => handleSort("status")}
                            className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                          >
                            狀態
                            {getSortIcon("status")}
                          </Button>
                        </TableHead>
                        <TableHead className="min-w-[140px]">
                          <Button
                            variant="ghost"
                            onClick={() => handleSort("source")}
                            className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                          >
                            來源
                            {getSortIcon("source")}
                          </Button>
                        </TableHead>
                     </TableRow>
                  </TableHeader>
                  <TableBody>
                     {loading ? (
                       <TableRow>
                         <TableCell colSpan={10} className="text-center text-muted-foreground py-8">
                           載入中...
                         </TableCell>
                       </TableRow>
                     ) : filteredVouchers.length === 0 ? (
                       <TableRow>
                         <TableCell colSpan={10} className="text-center text-muted-foreground py-8">
                           沒有找到符合條件的傳票
                         </TableCell>
                       </TableRow>
                    ) : (
                      paginatedVouchers.map((voucher) => (
                        <TableRow key={voucher.id} className="hover:bg-muted/30">
                          <TableCell>
                            <Checkbox
                              checked={selectedVouchers.includes(voucher.id)}
                              onCheckedChange={(checked) =>
                                handleSelectVoucher(voucher.id, checked as boolean)
                              }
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
                                disabled={voucher.status === "審核中" || voucher.status === "已過帳" || voucher.source === "拋轉傳票" || voucher.source === "支票轉入"}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={() => handleDelete(voucher)}
                                disabled={voucher.status === "審核中" || voucher.status === "已過帳" || voucher.source === "拋轉傳票" || voucher.source === "支票轉入"}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleReview(voucher)}
                                disabled={voucher.status !== "審核中"}
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </Button>
                            </div>
                           </TableCell>
                           <TableCell className="font-medium">{voucher.serialNumber}</TableCell>
                           <TableCell className="font-medium">
                             {voucher.status === "已過帳" ? voucher.voucherNumber : "-"}
                           </TableCell>
                           <TableCell>{voucher.project || voucher.projectName || '-'}</TableCell>
                          <TableCell>{formatDateOnly(voucher.date)}</TableCell>
                          <TableCell className="text-right">
                            {(voucher.amount || 0).toLocaleString()}
                          </TableCell>
                          <TableCell>{voucher.description || voucher.remarks || '-'}</TableCell>
                          <TableCell>
                            <Badge variant={getStatusBadgeVariant(voucher.status)} className={getStatusBadgeClass(voucher.status)}>
                              {voucher.status}
                            </Badge>
                          </TableCell>
                          <TableCell>{voucher.source || "-"}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
            </CardContent>
            {/* 分頁控制 */}
            {!loading && filteredVouchers.length > 0 && (
              <div className="px-6 pb-6 border-t">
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
          </Card>
        </div>
      </div>

      {/* 檢視對話框 */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-[1200px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>檢視傳票</DialogTitle>
            <DialogDescription className="sr-only">檢視傳票的詳細資訊</DialogDescription>
          </DialogHeader>
          {selectedVoucher && (
            <div className="space-y-6">
              {/* 表頭資訊 */}
              <Card>
                <CardContent className="p-6 space-y-3">
                  {/* 第一行 */}
                  <div className="flex gap-3 items-end">
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">流水編號</Label>
                      <Input value={selectedVoucher.serialNumber} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">傳票編號</Label>
                      <Input value={selectedVoucher.status === "已過帳" ? selectedVoucher.voucherNumber : "-"} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">傳票日期</Label>
                      <Input value={formatDateOnly(selectedVoucher.date)} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">傳票狀態</Label>
                      <Input value={selectedVoucher.status} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">來源</Label>
                      <Input value={selectedVoucher.source || "-"} disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>

                  {/* 第二行 */}
                  <div className="flex gap-3 items-end">
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">專案</Label>
                      <Input value={selectedVoucher.project || ""} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">公司/廠商</Label>
                      <Input 
                        value={
                          selectedVoucher.projectId 
                            ? (projectsList.find(p => p.id === selectedVoucher.projectId)?.company || "")
                            : (selectedVoucher.project 
                                ? (projectsList.find(p => p.name === selectedVoucher.project)?.company || "")
                                : "")
                        } 
                        disabled 
                        className="bg-muted border-2 h-9" 
                      />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">附件</Label>
                      <Input value="" disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>

                  {/* 第三行 */}
                  <div className="flex gap-3 items-end">
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">交易摘要</Label>
                      <Input value={selectedVoucher.description} disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 分錄表格 */}
              <Card>
                <CardContent className="p-6">
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/50">
                          <TableHead className="w-12">NO</TableHead>
                          <TableHead>專案</TableHead>
                          <TableHead>科目代號</TableHead>
                          <TableHead>科目名稱</TableHead>
                          <TableHead className="text-right">借方金額</TableHead>
                          <TableHead className="text-right">貸方金額</TableHead>
                          <TableHead>交易摘要</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(selectedVoucher.entries && selectedVoucher.entries.length > 0) ? (
                          selectedVoucher.entries.map((entry, index) => (
                            <TableRow key={entry.id}>
                              <TableCell>{index + 1}</TableCell>
                              <TableCell>{entry.project}</TableCell>
                              <TableCell>{entry.accountCode || "-"}</TableCell>
                              <TableCell>{entry.accountName || "-"}</TableCell>
                              <TableCell className="text-right">{entry.debitAmount.toLocaleString()}</TableCell>
                              <TableCell className="text-right">{entry.creditAmount.toLocaleString()}</TableCell>
                              <TableCell>{entry.description}</TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell>1</TableCell>
                            <TableCell>{selectedVoucher.project}</TableCell>
                            <TableCell>-</TableCell>
                            <TableCell>-</TableCell>
                            <TableCell className="text-right">{selectedVoucher.amount.toLocaleString()}</TableCell>
                            <TableCell className="text-right">0</TableCell>
                            <TableCell>{selectedVoucher.description}</TableCell>
                          </TableRow>
                        )}
                        <TableRow className="bg-muted/30 font-semibold">
                          <TableCell colSpan={4} className="text-right">合計</TableCell>
                          <TableCell className="text-right">
                            {(selectedVoucher.entries?.reduce((sum, e) => sum + e.debitAmount, 0) || selectedVoucher.amount).toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right">
                            {(selectedVoucher.entries?.reduce((sum, e) => sum + e.creditAmount, 0) || selectedVoucher.amount).toLocaleString()}
                          </TableCell>
                          <TableCell></TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              {/* 審核資訊 */}
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <Label className="text-sm">會計人員</Label>
                        <Input 
                          value={
                            selectedVoucher.accountant 
                              ? (usersList.find(u => u.username === selectedVoucher.accountant || u.userCode === selectedVoucher.accountant) 
                                  ? selectedVoucher.accountant 
                                  : `${selectedVoucher.accountant} (不在人員檔)`)
                              : ""
                          } 
                          disabled 
                          className="bg-muted border-2 h-9" 
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-sm">覆核時間</Label>
                        <Input 
                          value={
                            selectedVoucher.accountantReviewTime 
                              ? new Date(selectedVoucher.accountantReviewTime).toLocaleString('zh-TW', { 
                                  year: 'numeric', 
                                  month: '2-digit', 
                                  day: '2-digit', 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })
                              : ""
                          } 
                          disabled 
                          className="bg-muted border-2 h-9" 
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <Label className="text-sm">主管人員</Label>
                        <Input 
                          value={
                            selectedVoucher.supervisor 
                              ? (usersList.find(u => u.username === selectedVoucher.supervisor || u.userCode === selectedVoucher.supervisor) 
                                  ? selectedVoucher.supervisor 
                                  : `${selectedVoucher.supervisor} (不在人員檔)`)
                              : ""
                          } 
                          disabled 
                          className="bg-muted border-2 h-9" 
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-sm">覆核時間</Label>
                        <Input 
                          value={
                            selectedVoucher.supervisorReviewTime 
                              ? new Date(selectedVoucher.supervisorReviewTime).toLocaleString('zh-TW', { 
                                  year: 'numeric', 
                                  month: '2-digit', 
                                  day: '2-digit', 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })
                              : ""
                          } 
                          disabled 
                          className="bg-muted border-2 h-9" 
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <Label className="text-sm">建立人員</Label>
                        <Input 
                          value={
                            selectedVoucher.createdBy 
                              ? (usersList.find(u => u.username === selectedVoucher.createdBy || u.userCode === selectedVoucher.createdBy) 
                                  ? selectedVoucher.createdBy 
                                  : `${selectedVoucher.createdBy} (不在人員檔)`)
                              : ""
                          } 
                          disabled 
                          className="bg-muted border-2 h-9" 
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-sm">建立時間</Label>
                        <Input 
                          value={
                            selectedVoucher.createdAt 
                              ? new Date(selectedVoucher.createdAt).toLocaleString('zh-TW', { 
                                  year: 'numeric', 
                                  month: '2-digit', 
                                  day: '2-digit', 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })
                              : ""
                          } 
                          disabled 
                          className="bg-muted border-2 h-9" 
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          <DialogFooter className="justify-center sm:justify-center">
            <Button variant="secondary" onClick={() => setViewDialogOpen(false)}>
              關閉
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 編輯對話框 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent 
          className="max-w-[1200px] max-h-[90vh] overflow-y-auto"
          onInteractOutside={(e) => {
            if (hasUnsavedChanges) {
              e.preventDefault();
              setUnsavedChangesDialogOpen(true);
            }
          }}
          onEscapeKeyDown={(e) => {
            if (hasUnsavedChanges) {
              e.preventDefault();
              setUnsavedChangesDialogOpen(true);
            }
          }}
        >
          <DialogHeader>
            <DialogTitle>編輯傳票</DialogTitle>
            <DialogDescription className="sr-only">編輯傳票的詳細資訊</DialogDescription>
          </DialogHeader>
          {editedVoucher && (
            <div className="space-y-6">
              {/* 表頭資訊 */}
              <Card>
                <CardContent className="p-6 space-y-3">
                  {/* 第一行 */}
                  <div className="flex gap-3 items-end">
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">流水編號</Label>
                      <Input
                        value={editedVoucher.serialNumber}
                        disabled
                        className="bg-muted border-2 h-9"
                      />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">傳票編號</Label>
                      <Input
                        value={editedVoucher.status === "已過帳" ? editedVoucher.voucherNumber : "-"}
                        disabled={editedVoucher.status !== "已過帳"}
                        onChange={(e) => handleEditFieldChange("voucherNumber", e.target.value)}
                        className={editedVoucher.status === "已過帳" ? "border-2 h-9" : "bg-muted border-2 h-9"}
                      />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">傳票日期</Label>
                      <Input
                        type="date"
                        value={formatDateOnly(editedVoucher.date)}
                        onChange={(e) => handleEditFieldChange("date", e.target.value)}
                        className="border-2 h-9"
                      />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">傳票狀態</Label>
                      <Input value={editedVoucher.status} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">來源</Label>
                      <Input value={editedVoucher.source || "-"} disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>

                  {/* 第二行 */}
                  <div className="flex gap-3 items-end">
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">專案</Label>
                      <Select
                        value={editedVoucher.project || editedVoucher.projectName || ""}
                        onValueChange={(value) => {
                          // 更新 project, projectName 和 projectId
                          const selectedProject = projectsList.find((p) => p.name === value);
                          handleEditFieldChange({
                            project: value,
                            projectName: value,
                            projectId: selectedProject?.id || editedVoucher.projectId,
                            // 同步更新會計人員與主管人員
                            accountant: selectedProject?.accountingManager || editedVoucher.accountant,
                            supervisor: selectedProject?.accountingSupervisor || editedVoucher.supervisor
                          });
                        }}
                      >
                        <SelectTrigger className="border-2 h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {projectsList.map((proj) => (
                            <SelectItem key={proj.id} value={proj.name}>
                              {proj.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">公司/廠商</Label>
                      <Input 
                        value={
                          editedVoucher.projectId 
                            ? (projectsList.find(p => p.id === editedVoucher.projectId)?.company || "")
                            : (editedVoucher.project 
                                ? (projectsList.find(p => p.name === editedVoucher.project)?.company || "")
                                : "")
                        } 
                        disabled 
                        className="bg-muted border-2 h-9" 
                      />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">附件</Label>
                      <Input value="" disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>

                  {/* 第三行 */}
                  <div className="flex gap-3 items-end">
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">交易摘要</Label>
                      <Input
                        value={editedVoucher.description || editedVoucher.remarks || ''}
                        onChange={(e) => {
                          handleEditFieldChange({ 
                            description: e.target.value, 
                            remarks: e.target.value 
                          });
                        }}
                        className="border-2 h-9"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 分錄表格 */}
              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">傳票分錄</h3>
                    <Button onClick={handleAddEditEntry} size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      新增分錄
                    </Button>
                  </div>
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/50">
                          <TableHead className="w-12">NO</TableHead>
                          <TableHead>專案</TableHead>
                          <TableHead>科目代號</TableHead>
                          <TableHead>科目名稱</TableHead>
                          <TableHead className="text-right">借方金額</TableHead>
                          <TableHead className="text-right">貸方金額</TableHead>
                          <TableHead>交易摘要</TableHead>
                          <TableHead className="w-[80px]">操作</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {editEntries.map((entry, index) => (
                          <TableRow key={entry.id}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell>
                              <Select
                                value={entry.project || entry.projectName || ""}
                                onValueChange={(value) => handleEditEntryChange(entry.id, "project", value)}
                              >
                                <SelectTrigger className="h-8 w-[140px]">
                                  <SelectValue placeholder="選擇專案" />
                                </SelectTrigger>
                                <SelectContent>
                                  {projectsList.map((proj) => (
                                    <SelectItem key={proj.id} value={proj.name}>
                                      {proj.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </TableCell>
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
                                      "w-24 h-8 justify-between",
                                      !entry.accountCode && "text-muted-foreground"
                                    )}
                                  >
                                    {entry.accountCode || "選擇"}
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
                                    <CommandInput placeholder="搜尋科目代號或名稱..." className="h-8" />
                                    <CommandList>
                                      <CommandEmpty>沒有找到科目</CommandEmpty>
                                      <CommandGroup>
                                        {accountSubjectsList.map((account) => (
                                          <CommandItem
                                            key={account.id || account.fullcode}
                                            value={`${account.fullcode} ${account.name}`}
                                            onSelect={() => handleEditEntryChange(entry.id, "accountCode", account.fullcode)}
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
                              <Input value={entry.accountName} disabled className="h-8 bg-muted w-[100px]" />
                            </TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                value={entry.debitAmount || entry.debit || ""}
                                onChange={(e) => {
                                  const value = parseFloat(e.target.value) || 0;
                                  handleEditEntryChange(entry.id, { debitAmount: value, debit: value });
                                }}
                                className="h-8 w-[100px] text-right"
                              />
                            </TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                value={entry.creditAmount || entry.credit || ""}
                                onChange={(e) => {
                                  const value = parseFloat(e.target.value) || 0;
                                  handleEditEntryChange(entry.id, { creditAmount: value, credit: value });
                                }}
                                className="h-8 w-[100px] text-right"
                              />
                            </TableCell>
                            <TableCell>
                              <Input
                                value={entry.description}
                                onChange={(e) => handleEditEntryChange(entry.id, "description", e.target.value)}
                                className="h-8 w-[120px]"
                              />
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={() => handleDeleteEditEntry(entry.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="bg-muted/30 font-semibold">
                          <TableCell colSpan={4} className="text-right">合計</TableCell>
                          <TableCell className="text-right">
                            {editEntries.reduce((sum, e) => sum + (e.debitAmount || e.debit || 0), 0).toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right">
                            {editEntries.reduce((sum, e) => sum + (e.creditAmount || e.credit || 0), 0).toLocaleString()}
                          </TableCell>
                          <TableCell colSpan={2}>
                            {editEntries.reduce((sum, e) => sum + (e.debitAmount || e.debit || 0), 0) !== editEntries.reduce((sum, e) => sum + (e.creditAmount || e.credit || 0), 0) && (
                              <span className="text-destructive text-sm">借貸不平衡</span>
                            )}
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              {/* 審核資訊 */}
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <Label className="text-sm">會計人員</Label>
                        <Input 
                          value={
                            editedVoucher.accountant 
                              ? (usersList.find(u => u.username === editedVoucher.accountant || u.userCode === editedVoucher.accountant) 
                                  ? editedVoucher.accountant 
                                  : `${editedVoucher.accountant} (不在人員檔)`)
                              : ""
                          } 
                          disabled 
                          className="bg-muted border-2 h-9" 
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-sm">覆核時間</Label>
                        <Input 
                          value={
                            editedVoucher.accountantReviewTime 
                              ? new Date(editedVoucher.accountantReviewTime).toLocaleString('zh-TW', { 
                                  year: 'numeric', 
                                  month: '2-digit', 
                                  day: '2-digit', 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })
                              : ""
                          } 
                          disabled 
                          className="bg-muted border-2 h-9" 
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <Label className="text-sm">主管人員</Label>
                        <Input 
                          value={
                            editedVoucher.supervisor 
                              ? (usersList.find(u => u.username === editedVoucher.supervisor || u.userCode === editedVoucher.supervisor) 
                                  ? editedVoucher.supervisor 
                                  : `${editedVoucher.supervisor} (不在人員檔)`)
                              : ""
                          } 
                          disabled 
                          className="bg-muted border-2 h-9" 
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-sm">覆核時間</Label>
                        <Input 
                          value={
                            editedVoucher.supervisorReviewTime 
                              ? new Date(editedVoucher.supervisorReviewTime).toLocaleString('zh-TW', { 
                                  year: 'numeric', 
                                  month: '2-digit', 
                                  day: '2-digit', 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })
                              : ""
                          } 
                          disabled 
                          className="bg-muted border-2 h-9" 
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <Label className="text-sm">建立人員</Label>
                        <Input 
                          value={
                            editedVoucher.createdBy 
                              ? (usersList.find(u => u.username === editedVoucher.createdBy || u.userCode === editedVoucher.createdBy) 
                                  ? editedVoucher.createdBy 
                                  : `${editedVoucher.createdBy} (不在人員檔)`)
                              : (localStorage.getItem("username") || localStorage.getItem("userCode") || "")
                          } 
                          disabled 
                          className="bg-muted border-2 h-9" 
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-sm">建立時間</Label>
                        <Input value="2025-01-15 09:00" disabled className="bg-muted border-2 h-9" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          <DialogFooter className="justify-center sm:justify-center">
            <Button variant="secondary" onClick={handleCloseEditDialog}>
              取消
            </Button>
            <Button onClick={() => handleSaveEdit(false)} className="px-8">
              確認
            </Button>
            <Button onClick={() => handleSaveEdit(true)} variant="secondary" className="px-8">
              暫存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 未儲存變更確認對話框 */}
      <AlertDialog open={unsavedChangesDialogOpen} onOpenChange={setUnsavedChangesDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>尚未儲存的變更</AlertDialogTitle>
            <AlertDialogDescription>
              您有尚未儲存的變更，確定要離開嗎？所有變更將會遺失。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setUnsavedChangesDialogOpen(false)}>
              繼續編輯
            </AlertDialogCancel>
            <AlertDialogAction onClick={confirmCloseWithoutSaving}>
              離開不儲存
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 刪除確認對話框 */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認刪除</AlertDialogTitle>
            <AlertDialogDescription>
              確定要刪除此傳票嗎？此操作無法復原。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>刪除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 審核對話框 */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="max-w-[1200px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>審核傳票</DialogTitle>
            <DialogDescription className="sr-only">審核傳票的詳細資訊</DialogDescription>
          </DialogHeader>
          {selectedVoucher && (
            <div className="space-y-6">
              {/* 表頭資訊 */}
              <Card>
                <CardContent className="p-6 space-y-3">
                  {/* 第一行 */}
                  <div className="flex gap-3 items-end">
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">流水編號</Label>
                      <Input value={selectedVoucher.serialNumber} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">傳票編號</Label>
                      <Input value={selectedVoucher.status === "已過帳" ? selectedVoucher.voucherNumber : "-"} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">傳票日期</Label>
                      <Input value={formatDateOnly(selectedVoucher.date)} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">傳票狀態</Label>
                      <Input value={selectedVoucher.status} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">來源</Label>
                      <Input value={selectedVoucher.source || "-"} disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>

                  {/* 第二行 */}
                  <div className="flex gap-3 items-end">
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">專案</Label>
                      <Input value={selectedVoucher.project || ""} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">公司/廠商</Label>
                      <Input 
                        value={
                          selectedVoucher.projectId 
                            ? (projectsList.find(p => p.id === selectedVoucher.projectId)?.company || "")
                            : (selectedVoucher.project 
                                ? (projectsList.find(p => p.name === selectedVoucher.project)?.company || "")
                                : "")
                        } 
                        disabled 
                        className="bg-muted border-2 h-9" 
                      />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">附件</Label>
                      <Input value="" disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>

                  {/* 第三行 */}
                  <div className="flex gap-3 items-end">
                    <div className="space-y-1 flex-1">
                      <Label className="text-sm">交易摘要</Label>
                      <Input value={selectedVoucher.description} disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 分錄表格 */}
              <Card>
                <CardContent className="p-6">
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/50">
                          <TableHead className="w-12">NO</TableHead>
                          <TableHead>專案</TableHead>
                          <TableHead>科目代號</TableHead>
                          <TableHead>科目名稱</TableHead>
                          <TableHead className="text-right">借方金額</TableHead>
                          <TableHead className="text-right">貸方金額</TableHead>
                          <TableHead>交易摘要</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(selectedVoucher.entries && selectedVoucher.entries.length > 0) ? (
                          selectedVoucher.entries.map((entry, index) => (
                            <TableRow key={entry.id}>
                              <TableCell>{index + 1}</TableCell>
                              <TableCell>{entry.project}</TableCell>
                              <TableCell>{entry.accountCode || "-"}</TableCell>
                              <TableCell>{entry.accountName || "-"}</TableCell>
                              <TableCell className="text-right">{entry.debitAmount.toLocaleString()}</TableCell>
                              <TableCell className="text-right">{entry.creditAmount.toLocaleString()}</TableCell>
                              <TableCell>{entry.description}</TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell>1</TableCell>
                            <TableCell>{selectedVoucher.project}</TableCell>
                            <TableCell>-</TableCell>
                            <TableCell>-</TableCell>
                            <TableCell className="text-right">{selectedVoucher.amount.toLocaleString()}</TableCell>
                            <TableCell className="text-right">0</TableCell>
                            <TableCell>{selectedVoucher.description}</TableCell>
                          </TableRow>
                        )}
                        <TableRow className="bg-muted/30 font-semibold">
                          <TableCell colSpan={4} className="text-right">合計</TableCell>
                          <TableCell className="text-right">
                            {(selectedVoucher.entries?.reduce((sum, e) => sum + e.debitAmount, 0) || selectedVoucher.amount).toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right">
                            {(selectedVoucher.entries?.reduce((sum, e) => sum + e.creditAmount, 0) || selectedVoucher.amount).toLocaleString()}
                          </TableCell>
                          <TableCell></TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              {/* 審核資訊 */}
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-3">
                    <div className="flex gap-6 items-end">
                      <Button 
                        onClick={handleAccountantApprove} 
                        disabled={accountantApproved || !!selectedVoucher.accountantReviewTime}
                        className="h-9 w-20 shrink-0"
                      >
                        審核
                      </Button>
                      <Button 
                        onClick={handleReject}
                        variant="destructive"
                        disabled={!!selectedVoucher.accountantReviewTime}
                        className="h-9 w-20 shrink-0"
                      >
                        退回
                      </Button>
                      <div className="grid grid-cols-2 gap-6 flex-1">
                        <div className="space-y-1">
                          <Label className="text-sm">會計人員</Label>
                          <Input 
                            value={
                              accountantApproved && selectedVoucher.accountant
                                ? (usersList.find(u => u.username === selectedVoucher.accountant || u.userCode === selectedVoucher.accountant) 
                                    ? selectedVoucher.accountant 
                                    : `${selectedVoucher.accountant} (不在人員檔)`)
                                : (selectedVoucher.accountant || "")
                            } 
                            disabled 
                            className="bg-muted border-2 h-9" 
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-sm">覆核時間</Label>
                          <Input 
                            value={accountantReviewTime ? new Date(accountantReviewTime).toLocaleString('zh-TW', { 
                              year: 'numeric', 
                              month: '2-digit', 
                              day: '2-digit', 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            }) : ""} 
                            disabled 
                            className="bg-muted border-2 h-9" 
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-6 items-end">
                      <Button 
                        onClick={handleSupervisorApprove}
                        disabled={supervisorApproved || !!selectedVoucher.supervisorReviewTime || (!accountantApproved && !selectedVoucher.accountantReviewTime)}
                        className="h-9 w-20 shrink-0"
                      >
                        審核
                      </Button>
                      <Button 
                        onClick={handleReject}
                        variant="destructive"
                        disabled={!accountantApproved && !selectedVoucher.accountantReviewTime}
                        className="h-9 w-20 shrink-0"
                      >
                        退回
                      </Button>
                      <div className="grid grid-cols-2 gap-6 flex-1">
                        <div className="space-y-1">
                          <Label className="text-sm">主管人員</Label>
                          <Input 
                            value={
                              supervisorApproved && selectedVoucher.supervisor
                                ? (usersList.find(u => u.username === selectedVoucher.supervisor || u.userCode === selectedVoucher.supervisor) 
                                    ? selectedVoucher.supervisor 
                                    : `${selectedVoucher.supervisor} (不在人員檔)`)
                                : (selectedVoucher.supervisor || "")
                            } 
                            disabled 
                            className="bg-muted border-2 h-9" 
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-sm">覆核時間</Label>
                          <Input 
                            value={supervisorReviewTime ? new Date(supervisorReviewTime).toLocaleString('zh-TW', { 
                              year: 'numeric', 
                              month: '2-digit', 
                              day: '2-digit', 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            }) : ""} 
                            disabled 
                            className="bg-muted border-2 h-9" 
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-6 items-end">
                      <div className="w-40 shrink-0"></div>
                      <div className="grid grid-cols-2 gap-6 flex-1">
                        <div className="space-y-1">
                          <Label className="text-sm">建立人員</Label>
                          <Input 
                            value={
                              selectedVoucher.createdBy 
                                ? (usersList.find(u => u.username === selectedVoucher.createdBy || u.userCode === selectedVoucher.createdBy) 
                                    ? selectedVoucher.createdBy 
                                    : `${selectedVoucher.createdBy} (不在人員檔)`)
                                : ""
                            } 
                            disabled 
                            className="bg-muted border-2 h-9" 
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-sm">建立時間</Label>
                          <Input 
                            value={
                              selectedVoucher.createdAt 
                                ? new Date(selectedVoucher.createdAt).toLocaleString('zh-TW', { 
                                    year: 'numeric', 
                                    month: '2-digit', 
                                    day: '2-digit', 
                                    hour: '2-digit', 
                                    minute: '2-digit' 
                                  })
                                : ""
                            } 
                            disabled 
                            className="bg-muted border-2 h-9" 
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-6 items-start">
                      <div className="w-40 shrink-0">
                        <Label className="text-sm">退回原因</Label>
                      </div>
                      <div className="flex-1">
                        <Textarea 
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="請輸入退回原因..."
                          className="border-2 min-h-[80px]"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          <DialogFooter className="justify-center sm:justify-center">
            <Button variant="secondary" onClick={() => setReviewDialogOpen(false)}>
              關閉
            </Button>
            <Button onClick={handleSaveReview}>
              儲存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Vouchers;
