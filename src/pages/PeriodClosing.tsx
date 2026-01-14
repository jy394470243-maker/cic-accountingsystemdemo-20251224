import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Lock, Unlock, ArrowRight, CheckCircle2, AlertCircle, Clock, FileText, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";
import { AIAssistant } from "@/components/AIAssistant";

interface PeriodStatus {
  year: number;
  month: number;
  status: 'open' | 'closed';
  closedAt?: string;
  closedBy?: string;
}

interface CarryForwardRecord {
  id: string;
  fromYear: number;
  toYear: number;
  executedAt: string;
  executedBy: string;
  status: 'success' | 'pending' | 'failed';
  accountsCount: number;
}

// Mock data for period status
const mockPeriodStatus: PeriodStatus[] = [
  { year: 2024, month: 1, status: 'closed', closedAt: '2024-02-05 10:30', closedBy: 'admin' },
  { year: 2024, month: 2, status: 'closed', closedAt: '2024-03-05 09:15', closedBy: 'admin' },
  { year: 2024, month: 3, status: 'closed', closedAt: '2024-04-03 14:20', closedBy: 'admin' },
  { year: 2024, month: 4, status: 'closed', closedAt: '2024-05-06 11:00', closedBy: 'admin' },
  { year: 2024, month: 5, status: 'closed', closedAt: '2024-06-04 16:45', closedBy: 'admin' },
  { year: 2024, month: 6, status: 'closed', closedAt: '2024-07-05 10:00', closedBy: 'admin' },
  { year: 2024, month: 7, status: 'closed', closedAt: '2024-08-05 09:30', closedBy: 'admin' },
  { year: 2024, month: 8, status: 'closed', closedAt: '2024-09-04 15:00', closedBy: 'admin' },
  { year: 2024, month: 9, status: 'closed', closedAt: '2024-10-07 10:20', closedBy: 'admin' },
  { year: 2024, month: 10, status: 'closed', closedAt: '2024-11-05 11:45', closedBy: 'admin' },
  { year: 2024, month: 11, status: 'open' },
  { year: 2024, month: 12, status: 'open' },
];

const mockCarryForwardRecords: CarryForwardRecord[] = [
  { id: '1', fromYear: 2023, toYear: 2024, executedAt: '2024-01-02 09:00', executedBy: 'admin', status: 'success', accountsCount: 156 },
  { id: '2', fromYear: 2022, toYear: 2023, executedAt: '2023-01-03 10:30', executedBy: 'admin', status: 'success', accountsCount: 142 },
];

// Mock closing preview data
const mockClosingPreview = {
  revenue: [
    { code: '4100', name: '銷貨收入', balance: 5000000 },
    { code: '4200', name: '服務收入', balance: 1200000 },
    { code: '4300', name: '利息收入', balance: 50000 },
  ],
  expenses: [
    { code: '5100', name: '銷貨成本', balance: 3000000 },
    { code: '6100', name: '薪資費用', balance: 800000 },
    { code: '6200', name: '租金費用', balance: 120000 },
    { code: '6300', name: '水電費', balance: 45000 },
    { code: '6400', name: '折舊費用', balance: 200000 },
  ],
  netIncome: 2085000,
};

// Mock carry forward preview data
const mockCarryForwardPreview = {
  assets: [
    { code: '1100', name: '現金', balance: 2500000 },
    { code: '1200', name: '銀行存款', balance: 8500000 },
    { code: '1300', name: '應收帳款', balance: 3200000 },
    { code: '1500', name: '存貨', balance: 1800000 },
    { code: '1800', name: '固定資產', balance: 15000000 },
  ],
  liabilities: [
    { code: '2100', name: '應付帳款', balance: 2100000 },
    { code: '2200', name: '應付票據', balance: 1500000 },
    { code: '2500', name: '長期借款', balance: 5000000 },
  ],
  equity: [
    { code: '3100', name: '股本', balance: 10000000 },
    { code: '3200', name: '資本公積', balance: 2000000 },
    { code: '3300', name: '保留盈餘', balance: 10400000 },
  ],
};

type SortField = 'period' | 'status' | 'closedAt' | 'closedBy';
type SortDirection = 'asc' | 'desc';

