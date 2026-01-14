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
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Download, Printer, FileText, CheckCircle2, XCircle } from "lucide-react";
import { AIAssistant } from "@/components/AIAssistant";
import { toast } from "sonner";
import { fixedAssetService, type FixedAsset } from "@/services/fixedAssetService";

interface InventoryItem {
  id: string;
  assetCode: string;
  assetName: string;
  category: string;
  department: string;
  custodian: string;
  location: string;
  expectedQty: number;
  actualQty: number;
  status: "待盤點" | "已盤點" | "異常";
  remarks: string;
}

const mockInventory: InventoryItem[] = [
  {
    id: "1",
    assetCode: "FA-2024-001",
    assetName: "Dell PowerEdge 伺服器",
    category: "電腦設備",
    department: "資訊部",
    custodian: "張三",
    location: "機房A區",
    expectedQty: 1,
    actualQty: 1,
    status: "已盤點",
    remarks: ""
  },
  {
    id: "2",
    assetCode: "FA-2024-002",
    assetName: "HP LaserJet 印表機",
    category: "辦公設備",
    department: "行政部",
    custodian: "李四",
    location: "辦公室3F",
    expectedQty: 1,
    actualQty: 0,
    status: "異常",
    remarks: "找不到設備"
  },
  {
    id: "3",
    assetCode: "FA-2023-045",
    assetName: "Toyota 公務車",
    category: "運輸設備",
    department: "業務部",
    custodian: "王五",
    location: "地下停車場",
    expectedQty: 1,
    actualQty: 0,
    status: "待盤點",
    remarks: ""
  }
];

