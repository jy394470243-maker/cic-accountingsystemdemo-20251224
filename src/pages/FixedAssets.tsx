import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Search, 
  Eye, 
  Pencil, 
  Trash2, 
  Download,
  Printer,
  ClipboardList,
  Package,
  Wrench,
  Bell,
  Calendar,
  Clock,
  FileText,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Upload,
  Image,
  Paperclip,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useNavigate } from "react-router-dom";
import { AIAssistant } from "@/components/AIAssistant";
import { toast } from "sonner";
import { fixedAssetService, type FixedAsset, type DepreciationRecord, type MaintenanceRecord } from "@/services/fixedAssetService";

// 固定資產狀態類型
type AssetStatus = "正常使用" | "維護中" | "已報廢" | "待處分";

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

// 格式化日期用於 HTML date input（YYYY-MM-DD 格式）
const formatDateForInput = (dateString: string | undefined | null): string => {
  if (!dateString) return '';
  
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
    // 解析失敗，返回空字串
  }
  
  return '';
};

// 附件類型
interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
}

// 圖片類型
interface AssetImage {
  id: string;
  name: string;
  url: string;
}

// 擴展 FixedAsset 類型以包含附件和圖片
type ExtendedFixedAsset = FixedAsset & {
  attachments?: Attachment[];
  images?: AssetImage[];
};

// 模擬數據（僅用於開發測試，實際資料從 API 取得）
const mockAssets: ExtendedFixedAsset[] = [
  {
    id: "1",
    assetCode: "FA-2024-001",
    assetName: "Dell PowerEdge 伺服器",
    category: "電腦設備",
    vendor: "戴爾科技有限公司",
    purchaseDate: "2024-01-15",
    purchaseCost: 180000,
    usefulLife: 5,
    depreciationMethod: "直線法",
    warrantyExpiry: "2027-01-15",
    department: "資訊部",
    custodian: "張三",
    location: "機房A區",
    status: "正常使用",
    accumulatedDepreciation: 36000,
    netValue: 144000,
    remarks: "主要業務伺服器",
    depreciationRecords: [
      { id: "1", fixedAssetId: "1", date: "2024-01-31", amount: 3000, method: "直線法", accumulatedDepreciation: 3000, netValue: 177000 },
      { id: "2", fixedAssetId: "1", date: "2024-02-29", amount: 3000, method: "直線法", accumulatedDepreciation: 6000, netValue: 174000 },
      { id: "3", fixedAssetId: "1", date: "2024-03-31", amount: 3000, method: "直線法", accumulatedDepreciation: 9000, netValue: 171000 },
      { id: "4", fixedAssetId: "1", date: "2024-04-30", amount: 3000, method: "直線法", accumulatedDepreciation: 12000, netValue: 168000 },
      { id: "5", fixedAssetId: "1", date: "2024-05-31", amount: 3000, method: "直線法", accumulatedDepreciation: 15000, netValue: 165000 },
      { id: "6", fixedAssetId: "1", date: "2024-06-30", amount: 3000, method: "直線法", accumulatedDepreciation: 18000, netValue: 162000 },
      { id: "7", fixedAssetId: "1", date: "2024-07-31", amount: 3000, method: "直線法", accumulatedDepreciation: 21000, netValue: 159000 },
      { id: "8", fixedAssetId: "1", date: "2024-08-31", amount: 3000, method: "直線法", accumulatedDepreciation: 24000, netValue: 156000 },
      { id: "9", fixedAssetId: "1", date: "2024-09-30", amount: 3000, method: "直線法", accumulatedDepreciation: 27000, netValue: 153000 },
      { id: "10", fixedAssetId: "1", date: "2024-10-31", amount: 3000, method: "直線法", accumulatedDepreciation: 30000, netValue: 150000 },
      { id: "11", fixedAssetId: "1", date: "2024-11-30", amount: 3000, method: "直線法", accumulatedDepreciation: 33000, netValue: 147000 },
      { id: "12", fixedAssetId: "1", date: "2024-12-31", amount: 3000, method: "直線法", accumulatedDepreciation: 36000, netValue: 144000 },
    ],
    maintenanceRecords: [
      { id: "1", fixedAssetId: "1", maintenanceDate: "2024-06-15", maintenanceTime: "09:00", maintenanceType: "定期保養", content: "清理灰塵、檢查風扇運轉、更新韌體", performer: "資訊部 - 陳技師", cost: 2000, nextMaintenanceDate: "2024-12-15", reminderDays: 7, reminderEnabled: true, remarks: "下次需檢查硬碟健康狀態" },
      { id: "2", fixedAssetId: "1", maintenanceDate: "2024-12-10", maintenanceTime: "14:30", maintenanceType: "檢查", content: "系統健康檢查、效能監測", performer: "資訊部 - 陳技師", cost: 0, nextMaintenanceDate: "2025-06-15", reminderDays: 14, reminderEnabled: true, remarks: "" },
    ],
    attachments: [
      { id: "1", name: "購買發票.pdf", size: 245000, type: "application/pdf", url: "/attachments/invoice-1.pdf" },
      { id: "2", name: "保固書.pdf", size: 180000, type: "application/pdf", url: "/attachments/warranty-1.pdf" },
    ],
    images: [
      { id: "1", name: "伺服器正面.jpg", url: "/images/server-front.jpg" },
      { id: "2", name: "伺服器背面.jpg", url: "/images/server-back.jpg" },
    ]
  },
  {
    id: "2",
    assetCode: "FA-2024-002",
    assetName: "HP LaserJet 印表機",
    category: "辦公設備",
    vendor: "惠普科技股份有限公司",
    purchaseDate: "2024-02-20",
    purchaseCost: 25000,
    usefulLife: 3,
    depreciationMethod: "直線法",
    warrantyExpiry: "2027-02-20",
    department: "行政部",
    custodian: "李四",
    location: "辦公室3F",
    status: "正常使用",
    accumulatedDepreciation: 8333,
    netValue: 16667,
    remarks: "",
    depreciationRecords: [
      { id: "1", fixedAssetId: "2", date: "2024-02-29", amount: 694, method: "直線法", accumulatedDepreciation: 694, netValue: 24306 },
      { id: "2", fixedAssetId: "2", date: "2024-03-31", amount: 694, method: "直線法", accumulatedDepreciation: 1388, netValue: 23612 },
      { id: "3", fixedAssetId: "2", date: "2024-04-30", amount: 694, method: "直線法", accumulatedDepreciation: 2082, netValue: 22918 },
      { id: "4", fixedAssetId: "2", date: "2024-05-31", amount: 694, method: "直線法", accumulatedDepreciation: 2776, netValue: 22224 },
      { id: "5", fixedAssetId: "2", date: "2024-06-30", amount: 694, method: "直線法", accumulatedDepreciation: 3470, netValue: 21530 },
      { id: "6", fixedAssetId: "2", date: "2024-07-31", amount: 694, method: "直線法", accumulatedDepreciation: 4164, netValue: 20836 },
      { id: "7", fixedAssetId: "2", date: "2024-08-31", amount: 694, method: "直線法", accumulatedDepreciation: 4858, netValue: 20142 },
      { id: "8", fixedAssetId: "2", date: "2024-09-30", amount: 694, method: "直線法", accumulatedDepreciation: 5552, netValue: 19448 },
      { id: "9", fixedAssetId: "2", date: "2024-10-31", amount: 694, method: "直線法", accumulatedDepreciation: 6246, netValue: 18754 },
      { id: "10", fixedAssetId: "2", date: "2024-11-30", amount: 694, method: "直線法", accumulatedDepreciation: 6940, netValue: 18060 },
      { id: "11", fixedAssetId: "2", date: "2024-12-31", amount: 694, method: "直線法", accumulatedDepreciation: 7634, netValue: 17366 },
      { id: "12", fixedAssetId: "2", date: "2025-01-31", amount: 694, method: "直線法", accumulatedDepreciation: 8328, netValue: 16672 },
    ],
    maintenanceRecords: [
      { id: "1", fixedAssetId: "2", maintenanceDate: "2024-08-01", maintenanceTime: "10:00", maintenanceType: "定期保養", content: "更換碳粉匣、清潔滾筒", performer: "行政部 - 王助理", cost: 3500, nextMaintenanceDate: "2025-02-01", reminderDays: 7, reminderEnabled: true, remarks: "碳粉耗材備品需補充" },
    ],
    attachments: [],
    images: []
  },
  {
    id: "3",
    assetCode: "FA-2023-045",
    assetName: "Toyota 公務車",
    category: "運輸設備",
    vendor: "和泰汽車股份有限公司",
    purchaseDate: "2023-06-10",
    purchaseCost: 850000,
    usefulLife: 8,
    depreciationMethod: "直線法",
    warrantyExpiry: "2026-06-10",
    department: "業務部",
    custodian: "王五",
    location: "地下停車場",
    status: "維護中",
    accumulatedDepreciation: 159375,
    netValue: 690625,
    remarks: "定期保養中",
    depreciationRecords: [
      { id: "1", fixedAssetId: "3", date: "2023-06-30", amount: 5896, method: "直線法", accumulatedDepreciation: 5896, netValue: 844104 },
      { id: "2", fixedAssetId: "3", date: "2023-07-31", amount: 8854, method: "直線法", accumulatedDepreciation: 14750, netValue: 835250 },
      { id: "3", fixedAssetId: "3", date: "2023-08-31", amount: 8854, method: "直線法", accumulatedDepreciation: 23604, netValue: 826396 },
      { id: "4", fixedAssetId: "3", date: "2023-09-30", amount: 8854, method: "直線法", accumulatedDepreciation: 32458, netValue: 817542 },
      { id: "5", fixedAssetId: "3", date: "2023-10-31", amount: 8854, method: "直線法", accumulatedDepreciation: 41312, netValue: 808688 },
      { id: "6", fixedAssetId: "3", date: "2023-11-30", amount: 8854, method: "直線法", accumulatedDepreciation: 50166, netValue: 799834 },
      { id: "7", fixedAssetId: "3", date: "2023-12-31", amount: 8854, method: "直線法", accumulatedDepreciation: 59020, netValue: 790980 },
      { id: "8", fixedAssetId: "3", date: "2024-01-31", amount: 8854, method: "直線法", accumulatedDepreciation: 67874, netValue: 782126 },
      { id: "9", fixedAssetId: "3", date: "2024-02-29", amount: 8854, method: "直線法", accumulatedDepreciation: 76728, netValue: 773272 },
      { id: "10", fixedAssetId: "3", date: "2024-03-31", amount: 8854, method: "直線法", accumulatedDepreciation: 85582, netValue: 764418 },
      { id: "11", fixedAssetId: "3", date: "2024-04-30", amount: 8854, method: "直線法", accumulatedDepreciation: 94436, netValue: 755564 },
      { id: "12", fixedAssetId: "3", date: "2024-05-31", amount: 8854, method: "直線法", accumulatedDepreciation: 103290, netValue: 746710 },
      { id: "13", fixedAssetId: "3", date: "2024-06-30", amount: 8854, method: "直線法", accumulatedDepreciation: 112144, netValue: 737856 },
      { id: "14", fixedAssetId: "3", date: "2024-07-31", amount: 8854, method: "直線法", accumulatedDepreciation: 120998, netValue: 729002 },
      { id: "15", fixedAssetId: "3", date: "2024-08-31", amount: 8854, method: "直線法", accumulatedDepreciation: 129852, netValue: 720148 },
      { id: "16", fixedAssetId: "3", date: "2024-09-30", amount: 8854, method: "直線法", accumulatedDepreciation: 138706, netValue: 711294 },
      { id: "17", fixedAssetId: "3", date: "2024-10-31", amount: 8854, method: "直線法", accumulatedDepreciation: 147560, netValue: 702440 },
      { id: "18", fixedAssetId: "3", date: "2024-11-30", amount: 8854, method: "直線法", accumulatedDepreciation: 156414, netValue: 693586 },
    ],
    maintenanceRecords: [
      { id: "1", fixedAssetId: "3", maintenanceDate: "2023-12-10", maintenanceTime: "08:30", maintenanceType: "定期保養", content: "機油更換、輪胎檢查、煞車系統檢查", performer: "和泰汽車服務廠", cost: 5500, nextMaintenanceDate: "2024-06-10", reminderDays: 14, reminderEnabled: true, remarks: "" },
      { id: "2", fixedAssetId: "3", maintenanceDate: "2024-06-08", maintenanceTime: "09:00", maintenanceType: "定期保養", content: "機油更換、空調濾網更換、輪胎調位", performer: "和泰汽車服務廠", cost: 6800, nextMaintenanceDate: "2024-12-10", reminderDays: 14, reminderEnabled: true, remarks: "右前輪胎磨損較大，建議下次更換" },
      { id: "3", fixedAssetId: "3", maintenanceDate: "2024-12-08", maintenanceTime: "10:00", maintenanceType: "維修", content: "更換右前輪胎、定位校正", performer: "和泰汽車服務廠", cost: 4500, nextMaintenanceDate: "2025-06-10", reminderDays: 14, reminderEnabled: true, remarks: "車輛維護中" },
    ],
    attachments: [
      { id: "1", name: "行照.pdf", size: 120000, type: "application/pdf", url: "/attachments/license-3.pdf" },
    ],
    images: [
      { id: "1", name: "車輛外觀.jpg", url: "/images/car-exterior.jpg" },
    ]
  }
];