export default function PeriodClosing() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("period-closing");
  const [selectedYear, setSelectedYear] = useState("2024");
  const [periodStatus, setPeriodStatus] = useState<PeriodStatus[]>(mockPeriodStatus);
  const [carryForwardRecords, setCarryForwardRecords] = useState<CarryForwardRecord[]>(mockCarryForwardRecords);
  
  // Sorting states
  const [sortField, setSortField] = useState<SortField>('period');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  
  // Dialog states
  const [closeDialogOpen, setCloseDialogOpen] = useState(false);
  const [reopenDialogOpen, setReopenDialogOpen] = useState(false);
  const [carryForwardDialogOpen, setCarryForwardDialogOpen] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodStatus | null>(null);
  const [carryForwardYear, setCarryForwardYear] = useState("2024");
  
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };
  
  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="w-4 h-4 text-muted-foreground" />;
    return sortDirection === 'asc' 
      ? <ArrowUp className="w-4 h-4 text-primary" />
      : <ArrowDown className="w-4 h-4 text-primary" />;
  };

  const years = ["2022", "2023", "2024", "2025"];

  const handleClosePeriod = (period: PeriodStatus) => {
    setSelectedPeriod(period);
    setCloseDialogOpen(true);
  };

  const handleReopenPeriod = (period: PeriodStatus) => {
    setSelectedPeriod(period);
    setReopenDialogOpen(true);
  };

  const confirmClosePeriod = () => {
    if (selectedPeriod) {
      setPeriodStatus(prev => prev.map(p => 
        p.year === selectedPeriod.year && p.month === selectedPeriod.month
          ? { ...p, status: 'closed', closedAt: format(new Date(), 'yyyy-MM-dd HH:mm'), closedBy: 'admin' }
          : p
      ));
      toast({
        title: "關帳成功",
        description: `${selectedPeriod.year}年${selectedPeriod.month}月已成功關帳`,
      });
    }
    setCloseDialogOpen(false);
    setSelectedPeriod(null);
  };

  const confirmReopenPeriod = () => {
    if (selectedPeriod) {
      setPeriodStatus(prev => prev.map(p => 
        p.year === selectedPeriod.year && p.month === selectedPeriod.month
          ? { ...p, status: 'open', closedAt: undefined, closedBy: undefined }
          : p
      ));
      toast({
        title: "重新開帳成功",
        description: `${selectedPeriod.year}年${selectedPeriod.month}月已重新開帳`,
      });
    }
    setReopenDialogOpen(false);
    setSelectedPeriod(null);
  };

  const handleCarryForward = () => {
    setCarryForwardDialogOpen(true);
  };

  const confirmCarryForward = () => {
    const newRecord: CarryForwardRecord = {
      id: String(carryForwardRecords.length + 1),
      fromYear: parseInt(carryForwardYear),
      toYear: parseInt(carryForwardYear) + 1,
      executedAt: format(new Date(), 'yyyy-MM-dd HH:mm'),
      executedBy: 'admin',
      status: 'success',
      accountsCount: mockCarryForwardPreview.assets.length + mockCarryForwardPreview.liabilities.length + mockCarryForwardPreview.equity.length,
    };
    setCarryForwardRecords(prev => [newRecord, ...prev]);
    toast({
      title: "結轉成功",
      description: `${carryForwardYear}年度期末餘額已成功結轉至${parseInt(carryForwardYear) + 1}年度期初`,
    });
    setCarryForwardDialogOpen(false);
  };

  const filteredPeriodStatus = periodStatus
    .filter(p => p.year === parseInt(selectedYear))
    .sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'period':
          comparison = a.month - b.month;
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
        case 'closedAt':
          comparison = (a.closedAt || '').localeCompare(b.closedAt || '');
          break;
        case 'closedBy':
          comparison = (a.closedBy || '').localeCompare(b.closedBy || '');
          break;
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });

  const totalRevenue = mockClosingPreview.revenue.reduce((sum, item) => sum + item.balance, 0);
  const totalExpenses = mockClosingPreview.expenses.reduce((sum, item) => sum + item.balance, 0);
  
  // Stats data for cards
  const closedCount = periodStatus.filter(p => p.year === parseInt(selectedYear) && p.status === 'closed').length;
  const openCount = periodStatus.filter(p => p.year === parseInt(selectedYear) && p.status === 'open').length;
  const lastClosed = periodStatus
    .filter(p => p.year === parseInt(selectedYear) && p.status === 'closed' && p.closedAt)
    .sort((a, b) => (b.closedAt || '').localeCompare(a.closedAt || ''))[0];

  return (
    <>
      <div className="p-6 pt-4 w-full space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">關帳及結轉管理</h1>
            <p className="text-muted-foreground mt-1">管理會計期間的關帳作業及年度結轉</p>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="period-closing" className="gap-2">
              <Lock className="w-4 h-4" />
              關帳管理
            </TabsTrigger>
            <TabsTrigger value="carry-forward" className="gap-2">
              <ArrowRight className="w-4 h-4" />
              結轉管理
            </TabsTrigger>
          </TabsList>

          {/* Period Closing Tab */}
          <TabsContent value="period-closing" className="space-y-6">
            {/* Stats Cards - Moved to top */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">已關帳期間</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">
                    {closedCount}
                  </div>
                  <p className="text-xs text-muted-foreground">個月份</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">開帳中期間</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-success">
                    {openCount}
                  </div>
                  <p className="text-xs text-muted-foreground">個月份</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">最近關帳</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-lg font-bold text-foreground">
                    {lastClosed?.closedAt?.split(' ')[0] || '-'}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {lastClosed ? `${lastClosed.year}年${lastClosed.month}月` : '-'}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>會計期間狀態</CardTitle>
                    <CardDescription>管理各月份的開帳/關帳狀態</CardDescription>
                  </div>
                  <Select value={selectedYear} onValueChange={setSelectedYear}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {years.map(year => (
                        <SelectItem key={year} value={year}>{year}年</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead 
                        className="whitespace-nowrap cursor-pointer hover:bg-muted/50"
                        onClick={() => handleSort('period')}
                      >
                        <div className="flex items-center gap-1">
                          期間
                          {getSortIcon('period')}
                        </div>
                      </TableHead>
                      <TableHead 
                        className="whitespace-nowrap cursor-pointer hover:bg-muted/50"
                        onClick={() => handleSort('status')}
                      >
                        <div className="flex items-center gap-1">
                          狀態
                          {getSortIcon('status')}
                        </div>
                      </TableHead>
                      <TableHead 
                        className="whitespace-nowrap cursor-pointer hover:bg-muted/50"
                        onClick={() => handleSort('closedAt')}
                      >
                        <div className="flex items-center gap-1">
                          關帳時間
                          {getSortIcon('closedAt')}
                        </div>
                      </TableHead>
                      <TableHead 
                        className="whitespace-nowrap cursor-pointer hover:bg-muted/50"
                        onClick={() => handleSort('closedBy')}
                      >
                        <div className="flex items-center gap-1">
                          操作人員
                          {getSortIcon('closedBy')}
                        </div>
                      </TableHead>
                      <TableHead className="whitespace-nowrap">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPeriodStatus.map((period) => (
                      <TableRow key={`${period.year}-${period.month}`}>
                        <TableCell className="font-medium">
                          {period.year}年{period.month}月
                        </TableCell>
                        <TableCell>
                          {period.status === 'closed' ? (
                            <Badge variant="secondary" className="gap-1">
                              <Lock className="w-3 h-3" />
                              已關帳
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="gap-1 text-success border-success">
                              <Unlock className="w-3 h-3" />
                              開帳中
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {period.closedAt || '-'}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {period.closedBy || '-'}
                        </TableCell>
                        <TableCell>
                          {period.status === 'open' ? (
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => handleClosePeriod(period)}
                              className="gap-1"
                            >
                              <Lock className="w-4 h-4" />
                              關帳
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleReopenPeriod(period)}
                              className="gap-1"
                            >
                              <Unlock className="w-4 h-4" />
                              重新開帳
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Carry Forward Tab */}
          <TabsContent value="carry-forward" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>年度結轉</CardTitle>
                    <CardDescription>將期末餘額結轉為下一年度期初餘額</CardDescription>
                  </div>
                  <Button onClick={handleCarryForward} className="gap-2">
                    <ArrowRight className="w-4 h-4" />
                    執行結轉
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="whitespace-nowrap">結轉年度</TableHead>
                      <TableHead className="whitespace-nowrap">目標年度</TableHead>
                      <TableHead className="whitespace-nowrap">執行時間</TableHead>
                      <TableHead className="whitespace-nowrap">執行人員</TableHead>
                      <TableHead className="whitespace-nowrap">科目數量</TableHead>
                      <TableHead className="whitespace-nowrap">狀態</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {carryForwardRecords.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell className="font-medium">{record.fromYear}年</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <ArrowRight className="w-4 h-4 text-muted-foreground" />
                            {record.toYear}年
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{record.executedAt}</TableCell>
                        <TableCell className="text-muted-foreground">{record.executedBy}</TableCell>
                        <TableCell>{record.accountsCount} 個科目</TableCell>
                        <TableCell>
                          {record.status === 'success' && (
                            <Badge className="gap-1 bg-success/10 text-success border-success">
                              <CheckCircle2 className="w-3 h-3" />
                              成功
                            </Badge>
                          )}
                          {record.status === 'pending' && (
                            <Badge variant="outline" className="gap-1">
                              <Clock className="w-3 h-3" />
                              處理中
                            </Badge>
                          )}
                          {record.status === 'failed' && (
                            <Badge variant="destructive" className="gap-1">
                              <AlertCircle className="w-3 h-3" />
                              失敗
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                    {carryForwardRecords.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          尚無結轉紀錄
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    關於結轉
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-2">
                  <p>結轉作業將上一會計年度的期末餘額，轉換為下一會計年度的期初餘額。</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>資產類科目：期末餘額 → 期初餘額</li>
                    <li>負債類科目：期末餘額 → 期初餘額</li>
                    <li>權益類科目：期末餘額 → 期初餘額</li>
                    <li>收入/費用類：餘額歸零並結轉至保留盈餘</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    注意事項
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-2">
                  <ul className="list-disc list-inside space-y-1">
                    <li>執行結轉前，請確認所有月份已完成關帳</li>
                    <li>結轉作業一旦執行，建議不要隨意重新開帳</li>
                    <li>如需調整，請使用調整分錄處理</li>
                    <li>結轉後請核對期初餘額與上年度期末餘額</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Close Period Dialog */}
      <Dialog open={closeDialogOpen} onOpenChange={setCloseDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>確認關帳 - {selectedPeriod?.year}年{selectedPeriod?.month}月</DialogTitle>
            <DialogDescription>
              關帳後將無法新增或修改該期間的傳票，請確認以下收入與費用資料正確
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {/* Revenue Section */}
            <div>
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-success"></span>
                收入類科目
              </h4>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>科目代碼</TableHead>
                    <TableHead>科目名稱</TableHead>
                    <TableHead className="text-right">餘額</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockClosingPreview.revenue.map(item => (
                    <TableRow key={item.code}>
                      <TableCell>{item.code}</TableCell>
                      <TableCell>{item.name}</TableCell>
                      <TableCell className="text-right text-success">
                        {item.balance.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-muted/50">
                    <TableCell colSpan={2} className="font-medium">收入合計</TableCell>
                    <TableCell className="text-right font-bold text-success">
                      {totalRevenue.toLocaleString()}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            {/* Expenses Section */}
            <div>
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-destructive"></span>
                費用類科目
              </h4>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>科目代碼</TableHead>
                    <TableHead>科目名稱</TableHead>
                    <TableHead className="text-right">餘額</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockClosingPreview.expenses.map(item => (
                    <TableRow key={item.code}>
                      <TableCell>{item.code}</TableCell>
                      <TableCell>{item.name}</TableCell>
                      <TableCell className="text-right text-destructive">
                        {item.balance.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-muted/50">
                    <TableCell colSpan={2} className="font-medium">費用合計</TableCell>
                    <TableCell className="text-right font-bold text-destructive">
                      {totalExpenses.toLocaleString()}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            {/* Net Income */}
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">本期淨利</span>
                  <span className="text-2xl font-bold text-primary">
                    {mockClosingPreview.netIncome.toLocaleString()}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCloseDialogOpen(false)}>取消</Button>
            <Button onClick={confirmClosePeriod} className="gap-2">
              <Lock className="w-4 h-4" />
              確認關帳
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reopen Period Dialog */}
      <Dialog open={reopenDialogOpen} onOpenChange={setReopenDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>確認重新開帳</DialogTitle>
            <DialogDescription>
              您確定要重新開啟 {selectedPeriod?.year}年{selectedPeriod?.month}月 嗎？
              重新開帳後可以新增或修改該期間的傳票。
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="bg-warning/10 border border-warning/20 rounded-lg p-4 text-sm">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-warning">注意事項</p>
                  <ul className="mt-2 space-y-1 text-muted-foreground">
                    <li>• 如已執行年度結轉，重新開帳可能影響下年度期初餘額</li>
                    <li>• 建議使用調整分錄來處理差異，而非重新開帳</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReopenDialogOpen(false)}>取消</Button>
            <Button variant="default" onClick={confirmReopenPeriod} className="gap-2">
              <Unlock className="w-4 h-4" />
              確認重新開帳
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Carry Forward Dialog */}
      <Dialog open={carryForwardDialogOpen} onOpenChange={setCarryForwardDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>執行年度結轉</DialogTitle>
            <DialogDescription>
              將選定年度的期末餘額結轉為下一年度的期初餘額
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {/* Year Selection */}
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">結轉年度</span>
              <Select value={carryForwardYear} onValueChange={setCarryForwardYear}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map(year => (
                    <SelectItem key={year} value={year}>{year}年</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <ArrowRight className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium">{parseInt(carryForwardYear) + 1}年</span>
            </div>

            {/* Preview Tables */}
            <div className="space-y-4">
              <h4 className="font-medium">結轉預覽 - 期末餘額</h4>
              
              {/* Assets */}
              <div>
                <h5 className="text-sm text-muted-foreground mb-2">資產類</h5>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>科目代碼</TableHead>
                      <TableHead>科目名稱</TableHead>
                      <TableHead className="text-right">期末餘額</TableHead>
                      <TableHead className="text-right">期初餘額</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockCarryForwardPreview.assets.map(item => (
                      <TableRow key={item.code}>
                        <TableCell>{item.code}</TableCell>
                        <TableCell>{item.name}</TableCell>
                        <TableCell className="text-right">{item.balance.toLocaleString()}</TableCell>
                        <TableCell className="text-right text-primary">{item.balance.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Liabilities */}
              <div>
                <h5 className="text-sm text-muted-foreground mb-2">負債類</h5>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>科目代碼</TableHead>
                      <TableHead>科目名稱</TableHead>
                      <TableHead className="text-right">期末餘額</TableHead>
                      <TableHead className="text-right">期初餘額</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockCarryForwardPreview.liabilities.map(item => (
                      <TableRow key={item.code}>
                        <TableCell>{item.code}</TableCell>
                        <TableCell>{item.name}</TableCell>
                        <TableCell className="text-right">{item.balance.toLocaleString()}</TableCell>
                        <TableCell className="text-right text-primary">{item.balance.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Equity */}
              <div>
                <h5 className="text-sm text-muted-foreground mb-2">權益類</h5>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>科目代碼</TableHead>
                      <TableHead>科目名稱</TableHead>
                      <TableHead className="text-right">期末餘額</TableHead>
                      <TableHead className="text-right">期初餘額</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockCarryForwardPreview.equity.map(item => (
                      <TableRow key={item.code}>
                        <TableCell>{item.code}</TableCell>
                        <TableCell>{item.name}</TableCell>
                        <TableCell className="text-right">{item.balance.toLocaleString()}</TableCell>
                        <TableCell className="text-right text-primary">{item.balance.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCarryForwardDialogOpen(false)}>取消</Button>
            <Button onClick={confirmCarryForward} className="gap-2">
              <ArrowRight className="w-4 h-4" />
              確認結轉
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