export default function AssetInventory() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDepartment, setFilterDepartment] = useState("全部部門");
  const [filterStatus, setFilterStatus] = useState("全部狀態");
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const filteredInventory = inventory.filter((item) => {
    const matchDept = filterDepartment === "全部部門" || item.department === filterDepartment;
    const matchStatus = filterStatus === "全部狀態" || item.status === filterStatus;
    return matchDept && matchStatus;
  });

  const stats = {
    total: inventory.length,
    checked: inventory.filter((i) => i.status === "已盤點").length,
    abnormal: inventory.filter((i) => i.status === "異常").length,
    pending: inventory.filter((i) => i.status === "待盤點").length
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedItems(filteredInventory.map((i) => i.id));
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectItem = (itemId: string, checked: boolean) => {
    if (checked) {
      setSelectedItems([...selectedItems, itemId]);
    } else {
      setSelectedItems(selectedItems.filter((id) => id !== itemId));
    }
  };

  const handleExport = () => {
    toast.success("盤點清單已匯出");
  };

  const handlePrint = () => {
    toast.success("盤點清單已列印");
  };

  // 載入固定資產資料並轉換為盤點項目
  useEffect(() => {
    loadInventoryData();
  }, []);

  const loadInventoryData = async () => {
    setLoading(true);
    try {
      const response = await fixedAssetService.getFixedAssets();
      if (response.success && response.data) {
        // 將 FixedAsset 轉換為 InventoryItem
        const inventoryItems: InventoryItem[] = response.data.map((asset: FixedAsset) => ({
          id: asset.id,
          assetCode: asset.assetCode || '',
          assetName: asset.assetName || '',
          category: asset.category || '',
          department: asset.department || '',
          custodian: asset.custodian || '',
          location: asset.location || '',
          expectedQty: 1, // 每個資產預期數量為 1
          actualQty: 1, // 預設實際數量為 1（待盤點時可修改）
          status: "待盤點" as const, // 預設為待盤點
          remarks: asset.remarks || ''
        }));
        setInventory(inventoryItems);
      } else {
        toast.error(response.error || "無法載入固定資產資料");
      }
    } catch (error) {
      console.error("載入盤點資料失敗:", error);
      toast.error("無法載入盤點資料，請檢查網路連線");
    } finally {
      setLoading(false);
    }
  };

  // 動態取得部門列表
  const departments = Array.from(new Set(inventory.map(item => item.department).filter(Boolean)));

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      "待盤點": "bg-muted text-muted-foreground",
      "已盤點": "bg-success text-success-foreground",
      "異常": "bg-destructive text-destructive-foreground"
    };
    const icons: Record<string, React.ReactNode> = {
      "待盤點": <FileText className="w-3 h-3 mr-1" />,
      "已盤點": <CheckCircle2 className="w-3 h-3 mr-1" />,
      "異常": <XCircle className="w-3 h-3 mr-1" />
    };
    return (
      <Badge className={`${variants[status]} flex items-center w-fit`}>
        {icons[status]}
        {status}
      </Badge>
    );
  };

  return (
    <>
      <div className="p-6 pt-4 w-full">
        <div className="space-y-6 w-full">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-semibold text-foreground">資產盤點</h1>
            <p className="text-muted-foreground mt-1">進行固定資產實地盤點作業</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-card rounded-lg border border-border p-4">
              <div className="text-sm text-muted-foreground">總資產數</div>
              <div className="text-2xl font-bold text-foreground mt-1">{stats.total}</div>
            </div>
            <div className="bg-card rounded-lg border border-border p-4">
              <div className="text-sm text-muted-foreground">已盤點</div>
              <div className="text-2xl font-bold text-success mt-1">{stats.checked}</div>
            </div>
            <div className="bg-card rounded-lg border border-border p-4">
              <div className="text-sm text-muted-foreground">待盤點</div>
              <div className="text-2xl font-bold text-warning mt-1">{stats.pending}</div>
            </div>
            <div className="bg-card rounded-lg border border-border p-4">
              <div className="text-sm text-muted-foreground">異常</div>
              <div className="text-2xl font-bold text-destructive mt-1">{stats.abnormal}</div>
            </div>
          </div>

          {/* Filters and Actions */}
          <div className="w-full bg-card rounded-lg border border-border p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>保管部門</Label>
                <Select value={filterDepartment} onValueChange={setFilterDepartment}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="全部部門">全部部門</SelectItem>
                    {departments.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>盤點狀態</Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="全部狀態">全部狀態</SelectItem>
                    <SelectItem value="待盤點">待盤點</SelectItem>
                    <SelectItem value="已盤點">已盤點</SelectItem>
                    <SelectItem value="異常">異常</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={handleExport} className="gap-2">
                <Download className="w-4 h-4" />
                匯出清單
              </Button>
              <Button variant="outline" onClick={handlePrint} className="gap-2">
                <Printer className="w-4 h-4" />
                列印清單
              </Button>
            </div>
          </div>

          {/* Inventory Table */}
          <div className="w-full bg-card rounded-lg border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={selectedItems.length === filteredInventory.length && filteredInventory.length > 0}
                        onCheckedChange={handleSelectAll}
                      />
                    </TableHead>
                    <TableHead>資產編號</TableHead>
                    <TableHead>資產名稱</TableHead>
                    <TableHead>資產類別</TableHead>
                    <TableHead>保管部門</TableHead>
                    <TableHead>保管人</TableHead>
                    <TableHead>存放位置</TableHead>
                    <TableHead className="text-center">帳面數量</TableHead>
                    <TableHead className="text-center">實際數量</TableHead>
                    <TableHead>盤點狀態</TableHead>
                    <TableHead>備註</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={11} className="text-center py-8 text-muted-foreground">
                        載入中...
                      </TableCell>
                    </TableRow>
                  ) : filteredInventory.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={11} className="text-center py-8 text-muted-foreground">
                        查無盤點資料
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredInventory.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedItems.includes(item.id)}
                            onCheckedChange={(checked) => handleSelectItem(item.id, checked as boolean)}
                          />
                        </TableCell>
                        <TableCell className="font-medium">{item.assetCode}</TableCell>
                        <TableCell>{item.assetName}</TableCell>
                        <TableCell>{item.category}</TableCell>
                        <TableCell>{item.department}</TableCell>
                        <TableCell>{item.custodian}</TableCell>
                        <TableCell>{item.location}</TableCell>
                        <TableCell className="text-center">{item.expectedQty}</TableCell>
                        <TableCell className="text-center">
                          <span className={item.actualQty !== item.expectedQty ? "text-destructive font-semibold" : ""}>
                            {item.actualQty}
                          </span>
                        </TableCell>
                        <TableCell>{getStatusBadge(item.status)}</TableCell>
                        <TableCell className="text-muted-foreground">{item.remarks || "-"}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