const assetCategories = [
  "全部類別",
  "電腦設備",
  "辦公設備",
  "運輸設備",
  "廠房建築",
  "生產設備",
  "其他"
];

const assetStatuses: AssetStatus[] = ["正常使用", "維護中", "已報廢", "待處分"];

export default function FixedAssets() {
  const navigate = useNavigate();
  const [assets, setAssets] = useState<ExtendedFixedAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAssets, setSelectedAssets] = useState<string[]>([]);
  const [viewAsset, setViewAsset] = useState<ExtendedFixedAsset | null>(null);
  const [editAsset, setEditAsset] = useState<ExtendedFixedAsset | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<FixedAsset>>({});
  const [viewDepreciation, setViewDepreciation] = useState<ExtendedFixedAsset | null>(null);
  const [viewMaintenance, setViewMaintenance] = useState<ExtendedFixedAsset | null>(null);
  const [addMaintenanceAsset, setAddMaintenanceAsset] = useState<ExtendedFixedAsset | null>(null);
  const [editMaintenanceRecords, setEditMaintenanceRecords] = useState<MaintenanceRecord[]>([]);
  const [selectedDepreciationRecords, setSelectedDepreciationRecords] = useState<string[]>([]);
  const [showGenerateVoucherDialog, setShowGenerateVoucherDialog] = useState(false);
  const [newMaintenanceRecord, setNewMaintenanceRecord] = useState<Omit<MaintenanceRecord, 'id' | 'fixedAssetId'>>({
    maintenanceDate: "",
    maintenanceTime: "",
    maintenanceType: "定期保養",
    content: "",
    performer: "",
    cost: 0,
    nextMaintenanceDate: "",
    reminderDays: 7,
    reminderEnabled: false,
    remarks: ""
  });
  const [searchCode, setSearchCode] = useState("");
  const [searchName, setSearchName] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("全部類別");
  const [statusFilter, setStatusFilter] = useState<AssetStatus | "全部狀態">("全部狀態");

  // 排序狀態
  type SortField = "assetCode" | "assetName" | "category" | "purchaseDate" | "purchaseCost" | "netValue" | "department" | "custodian" | "status";
  type SortOrder = "asc" | "desc" | null;
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>(null);

  // 排序邏輯
  const handleSort = (field: SortField) => {
    let newOrder: SortOrder = "asc";
    if (sortField === field) {
      if (sortOrder === "asc") {
        newOrder = "desc";
      } else if (sortOrder === "desc") {
        newOrder = null;
      }
    }
    setSortField(newOrder ? field : null);
    setSortOrder(newOrder);
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-1 h-4 w-4 inline" />;
    }
    return sortOrder === "asc" ? <ArrowUp className="ml-1 h-4 w-4 inline" /> : <ArrowDown className="ml-1 h-4 w-4 inline" />;
  };

  const [perPage, setPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);

  // 過濾與排序資產
  const filteredAssets = (() => {
    let result = assets.filter((asset) => {
      const matchCode = searchCode === "" || asset.assetCode.toLowerCase().includes(searchCode.toLowerCase());
      const matchName = searchName === "" || asset.assetName.toLowerCase().includes(searchName.toLowerCase());
      const matchCategory = categoryFilter === "全部類別" || asset.category === categoryFilter;
      const matchStatus = statusFilter === "全部狀態" || asset.status === statusFilter;
      return matchCode && matchName && matchCategory && matchStatus;
    });

    if (sortField && sortOrder) {
      result = [...result].sort((a, b) => {
        let aVal = a[sortField];
        let bVal = b[sortField];
        if (typeof aVal === "number" && typeof bVal === "number") {
          return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
        }
        const aStr = String(aVal ?? "").toLowerCase();
        const bStr = String(bVal ?? "").toLowerCase();
        return sortOrder === "asc" ? aStr.localeCompare(bStr, "zh-TW") : bStr.localeCompare(aStr, "zh-TW");
      });
    }

    return result;
  })();

  // 分頁計算邏輯
  const itemsPerPage = parseInt(perPage, 10);
  const totalPages = Math.ceil(filteredAssets.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedAssets = filteredAssets.slice(startIndex, endIndex);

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

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedAssets(filteredAssets.map((a) => a.id));
    } else {
      setSelectedAssets([]);
    }
  };

  const handleSelectAsset = (assetId: string, checked: boolean) => {
    if (checked) {
      setSelectedAssets([...selectedAssets, assetId]);
    } else {
      setSelectedAssets(selectedAssets.filter((id) => id !== assetId));
    }
  };

  const handleDelete = async (assetId: string) => {
    if (!confirm("確定要刪除此固定資產嗎？")) {
      return;
    }
    try {
      const response = await fixedAssetService.deleteFixedAsset(assetId);
      if (response.success) {
        toast.success("固定資產已刪除");
        loadFixedAssets(); // 重新載入列表
      } else {
        toast.error(response.error || "刪除失敗");
      }
    } catch (error) {
      console.error("刪除固定資產失敗:", error);
      toast.error("刪除失敗，請稍後再試");
    }
  };

  const handleBatchDelete = async () => {
    if (selectedAssets.length === 0) {
      toast.error("請先選擇要刪除的資產");
      return;
    }
    if (!confirm(`確定要刪除選中的 ${selectedAssets.length} 筆資產嗎？`)) {
      return;
    }
    try {
      const deletePromises = selectedAssets.map(id => fixedAssetService.deleteFixedAsset(id));
      await Promise.all(deletePromises);
      toast.success(`已刪除選中的 ${selectedAssets.length} 筆資產`);
      setSelectedAssets([]);
      loadFixedAssets(); // 重新載入列表
    } catch (error) {
      console.error("批次刪除失敗:", error);
      toast.error("批次刪除失敗，請稍後再試");
    }
  };

  const handleExport = () => {
    toast.success("固定資產清單已匯出");
  };

  const handlePrintLabel = () => {
    if (selectedAssets.length === 0) {
      toast.error("請先選擇要列印標籤的資產");
      return;
    }
    toast.success(`已列印 ${selectedAssets.length} 個資產標籤`);
  };

  const handleInventory = () => {
    navigate("/asset-inventory");
  };

  const getStatusBadge = (status: AssetStatus) => {
    const variants: Record<AssetStatus, string> = {
      "正常使用": "bg-success text-success-foreground",
      "維護中": "bg-warning text-warning-foreground",
      "已報廢": "bg-destructive text-destructive-foreground",
      "待處分": "bg-muted text-muted-foreground"
    };
    return <Badge className={variants[status]}>{status}</Badge>;
  };

  // 處理選取折舊紀錄
  const handleSelectDepreciationRecord = (recordId: string, checked: boolean) => {
    if (checked) {
      setSelectedDepreciationRecords([...selectedDepreciationRecords, recordId]);
    } else {
      setSelectedDepreciationRecords(selectedDepreciationRecords.filter((id) => id !== recordId));
    }
  };

  const handleSelectAllDepreciationRecords = (checked: boolean) => {
    if (checked && viewDepreciation) {
      setSelectedDepreciationRecords((viewDepreciation.depreciationRecords || []).map((r) => r.id));
    } else {
      setSelectedDepreciationRecords([]);
    }
  };

  // 產生折舊分錄
  const handleGenerateDepreciationVoucher = () => {
    if (selectedDepreciationRecords.length === 0) {
      toast.error("請先選擇要產生分錄的折舊紀錄");
      return;
    }
    setShowGenerateVoucherDialog(true);
  };

  const confirmGenerateVoucher = () => {
    if (!viewDepreciation) return;
    
    const selectedRecords = (viewDepreciation.depreciationRecords || []).filter(
      (r) => selectedDepreciationRecords.includes(r.id)
    );
    const totalAmount = selectedRecords.reduce((sum, r) => sum + r.amount, 0);
    
    // 這裡會實際呼叫 API 產生傳票
    toast.success(
      `已產生 ${selectedDepreciationRecords.length} 筆折舊分錄，總金額 NT$ ${totalAmount.toLocaleString()}`
    );
    
    setShowGenerateVoucherDialog(false);
    setSelectedDepreciationRecords([]);
    setViewDepreciation(null);
    
    // 導航到傳票頁面
    navigate("/vouchers");
  };

  // 載入固定資產資料
  useEffect(() => {
    loadFixedAssets();
  }, []);

  const loadFixedAssets = async () => {
    setLoading(true);
    try {
      const response = await fixedAssetService.getFixedAssets();
      if (response.success && response.data) {
        // 確保每個資產都有 attachments, images, depreciationRecords, maintenanceRecords 欄位
        const assetsWithDefaults = response.data.map((asset: FixedAsset): ExtendedFixedAsset => ({
          ...asset,
          attachments: (asset as any).attachments || [],
          images: (asset as any).images || [],
          depreciationRecords: asset.depreciationRecords || [],
          maintenanceRecords: asset.maintenanceRecords || []
        }));
        setAssets(assetsWithDefaults);
      } else {
        toast.error(response.error || "無法載入固定資產資料");
      }
    } catch (error) {
      console.error("載入固定資產資料失敗:", error);
      toast.error("無法載入固定資產資料，請檢查網路連線");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="p-6 pt-4 min-w-0 w-full overflow-hidden">
        <div className="space-y-4 w-full min-w-0">
          {/* 頁面標題與按鈕 */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="shrink-0">
              <h1 className="text-2xl font-semibold text-foreground">固定資產管理</h1>
              <p className="text-muted-foreground mt-1">管理公司固定資產資訊</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button onClick={() => navigate("/add-fixed-asset")} className="gap-2">
                <Plus className="w-4 h-4" />
                新增
              </Button>
              <Button variant="destructive" onClick={handleBatchDelete} className="gap-2">
                <Trash2 className="w-4 h-4" />
                刪除
              </Button>
              <Button variant="secondary" onClick={handlePrintLabel} className="gap-2">
                <Printer className="w-4 h-4" />
                列印標籤
              </Button>
              <Button variant="secondary" onClick={handleInventory} className="gap-2">
                <ClipboardList className="w-4 h-4" />
                資產盤點
              </Button>
              <Button variant="secondary" onClick={handleExport} className="gap-2">
                <Download className="w-4 h-4" />
                匯出
              </Button>
            </div>
          </div>

          {/* 篩選區塊 */}
          <div className="w-full bg-card rounded-lg border border-border p-4">
            <div className="flex gap-3 items-center flex-wrap">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[140px] border-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {assetCategories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="搜尋資產編號"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                className="w-[180px] border-2"
              />
              <Input
                placeholder="搜尋資產名稱"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                className="w-[180px] border-2"
              />
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as AssetStatus | "全部狀態")}>
                <SelectTrigger className="w-[140px] border-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部狀態">全部狀態</SelectItem>
                  {assetStatuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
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

          {/* Table */}
          <div className="w-full bg-card rounded-lg border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={selectedAssets.length === filteredAssets.length && filteredAssets.length > 0}
                        onCheckedChange={handleSelectAll}
                      />
                    </TableHead>
                    <TableHead className="w-24">操作</TableHead>
                    <TableHead className="cursor-pointer select-none" onClick={() => handleSort("assetCode")}>
                      資產編號 {getSortIcon("assetCode")}
                    </TableHead>
                    <TableHead className="cursor-pointer select-none" onClick={() => handleSort("assetName")}>
                      資產名稱 {getSortIcon("assetName")}
                    </TableHead>
                    <TableHead className="cursor-pointer select-none" onClick={() => handleSort("category")}>
                      資產類別 {getSortIcon("category")}
                    </TableHead>
                    <TableHead>購買廠商</TableHead>
                    <TableHead className="cursor-pointer select-none" onClick={() => handleSort("purchaseDate")}>
                      購入日期 {getSortIcon("purchaseDate")}
                    </TableHead>
                    <TableHead className="text-right cursor-pointer select-none" onClick={() => handleSort("purchaseCost")}>
                      原始成本 {getSortIcon("purchaseCost")}
                    </TableHead>
                    <TableHead className="text-right cursor-pointer select-none" onClick={() => handleSort("netValue")}>
                      淨值 {getSortIcon("netValue")}
                    </TableHead>
                    <TableHead className="cursor-pointer select-none" onClick={() => handleSort("department")}>
                      保管部門 {getSortIcon("department")}
                    </TableHead>
                    <TableHead className="cursor-pointer select-none" onClick={() => handleSort("custodian")}>
                      保管人 {getSortIcon("custodian")}
                    </TableHead>
                    <TableHead className="cursor-pointer select-none" onClick={() => handleSort("status")}>
                      狀態 {getSortIcon("status")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={12} className="text-center py-8 text-muted-foreground">
                        載入中...
                      </TableCell>
                    </TableRow>
                  ) : filteredAssets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={12} className="text-center py-8 text-muted-foreground">
                        查無固定資產資料
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedAssets.map((asset) => (
                      <TableRow key={asset.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedAssets.includes(asset.id)}
                            onCheckedChange={(checked) => handleSelectAsset(asset.id, checked as boolean)}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setViewAsset(asset)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setEditAsset(asset);
                                setEditFormData({
                                  assetCode: asset.assetCode,
                                  assetName: asset.assetName,
                                  category: asset.category || "",
                                  status: asset.status || "正常使用",
                                  vendor: asset.vendor || "",
                                  purchaseDate: formatDateForInput(asset.purchaseDate),
                                  purchaseCost: asset.purchaseCost || 0,
                                  usefulLife: asset.usefulLife || 0,
                                  depreciationMethod: asset.depreciationMethod || "直線法",
                                  warrantyExpiry: formatDateForInput(asset.warrantyExpiry),
                                  department: asset.department || "",
                                  custodian: asset.custodian || "",
                                  location: asset.location || "",
                                  remarks: asset.remarks || ""
                                });
                              }}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(asset.id)}
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{asset.assetCode}</TableCell>
                        <TableCell>{asset.assetName}</TableCell>
                        <TableCell>{asset.category}</TableCell>
                        <TableCell>{asset.vendor}</TableCell>
                        <TableCell>{formatDateOnly(asset.purchaseDate)}</TableCell>
                        <TableCell className="text-right">NT$ {asset.purchaseCost?.toLocaleString() || "0"}</TableCell>
                        <TableCell className="text-right">NT$ {asset.netValue?.toLocaleString() || "0"}</TableCell>
                        <TableCell>{asset.department || "-"}</TableCell>
                        <TableCell>{asset.custodian}</TableCell>
                        <TableCell>{getStatusBadge((asset.status || "正常使用") as AssetStatus)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              {/* 分頁控制 */}
              {!loading && filteredAssets.length > 0 && (
                <div className="px-6 pb-6 border-t mt-4">
                  <div className="flex flex-col items-center gap-3 pt-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>
                        顯示第 {startIndex + 1} - {Math.min(endIndex, filteredAssets.length)} 筆，共 {filteredAssets.length} 筆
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
            </div>
          </div>

          {/* View Dialog */}
          <Dialog open={!!viewAsset} onOpenChange={() => setViewAsset(null)}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>固定資產詳細資訊</DialogTitle>
                <DialogDescription>查看固定資產完整資料</DialogDescription>
              </DialogHeader>
              {viewAsset && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground">資產編號</Label>
                      <p className="font-medium">{viewAsset.assetCode}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">資產名稱</Label>
                      <p className="font-medium">{viewAsset.assetName}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">資產類別</Label>
                      <p className="font-medium">{viewAsset.category}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">購買廠商</Label>
                      <p className="font-medium">{viewAsset.vendor}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">購入日期</Label>
                      <p className="font-medium">{formatDateOnly(viewAsset.purchaseDate)}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">原始成本</Label>
                      <p className="font-medium">NT$ {viewAsset.purchaseCost?.toLocaleString() || "0"}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">使用年限</Label>
                      <p className="font-medium">{viewAsset.usefulLife} 年</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">折舊方法</Label>
                      <p className="font-medium">{viewAsset.depreciationMethod}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">保固到期日</Label>
                      <p className="font-medium">{formatDateOnly(viewAsset.warrantyExpiry)}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">保管部門</Label>
                      <p className="font-medium">{viewAsset.department}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">保管人</Label>
                      <p className="font-medium">{viewAsset.custodian}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">存放位置</Label>
                      <p className="font-medium">{viewAsset.location}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">資產狀態</Label>
                      <div className="mt-1">{getStatusBadge((viewAsset.status || "正常使用") as AssetStatus)}</div>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">累計折舊</Label>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">NT$ {viewAsset.accumulatedDepreciation?.toLocaleString() || "0"}</p>
                        <Button 
                          variant="link" 
                          size="sm" 
                          className="h-auto p-0"
                          onClick={() => {
                            setViewDepreciation(viewAsset);
                            setViewAsset(null);
                          }}
                        >
                          查看紀錄
                        </Button>
                      </div>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">淨值</Label>
                      <p className="font-medium text-primary">NT$ {viewAsset.netValue?.toLocaleString() || "0"}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">維護保養紀錄</Label>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{(viewAsset.maintenanceRecords || []).length} 筆紀錄</p>
                        <Button 
                          variant="link" 
                          size="sm" 
                          className="h-auto p-0"
                          onClick={() => {
                            setViewMaintenance(viewAsset);
                            setViewAsset(null);
                          }}
                        >
                          查看紀錄
                        </Button>
                      </div>
                    </div>
                  </div>
                  {/* 附件 */}
                  <div className="border-t border-border pt-4">
                    <Label className="text-muted-foreground">附件</Label>
                    {(viewAsset.attachments || []).length > 0 ? (
                      <div className="space-y-2 mt-2">
                        {(viewAsset.attachments || []).map((attachment) => (
                          <div key={attachment.id} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                            <Paperclip className="w-4 h-4 text-muted-foreground" />
                            <span className="flex-1 text-sm">{attachment.name}</span>
                            <span className="text-xs text-muted-foreground">
                              {(attachment.size / 1024).toFixed(1)} KB
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="font-medium text-muted-foreground">無附件</p>
                    )}
                  </div>

                  {/* 圖片 */}
                  <div>
                    <Label className="text-muted-foreground">圖片</Label>
                    {(viewAsset.images || []).length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
                        {(viewAsset.images || []).map((image) => (
                          <div key={image.id} className="relative">
                            <div className="w-full h-20 bg-muted rounded-lg border border-border flex items-center justify-center">
                              <Image className="w-8 h-8 text-muted-foreground" />
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 truncate">{image.name}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="font-medium text-muted-foreground">無圖片</p>
                    )}
                  </div>

                  <div>
                    <Label className="text-muted-foreground">備註</Label>
                    <p className="font-medium">{viewAsset.remarks || "-"}</p>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>

          {/* Edit Dialog */}
          <Dialog open={!!editAsset} onOpenChange={(open) => {
            if (!open) {
              setEditAsset(null);
              setEditFormData({});
            }
          }}>
            <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>編輯固定資產</DialogTitle>
                <DialogDescription>修改固定資產資料</DialogDescription>
              </DialogHeader>
              {editAsset && (
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  if (!editAsset?.id) {
                    toast.error("無法取得資產資訊");
                    return;
                  }
                  try {
                    // 從表單獲取資料
                    const formData = new FormData(e.currentTarget);
                    const updateData: Partial<FixedAsset> = {
                      assetCode: formData.get("assetCode") as string || editFormData.assetCode,
                      assetName: formData.get("assetName") as string || editFormData.assetName,
                      category: editFormData.category || "",
                      status: editFormData.status || "正常使用",
                      vendor: formData.get("vendor") as string || "",
                      purchaseDate: formData.get("purchaseDate") as string || "",
                      purchaseCost: formData.get("purchaseCost") ? parseFloat(formData.get("purchaseCost") as string) : null,
                      usefulLife: formData.get("usefulLife") ? parseInt(formData.get("usefulLife") as string) : null,
                      depreciationMethod: editFormData.depreciationMethod || null,
                      warrantyExpiry: formData.get("warrantyExpiry") as string || "",
                      department: formData.get("department") as string || "",
                      custodian: formData.get("custodian") as string || "",
                      location: formData.get("location") as string || "",
                      remarks: formData.get("remarks") as string || ""
                    };
                    
                    // 調用 API 更新資料
                    const response = await fixedAssetService.updateFixedAsset(editAsset.id, updateData);
                    if (response.success) {
                      toast.success("固定資產更新成功");
                      await loadFixedAssets(); // 重新載入列表
                      setEditAsset(null);
                      setEditFormData({});
                    } else {
                      toast.error(response.error || "更新失敗");
                    }
                  } catch (error) {
                    console.error("更新固定資產失敗:", error);
                    toast.error("更新失敗，請稍後再試");
                  }
                }} className="space-y-6">
                  {/* 基本資訊 */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2">基本資訊</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>資產編號 <span className="text-destructive">*</span></Label>
                        <Input name="assetCode" value={editFormData.assetCode || ""} onChange={(e) => setEditFormData({...editFormData, assetCode: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                        <Label>資產名稱 <span className="text-destructive">*</span></Label>
                        <Input name="assetName" value={editFormData.assetName || ""} onChange={(e) => setEditFormData({...editFormData, assetName: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                        <Label>資產類別 <span className="text-destructive">*</span></Label>
                        <Select value={editFormData.category || ""} onValueChange={(value) => setEditFormData({...editFormData, category: value})}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="電腦設備">電腦設備</SelectItem>
                            <SelectItem value="辦公設備">辦公設備</SelectItem>
                            <SelectItem value="運輸設備">運輸設備</SelectItem>
                            <SelectItem value="廠房建築">廠房建築</SelectItem>
                            <SelectItem value="生產設備">生產設備</SelectItem>
                            <SelectItem value="其他">其他</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>資產狀態</Label>
                        <Select value={editFormData.status || "正常使用"} onValueChange={(value) => setEditFormData({...editFormData, status: value as AssetStatus})}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="正常使用">正常使用</SelectItem>
                            <SelectItem value="維護中">維護中</SelectItem>
                            <SelectItem value="已報廢">已報廢</SelectItem>
                            <SelectItem value="待處分">待處分</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* 購買資訊 */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2">購買資訊</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>購買廠商</Label>
                        <Input name="vendor" defaultValue={editAsset.vendor || ""} />
                      </div>
                      <div className="space-y-2">
                        <Label>購入日期</Label>
                        <Input name="purchaseDate" type="date" defaultValue={formatDateForInput(editAsset.purchaseDate)} />
                      </div>
                      <div className="space-y-2">
                        <Label>原始成本 (NT$)</Label>
                        <Input name="purchaseCost" type="number" defaultValue={editAsset.purchaseCost?.toString() || ""} />
                      </div>
                      <div className="space-y-2">
                        <Label>使用年限 (年)</Label>
                        <Input name="usefulLife" type="number" defaultValue={editAsset.usefulLife?.toString() || ""} />
                      </div>
                      <div className="space-y-2">
                        <Label>折舊方法</Label>
                        <Select value={editFormData.depreciationMethod || "直線法"} onValueChange={(value) => setEditFormData({...editFormData, depreciationMethod: value as "直線法" | "定率遞減法" | "年數合計法"})}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="直線法">直線法</SelectItem>
                            <SelectItem value="定率遞減法">定率遞減法</SelectItem>
                            <SelectItem value="年數合計法">年數合計法</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>保固到期日</Label>
                        <Input name="warrantyExpiry" type="date" defaultValue={formatDateForInput(editAsset.warrantyExpiry)} />
                      </div>
                    </div>
                  </div>

                  {/* 保管資訊 */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2">保管資訊</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>保管部門</Label>
                        <Input name="department" defaultValue={editAsset.department || ""} />
                      </div>
                      <div className="space-y-2">
                        <Label>保管人</Label>
                        <Input name="custodian" defaultValue={editAsset.custodian || ""} />
                      </div>
                      <div className="space-y-2 col-span-2">
                        <Label>存放位置</Label>
                        <Input name="location" defaultValue={editAsset.location || ""} />
                      </div>
                    </div>
                  </div>

                  {/* 備註 */}
                  <div className="space-y-2">
                    <Label>備註</Label>
                    <Textarea name="remarks" defaultValue={editAsset.remarks || ""} rows={3} />
                  </div>

                  {/* 維護保養紀錄 */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-border pb-2">
                      <h3 className="text-sm font-semibold text-foreground">維護保養紀錄</h3>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="gap-1"
                        onClick={async () => {
                          setAddMaintenanceAsset(editAsset);
                          // 從資料庫載入最新的維護保養紀錄
                          try {
                            const response = await fixedAssetService.getMaintenanceRecords(editAsset.id);
                            if (response.success && response.data) {
                              setEditMaintenanceRecords(response.data);
                            } else {
                              setEditMaintenanceRecords([...(editAsset.maintenanceRecords || [])]);
                            }
                          } catch (error) {
                            console.error("載入維護保養紀錄失敗:", error);
                            setEditMaintenanceRecords([...(editAsset.maintenanceRecords || [])]);
                          }
                        }}
                      >
                        <Wrench className="w-4 h-4" />
                        管理紀錄
                      </Button>
                    </div>
                    {(editAsset.maintenanceRecords || []).length > 0 ? (
                      <div className="overflow-x-auto border rounded-lg max-h-48">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>日期</TableHead>
                              <TableHead>類型</TableHead>
                              <TableHead>內容</TableHead>
                              <TableHead>下次保養</TableHead>
                              <TableHead>提醒</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {(editAsset.maintenanceRecords || []).slice(0, 3).map((record) => (
                              <TableRow key={record.id}>
                                <TableCell className="font-medium">{formatDateOnly(record.maintenanceDate)}</TableCell>
                                <TableCell>
                                  <Badge variant="outline">{record.maintenanceType}</Badge>
                                </TableCell>
                                <TableCell className="max-w-[200px] truncate">{record.content}</TableCell>
                                <TableCell>{formatDateOnly(record.nextMaintenanceDate)}</TableCell>
                                <TableCell>
                                  {record.reminderEnabled ? (
                                    <Badge className="bg-success text-success-foreground gap-1">
                                      <Bell className="w-3 h-3" />
                                      {record.reminderDays}天前
                                    </Badge>
                                  ) : (
                                    <span className="text-muted-foreground">-</span>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-sm">尚無維護保養紀錄</p>
                    )}
                  </div>

                  {/* 附件與圖片 */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2">附件與圖片</h3>
                    
                    {/* 附件 */}
                    <div className="space-y-2">
                      <Label>附件</Label>
                      <div className="flex items-center gap-2">
                        <Button type="button" variant="outline" size="sm" className="gap-2">
                          <Upload className="w-4 h-4" />
                          上傳附件
                        </Button>
                        <span className="text-sm text-muted-foreground">
                          支援 PDF、Word、Excel、文字檔
                        </span>
                      </div>
                      {(editAsset.attachments || []).length > 0 && (
                        <div className="space-y-2 mt-2">
                          {(editAsset.attachments || []).map((attachment) => (
                            <div key={attachment.id} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                              <Paperclip className="w-4 h-4 text-muted-foreground" />
                              <span className="flex-1 text-sm">{attachment.name}</span>
                              <span className="text-xs text-muted-foreground">
                                {(attachment.size / 1024).toFixed(1)} KB
                              </span>
                              <Button type="button" variant="ghost" size="icon" className="h-6 w-6">
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 圖片 */}
                    <div className="space-y-2">
                      <Label>圖片</Label>
                      <div className="flex items-center gap-2">
                        <Button type="button" variant="outline" size="sm" className="gap-2">
                          <Image className="w-4 h-4" />
                          上傳圖片
                        </Button>
                        <span className="text-sm text-muted-foreground">
                          支援 JPG、PNG、GIF 格式
                        </span>
                      </div>
                      {(editAsset.images || []).length > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
                          {(editAsset.images || []).map((image) => (
                            <div key={image.id} className="relative group">
                              <div className="w-full h-20 bg-muted rounded-lg border border-border flex items-center justify-center">
                                <Image className="w-8 h-8 text-muted-foreground" />
                              </div>
                              <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                              <p className="text-xs text-muted-foreground mt-1 truncate">{image.name}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-4 justify-end pt-4 border-t border-border">
                    <Button type="button" variant="outline" onClick={() => {
                      setEditAsset(null);
                      setEditFormData({});
                    }}>
                      取消
                    </Button>
                    <Button type="submit">
                      儲存
                    </Button>
                  </div>
                </form>
              )}
            </DialogContent>
          </Dialog>

          {/* Depreciation Records Dialog */}
          <Dialog open={!!viewDepreciation} onOpenChange={(open) => {
            if (!open) {
              setViewDepreciation(null);
              setSelectedDepreciationRecords([]);
            }
          }}>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>折舊/攤提紀錄</DialogTitle>
                <DialogDescription>
                  {viewDepreciation?.assetName} ({viewDepreciation?.assetCode})
                </DialogDescription>
              </DialogHeader>
              {viewDepreciation && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
                    <div>
                      <Label className="text-muted-foreground text-xs">原始成本</Label>
                      <p className="font-semibold text-lg">NT$ {viewDepreciation.purchaseCost?.toLocaleString() || "0"}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs">累計折舊</Label>
                      <p className="font-semibold text-lg text-warning">NT$ {viewDepreciation.accumulatedDepreciation?.toLocaleString() || "0"}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs">淨值</Label>
                      <p className="font-semibold text-lg text-primary">NT$ {viewDepreciation.netValue?.toLocaleString() || "0"}</p>
                    </div>
                  </div>

                  <div className="overflow-x-auto border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12">
                            <Checkbox
                              checked={
                                (viewDepreciation.depreciationRecords || []).length > 0 &&
                                selectedDepreciationRecords.length === (viewDepreciation.depreciationRecords || []).length
                              }
                              onCheckedChange={handleSelectAllDepreciationRecords}
                            />
                          </TableHead>
                          <TableHead>日期</TableHead>
                          <TableHead>折舊方法</TableHead>
                          <TableHead className="text-right">折舊金額</TableHead>
                          <TableHead className="text-right">累計折舊</TableHead>
                          <TableHead className="text-right">淨值</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(viewDepreciation.depreciationRecords || []).map((record) => (
                          <TableRow key={record.id}>
                            <TableCell>
                              <Checkbox
                                checked={selectedDepreciationRecords.includes(record.id)}
                                onCheckedChange={(checked) => handleSelectDepreciationRecord(record.id, !!checked)}
                              />
                            </TableCell>
                            <TableCell className="font-medium">{record.date}</TableCell>
                            <TableCell>{record.method}</TableCell>
                            <TableCell className="text-right">NT$ {record.amount.toLocaleString()}</TableCell>
                            <TableCell className="text-right text-warning">NT$ {record.accumulatedDepreciation?.toLocaleString() || "0"}</TableCell>
                            <TableCell className="text-right text-primary font-medium">NT$ {record.netValue?.toLocaleString() || "0"}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* 產生分錄按鈕 */}
                  <div className="flex justify-end pt-2 border-t border-border">
                    <Button 
                      onClick={handleGenerateDepreciationVoucher}
                      disabled={selectedDepreciationRecords.length === 0}
                      className="gap-2"
                    >
                      <FileText className="w-4 h-4" />
                      產生分錄 {selectedDepreciationRecords.length > 0 && `(${selectedDepreciationRecords.length})`}
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>

          {/* Generate Voucher Confirmation Dialog */}
          <AlertDialog open={showGenerateVoucherDialog} onOpenChange={setShowGenerateVoucherDialog}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>確認產生折舊分錄</AlertDialogTitle>
                <AlertDialogDescription>
                  將為選中的 {selectedDepreciationRecords.length} 筆折舊紀錄產生傳票分錄。
                  {viewDepreciation && (
                    <div className="mt-2 p-3 bg-muted rounded-lg">
                      <p className="text-foreground font-medium">
                        總折舊金額：NT$ {(viewDepreciation.depreciationRecords || [])
                          .filter((r) => selectedDepreciationRecords.includes(r.id))
                          .reduce((sum, r) => sum + r.amount, 0)
                          .toLocaleString()}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        資產：{viewDepreciation.assetName}
                      </p>
                    </div>
                  )}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction onClick={confirmGenerateVoucher}>
                  確認產生
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {/* Maintenance Records View Dialog */}
          <Dialog open={!!viewMaintenance} onOpenChange={() => setViewMaintenance(null)}>
            <DialogContent className="max-w-5xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Wrench className="w-5 h-5" />
                  維護保養歷程
                </DialogTitle>
                <DialogDescription>
                  {viewMaintenance?.assetName} ({viewMaintenance?.assetCode})
                </DialogDescription>
              </DialogHeader>
              {viewMaintenance && (
                <div className="space-y-4">
                  {/* 提醒摘要 */}
                  {(viewMaintenance.maintenanceRecords || []).some(r => r.reminderEnabled && r.nextMaintenanceDate) && (
                    <div className="p-4 bg-warning/10 border border-warning/20 rounded-lg">
                      <div className="flex items-center gap-2 text-warning font-medium mb-2">
                        <Bell className="w-4 h-4" />
                        即將到期的保養提醒
                      </div>
                      <div className="space-y-1">
                        {(viewMaintenance.maintenanceRecords || [])
                          .filter(r => r.reminderEnabled && r.nextMaintenanceDate)
                          .map(r => {
                            const nextDate = new Date(r.nextMaintenanceDate!);
                            const today = new Date();
                            const daysUntil = Math.ceil((nextDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                            const isUpcoming = daysUntil <= (r.reminderDays || 7) && daysUntil > 0;
                            const isOverdue = daysUntil < 0;
                            return (
                              <div key={r.id} className="flex items-center gap-2 text-sm">
                                <Calendar className="w-4 h-4 text-muted-foreground" />
                                <span>下次 {r.maintenanceType}：{formatDateOnly(r.nextMaintenanceDate)}</span>
                                {isOverdue && <Badge variant="destructive">已逾期 {Math.abs(daysUntil)} 天</Badge>}
                                {isUpcoming && <Badge className="bg-warning text-warning-foreground">還有 {daysUntil} 天</Badge>}
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}

                  {/* 紀錄統計 */}
                  <div className="grid grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
                    <div>
                      <Label className="text-muted-foreground text-xs">保養次數</Label>
                      <p className="font-semibold text-lg">{(viewMaintenance.maintenanceRecords || []).length} 次</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs">總維護費用</Label>
                      <p className="font-semibold text-lg">
                        NT$ {(viewMaintenance.maintenanceRecords || []).reduce((sum, r) => sum + (r.cost || 0), 0).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs">最近保養</Label>
                      <p className="font-semibold text-lg">
                        {(viewMaintenance.maintenanceRecords || []).length > 0 
                          ? formatDateOnly((viewMaintenance.maintenanceRecords || [])[(viewMaintenance.maintenanceRecords || []).length - 1].maintenanceDate)
                          : "-"}
                      </p>
                    </div>
                  </div>

                  {/* 紀錄列表 */}
                  <div className="overflow-x-auto border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>日期</TableHead>
                          <TableHead>時間</TableHead>
                          <TableHead>類型</TableHead>
                          <TableHead>保養內容</TableHead>
                          <TableHead>執行人員</TableHead>
                          <TableHead className="text-right">費用</TableHead>
                          <TableHead>下次保養</TableHead>
                          <TableHead>提醒</TableHead>
                          <TableHead>備註</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(viewMaintenance.maintenanceRecords || []).length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                              尚無維護保養紀錄
                            </TableCell>
                          </TableRow>
                        ) : (
                          (viewMaintenance.maintenanceRecords || []).map((record) => (
                            <TableRow key={record.id}>
                              <TableCell className="font-medium">{formatDateOnly(record.maintenanceDate)}</TableCell>
                              <TableCell>{record.maintenanceTime}</TableCell>
                              <TableCell>
                                <Badge variant="outline">{record.maintenanceType}</Badge>
                              </TableCell>
                              <TableCell className="max-w-[200px]">{record.content}</TableCell>
                              <TableCell>{record.performer}</TableCell>
                              <TableCell className="text-right">
                                {record.cost > 0 ? `NT$ ${record.cost.toLocaleString()}` : "-"}
                              </TableCell>
                              <TableCell>{formatDateOnly(record.nextMaintenanceDate)}</TableCell>
                              <TableCell>
                                {record.reminderEnabled ? (
                                  <Badge className="bg-success text-success-foreground gap-1">
                                    <Bell className="w-3 h-3" />
                                    {record.reminderDays}天前
                                  </Badge>
                                ) : (
                                  <span className="text-muted-foreground">未設定</span>
                                )}
                              </TableCell>
                              <TableCell className="max-w-[150px] truncate">{record.remarks || "-"}</TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>

          {/* Add/Manage Maintenance Records Dialog */}
          <Dialog open={!!addMaintenanceAsset} onOpenChange={async (open) => {
            if (!open) {
              // 如果編輯對話框是打開的，更新 editAsset 的維護保養紀錄
              if (editAsset && addMaintenanceAsset && editAsset.id === addMaintenanceAsset.id) {
                try {
                  // 重新載入該資產的詳細資料（包括最新的維護保養紀錄）
                  const assetResponse = await fixedAssetService.getFixedAssetById(editAsset.id);
                  if (assetResponse.success && assetResponse.data) {
                    setEditAsset({
                      ...assetResponse.data,
                      attachments: editAsset.attachments || [],
                      images: editAsset.images || []
                    });
                  }
                } catch (error) {
                  console.error("載入資產詳情失敗:", error);
                  // 如果載入失敗，至少更新 maintenanceRecords
                  if (editMaintenanceRecords.length > 0) {
                    setEditAsset({
                      ...editAsset,
                      maintenanceRecords: editMaintenanceRecords
                    });
                  }
                }
              }
              setAddMaintenanceAsset(null);
              setEditMaintenanceRecords([]);
            }
          }}>
            <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Wrench className="w-5 h-5" />
                  管理維護保養紀錄
                </DialogTitle>
                <DialogDescription>
                  {addMaintenanceAsset?.assetName} ({addMaintenanceAsset?.assetCode})
                </DialogDescription>
              </DialogHeader>
              {addMaintenanceAsset && (
                <div className="space-y-6">
                  {/* 新增紀錄表單 */}
                  <div className="p-4 border rounded-lg bg-muted/50 space-y-4">
                    <h4 className="font-semibold flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      新增保養紀錄
                    </h4>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>保養日期 <span className="text-destructive">*</span></Label>
                        <Input
                          type="date"
                          value={newMaintenanceRecord.maintenanceDate}
                          onChange={(e) => setNewMaintenanceRecord({...newMaintenanceRecord, maintenanceDate: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>保養時間</Label>
                        <Input
                          type="time"
                          value={newMaintenanceRecord.maintenanceTime}
                          onChange={(e) => setNewMaintenanceRecord({...newMaintenanceRecord, maintenanceTime: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>保養類型 <span className="text-destructive">*</span></Label>
                        <Select 
                          value={newMaintenanceRecord.maintenanceType} 
                          onValueChange={(value: "定期保養" | "維修" | "檢查" | "其他") => 
                            setNewMaintenanceRecord({...newMaintenanceRecord, maintenanceType: value})
                          }
                        >
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="定期保養">定期保養</SelectItem>
                            <SelectItem value="維修">維修</SelectItem>
                            <SelectItem value="檢查">檢查</SelectItem>
                            <SelectItem value="其他">其他</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2 col-span-2">
                        <Label>保養內容 <span className="text-destructive">*</span></Label>
                        <Input
                          value={newMaintenanceRecord.content}
                          onChange={(e) => setNewMaintenanceRecord({...newMaintenanceRecord, content: e.target.value})}
                          placeholder="請輸入保養內容"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>執行人員</Label>
                        <Input
                          value={newMaintenanceRecord.performer}
                          onChange={(e) => setNewMaintenanceRecord({...newMaintenanceRecord, performer: e.target.value})}
                          placeholder="請輸入執行人員"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>費用 (NT$)</Label>
                        <Input
                          type="number"
                          value={newMaintenanceRecord.cost || ""}
                          onChange={(e) => setNewMaintenanceRecord({...newMaintenanceRecord, cost: Number(e.target.value) || 0})}
                          placeholder="0"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>下次保養日期</Label>
                        <Input
                          type="date"
                          value={newMaintenanceRecord.nextMaintenanceDate || ""}
                          onChange={(e) => setNewMaintenanceRecord({...newMaintenanceRecord, nextMaintenanceDate: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>提前提醒天數</Label>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            value={newMaintenanceRecord.reminderDays || ""}
                            onChange={(e) => setNewMaintenanceRecord({...newMaintenanceRecord, reminderDays: Number(e.target.value) || 7})}
                            className="w-20"
                            placeholder="7"
                          />
                          <span className="text-sm text-muted-foreground">天</span>
                          <div className="flex items-center gap-2 ml-4">
                            <Checkbox
                              checked={newMaintenanceRecord.reminderEnabled}
                              onCheckedChange={(checked) => 
                                setNewMaintenanceRecord({...newMaintenanceRecord, reminderEnabled: checked as boolean})
                              }
                            />
                            <Label className="text-sm">啟用提醒</Label>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2 col-span-3">
                        <Label>備註</Label>
                        <Input
                          value={newMaintenanceRecord.remarks}
                          onChange={(e) => setNewMaintenanceRecord({...newMaintenanceRecord, remarks: e.target.value})}
                          placeholder="請輸入備註"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        onClick={async () => {
                          if (!newMaintenanceRecord.maintenanceDate || !newMaintenanceRecord.content) {
                            toast.error("請填寫必填欄位");
                            return;
                          }
                          if (!addMaintenanceAsset?.id) {
                            toast.error("無法取得資產資訊");
                            return;
                          }
                          try {
                            // 調用 API 保存到資料庫
                            const response = await fixedAssetService.createMaintenanceRecord({
                              fixedAssetId: addMaintenanceAsset.id,
                              maintenanceDate: newMaintenanceRecord.maintenanceDate,
                              maintenanceTime: newMaintenanceRecord.maintenanceTime || null,
                              maintenanceType: newMaintenanceRecord.maintenanceType,
                              content: newMaintenanceRecord.content,
                              performer: newMaintenanceRecord.performer || null,
                              cost: newMaintenanceRecord.cost || 0,
                              nextMaintenanceDate: newMaintenanceRecord.nextMaintenanceDate || null,
                              reminderDays: newMaintenanceRecord.reminderDays || 7,
                              reminderEnabled: newMaintenanceRecord.reminderEnabled,
                              remarks: newMaintenanceRecord.remarks || null
                            });
                            
                            if (response.success && response.data) {
                              // 成功後更新本地列表
                              setEditMaintenanceRecords([...editMaintenanceRecords, response.data]);
                              setNewMaintenanceRecord({
                                maintenanceDate: "",
                                maintenanceTime: "",
                                maintenanceType: "定期保養",
                                content: "",
                                performer: "",
                                cost: 0,
                                nextMaintenanceDate: "",
                                reminderDays: 7,
                                reminderEnabled: false,
                                remarks: ""
                              });
                              toast.success("已新增保養紀錄並保存到資料庫");
                            } else {
                              toast.error(response.error || "新增保養紀錄失敗");
                            }
                          } catch (error) {
                            console.error("新增保養紀錄失敗:", error);
                            toast.error("新增保養紀錄失敗，請稍後再試");
                          }
                        }}
                        className="gap-1"
                      >
                        <Plus className="w-4 h-4" />
                        新增紀錄
                      </Button>
                    </div>
                  </div>

                  {/* 現有紀錄列表 */}
                  <div className="space-y-2">
                    <h4 className="font-semibold">現有紀錄 ({editMaintenanceRecords.length} 筆)</h4>
                    <div className="overflow-x-auto border rounded-lg">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-10">操作</TableHead>
                            <TableHead>日期</TableHead>
                            <TableHead>時間</TableHead>
                            <TableHead>類型</TableHead>
                            <TableHead>保養內容</TableHead>
                            <TableHead>執行人員</TableHead>
                            <TableHead className="text-right">費用</TableHead>
                            <TableHead>下次保養</TableHead>
                            <TableHead>提醒</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {editMaintenanceRecords.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                                尚無維護保養紀錄
                              </TableCell>
                            </TableRow>
                          ) : (
                            editMaintenanceRecords.map((record) => (
                              <TableRow key={record.id}>
                                <TableCell>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={async () => {
                                      if (!confirm("確定要刪除此紀錄嗎？")) {
                                        return;
                                      }
                                      try {
                                        // 調用 API 從資料庫刪除
                                        const response = await fixedAssetService.deleteMaintenanceRecord(record.id);
                                        if (response.success) {
                                          // 成功後更新本地列表
                                          setEditMaintenanceRecords(editMaintenanceRecords.filter(r => r.id !== record.id));
                                          toast.success("已刪除紀錄");
                                        } else {
                                          toast.error(response.error || "刪除紀錄失敗");
                                        }
                                      } catch (error) {
                                        console.error("刪除紀錄失敗:", error);
                                        toast.error("刪除紀錄失敗，請稍後再試");
                                      }
                                    }}
                                  >
                                    <Trash2 className="w-4 h-4 text-destructive" />
                                  </Button>
                                </TableCell>
                                <TableCell className="font-medium">{formatDateOnly(record.maintenanceDate)}</TableCell>
                                <TableCell>{record.maintenanceTime}</TableCell>
                                <TableCell>
                                  <Badge variant="outline">{record.maintenanceType}</Badge>
                                </TableCell>
                                <TableCell className="max-w-[200px] truncate">{record.content}</TableCell>
                                <TableCell>{record.performer}</TableCell>
                                <TableCell className="text-right">
                                  {record.cost > 0 ? `NT$ ${record.cost.toLocaleString()}` : "-"}
                                </TableCell>
                                <TableCell>{formatDateOnly(record.nextMaintenanceDate)}</TableCell>
                                <TableCell>
                                  {record.reminderEnabled ? (
                                    <Badge className="bg-success text-success-foreground gap-1">
                                      <Bell className="w-3 h-3" />
                                      {record.reminderDays}天前
                                    </Badge>
                                  ) : (
                                    <span className="text-muted-foreground">-</span>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-4 justify-end pt-4 border-t border-border">
                    <Button variant="outline" onClick={() => {
                      setAddMaintenanceAsset(null);
                      setEditMaintenanceRecords([]);
                    }}>
                      取消
                    </Button>
                    <Button onClick={async () => {
                      // 重新載入資產資料以刷新維護保養紀錄
                      await loadFixedAssets();
                      
                      // 如果編輯對話框是打開的，更新 editAsset 的維護保養紀錄
                      if (editAsset && addMaintenanceAsset && editAsset.id === addMaintenanceAsset.id) {
                        try {
                          // 重新載入該資產的詳細資料（包括最新的維護保養紀錄）
                          const assetResponse = await fixedAssetService.getFixedAssetById(editAsset.id);
                          if (assetResponse.success && assetResponse.data) {
                            setEditAsset({
                              ...assetResponse.data,
                              attachments: editAsset.attachments || [],
                              images: editAsset.images || []
                            });
                          }
                        } catch (error) {
                          console.error("載入資產詳情失敗:", error);
                          // 如果載入失敗，至少更新 maintenanceRecords
                          setEditAsset({
                            ...editAsset,
                            maintenanceRecords: editMaintenanceRecords
                          });
                        }
                      }
                      
                      toast.success("維護保養紀錄已更新");
                      setAddMaintenanceAsset(null);
                      setEditMaintenanceRecords([]);
                    }}>
                      完成
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </>
  );
}
