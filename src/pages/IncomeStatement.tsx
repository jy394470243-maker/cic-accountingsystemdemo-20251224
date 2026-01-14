import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { reportService } from "@/services/reportService";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon, Download, Printer, Search, Plus, X } from "lucide-react";
import { format, startOfMonth, endOfMonth, startOfQuarter, endOfQuarter, startOfYear, endOfYear, subMonths, subQuarters, subYears } from "date-fns";
import { cn } from "@/lib/utils";
import type { DateRange } from "react-day-picker";

interface AccountItem {
  code: string;
  name: string;
  amount?: number;
  hasVoucher: boolean;
}

export default function IncomeStatement() {
  const { toast } = useToast();
  const [revenue, setRevenue] = useState<AccountItem[]>([]);
  const [expenses, setExpenses] = useState<AccountItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1), 
    to: new Date() 
  });
  const [dateRange2, setDateRange2] = useState<DateRange | undefined>();
  const [showComparison, setShowComparison] = useState(false);
  const [quickSelect, setQuickSelect] = useState("");
  const [quickSelect2, setQuickSelect2] = useState("");
  const [department, setDepartment] = useState("");
  const [project, setProject] = useState("");
  const [hideZeroBalance, setHideZeroBalance] = useState(false);
  const [hideNoVoucher, setHideNoVoucher] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const handleQuickSelect = (value: string, isSecondPeriod = false) => {
    if (isSecondPeriod) {
      setQuickSelect2(value);
    } else {
      setQuickSelect(value);
    }
    const today = new Date();
    
    let range: DateRange | undefined;
    switch (value) {
      case "month":
        range = { from: startOfMonth(today), to: endOfMonth(today) };
        break;
      case "quarter":
        range = { from: startOfQuarter(today), to: endOfQuarter(today) };
        break;
      case "year":
        range = { from: startOfYear(today), to: endOfYear(today) };
        break;
    }
    
    if (isSecondPeriod) {
      setDateRange2(range);
    } else {
      setDateRange(range);
    }
  };

  const handleComparisonQuickSelect = (value: string) => {
    setQuickSelect2(value);
    
    // 根據主要快速選擇的期間類型來計算比較期間
    const today = new Date();
    let range: DateRange | undefined;
    
    // 如果有使用快速選擇，根據快速選擇的類型來計算比較期間
    if (quickSelect) {
      switch (value) {
        case "lastMonth":
          // 根據主要快速選擇決定基準日期
          const baseMonth = quickSelect === "month" ? today : 
                           quickSelect === "quarter" ? startOfQuarter(today) :
                           quickSelect === "year" ? startOfYear(today) : today;
          const prevMonth = subMonths(baseMonth, 1);
          range = { 
            from: startOfMonth(prevMonth), 
            to: endOfMonth(prevMonth) 
          };
          break;
        case "lastQuarter":
          const baseQuarter = quickSelect === "month" ? today :
                             quickSelect === "quarter" ? today :
                             quickSelect === "year" ? startOfYear(today) : today;
          const prevQuarter = subQuarters(baseQuarter, 1);
          range = { 
            from: startOfQuarter(prevQuarter), 
            to: endOfQuarter(prevQuarter) 
          };
          break;
        case "lastYear":
          const baseYear = quickSelect === "month" ? today :
                          quickSelect === "quarter" ? today :
                          quickSelect === "year" ? today : today;
          const prevYear = subYears(baseYear, 1);
          range = { 
            from: startOfYear(prevYear), 
            to: endOfYear(prevYear) 
          };
          break;
      }
    } else if (dateRange?.from && dateRange?.to) {
      // 如果沒有使用快速選擇，則基於手動選擇的日期區間計算
      const baseFrom = dateRange.from;
      const baseTo = dateRange.to;
      
      switch (value) {
        case "lastMonth":
          range = { 
            from: subMonths(baseFrom, 1), 
            to: subMonths(baseTo, 1) 
          };
          break;
        case "lastQuarter":
          range = { 
            from: subQuarters(baseFrom, 1), 
            to: subQuarters(baseTo, 1) 
          };
          break;
        case "lastYear":
          range = { 
            from: subYears(baseFrom, 1), 
            to: subYears(baseTo, 1) 
          };
          break;
      }
    } else {
      toast({
        title: "請先選擇第一期日期",
        description: "需要先設定第一期日期才能自動計算比較期間",
        variant: "destructive",
      });
      return;
    }
    
    setDateRange2(range);
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const response = await reportService.getIncomeStatement();
      
      if (response.success && response.data) {
        setRevenue(response.data.revenue || []);
        setExpenses(response.data.expenses || []);
        setShowReport(true);
        toast({
          title: "查詢成功",
          description: "報表資料已更新",
        });
      } else {
        toast({
          title: "查詢失敗",
          description: "無法取得損益表資料",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Failed to fetch income statement:', error);
      toast({
        title: "載入失敗",
        description: "無法連接到後端服務，請確認 API 服務是否正常運作",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterAccounts = (accounts: AccountItem[]) => {
    return accounts.filter(account => {
      if (hideZeroBalance && account.amount === 0) return false;
      if (hideNoVoucher && !account.hasVoucher) return false;
      return true;
    });
  };

  const filteredRevenue = filterAccounts(revenue);
  const filteredExpenses = filterAccounts(expenses);

  const totalRevenue = filteredRevenue.reduce((sum, item) => sum + item.amount, 0);
  const totalExpenses = filteredExpenses.reduce((sum, item) => sum + item.amount, 0);
  const netIncome = totalRevenue - totalExpenses;

  const handleExport = () => {
    const XLSX = require('xlsx');
    const wb = XLSX.utils.book_new();
    
    // 建立工作表資料
    const wsData: any[][] = [];
    
    const dateStr = dateRange?.from && dateRange?.to 
      ? `${format(dateRange.from, 'yyyy/MM/dd')} ~ ${format(dateRange.to, 'yyyy/MM/dd')}` 
      : '';
    
    // 標題行
    wsData.push(['文中餐飲連鎖集團股份有限公司']);
    wsData.push(['綜合損益表']);
    wsData.push([`期間：${dateStr}`, '', '', '', `列印日期:${format(new Date(), 'yyyy/MM/dd')}`]);
    wsData.push(['', '', '', '', '頁次：1/1']);
    wsData.push([]);
    
    // 表頭
    wsData.push(['會計項目', '金額', '合計金額', '百分比', '累計金額', '百分比']);
    
    // 營業收入
    wsData.push(['營業收入', '', '', '', '', '']);
    wsData.push(['  銷貨收入', '', '', '', '', '']);
    filteredRevenue.forEach(item => {
      const percentage = ((item.amount / totalRevenue) * 100).toFixed(2);
      wsData.push([`    ${item.name}`, item.amount, '', percentage + '%', '', '']);
    });
    wsData.push(['  銷貨收入淨額', '', '', '', '', '']);
    wsData.push(['營業收入淨額', '', totalRevenue, '100.00%', totalRevenue, '100.00%']);
    wsData.push([]);
    
    // 營業成本
    wsData.push(['營業成本', '', '', '', '', '']);
    const costItems = filteredExpenses.filter(e => e.code.startsWith('5'));
    const totalCost = costItems.reduce((sum, item) => sum + item.amount, 0);
    costItems.forEach(item => {
      const percentage = ((item.amount / totalRevenue) * 100).toFixed(2);
      wsData.push([`  ${item.name}`, item.amount, '', percentage + '%', '', '']);
    });
    const costPercentage = ((totalCost / totalRevenue) * 100).toFixed(2);
    wsData.push(['營業成本(買賣業)', '', totalCost, costPercentage + '%', totalCost, costPercentage + '%']);
    wsData.push([]);
    
    // 營業費用
    wsData.push(['營業費用', '', '', '', '', '']);
    const expenseItems = filteredExpenses.filter(e => e.code.startsWith('6'));
    expenseItems.forEach(item => {
      const percentage = ((item.amount / totalRevenue) * 100).toFixed(2);
      wsData.push([`  ${item.name}`, item.amount, '', percentage + '%', '', '']);
    });
    const totalOperatingExpenses = expenseItems.reduce((sum, item) => sum + item.amount, 0);
    const expensePercentage = ((totalOperatingExpenses / totalRevenue) * 100).toFixed(2);
    wsData.push(['營業費用總額', '', totalOperatingExpenses, expensePercentage + '%', totalOperatingExpenses, expensePercentage + '%']);
    wsData.push([]);
    
    // 本期淨利
    const netIncomePercentage = ((netIncome / totalRevenue) * 100).toFixed(2);
    wsData.push(['本期淨利(淨損)', '', netIncome, netIncomePercentage + '%', netIncome, netIncomePercentage + '%']);
    
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    
    // 設定欄寬
    ws['!cols'] = [
      { wch: 25 },
      { wch: 15 },
      { wch: 15 },
      { wch: 10 },
      { wch: 15 },
      { wch: 10 }
    ];
    
    XLSX.utils.book_append_sheet(wb, ws, '綜合損益表');
    XLSX.writeFile(wb, `綜合損益表_${format(new Date(), 'yyyyMMdd')}.xlsx`);
    
    toast({
      title: "匯出成功",
      description: "綜合損益表已匯出為 Excel 檔案",
    });
  };

  const handlePrint = () => {
    window.print();
    toast({
      title: "列印預覽",
      description: "已開啟列印預覽",
    });
  };

  return (
    <>
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-area, .print-area * {
            visibility: visible;
          }
          .print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px;
          }
          .no-print {
            display: none !important;
          }
          @page {
            size: A4;
            margin: 1cm;
          }
        }
      `}</style>
      <main className="p-6 pt-4 w-full">
          <div className="space-y-6 w-full">
            {/* 頁面標題 */}
            <div className="flex justify-between items-center no-print">
              <div>
                <h1 className="text-2xl font-semibold text-foreground">綜合損益表</h1>
                <p className="text-muted-foreground mt-1">Income Statement</p>
              </div>
              {showReport && (
                <div className="flex gap-3">
                  <Button variant="default" onClick={handleExport}>
                    <Download className="w-4 h-4 mr-2" />
                    匯出 Excel
                  </Button>
                  <Button variant="default" onClick={handlePrint}>
                    <Printer className="w-4 h-4 mr-2" />
                    列印
                  </Button>
                </div>
              )}
            </div>

            {/* 篩選條件 */}
            <Card className="w-full no-print">
              <CardHeader>
                <CardTitle>篩選條件</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-4 items-end">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end flex-1">
                      <div className="space-y-2">
                        <Label>快速選擇</Label>
                        <Select value={quickSelect} onValueChange={handleQuickSelect}>
                          <SelectTrigger>
                            <SelectValue placeholder="選擇期間" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="month">當月</SelectItem>
                            <SelectItem value="quarter">當季</SelectItem>
                            <SelectItem value="year">當年</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2 lg:col-span-2">
                        <Label>日期區間</Label>
                        <div className="flex gap-2">
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  "flex-1 justify-start text-left font-normal",
                                  !dateRange?.from && "text-muted-foreground"
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {dateRange?.from && dateRange?.to ? (
                                  `${format(dateRange.from, "yyyy-MM-dd")} ~ ${format(dateRange.to, "yyyy-MM-dd")}`
                                ) : (
                                  "請選擇日期區間"
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0 bg-background z-50" align="start">
                              <Calendar
                                mode="range"
                                selected={dateRange}
                                onSelect={setDateRange}
                                numberOfMonths={2}
                                initialFocus
                                className="pointer-events-auto"
                              />
                            </PopoverContent>
                          </Popover>
                          {!showComparison ? (
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => setShowComparison(true)}
                              title="新增比較期間"
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => {
                                setShowComparison(false);
                                setDateRange2(undefined);
                                setQuickSelect2("");
                              }}
                              title="移除比較期間"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>部門</Label>
                        <Select value={department} onValueChange={setDepartment}>
                          <SelectTrigger>
                            <SelectValue placeholder="全部部門" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">全部部門</SelectItem>
                            <SelectItem value="accounting">會計部</SelectItem>
                            <SelectItem value="sales">業務部</SelectItem>
                            <SelectItem value="it">資訊部</SelectItem>
                            <SelectItem value="hr">人資部</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>專案</Label>
                        <Select value={project} onValueChange={setProject}>
                          <SelectTrigger>
                            <SelectValue placeholder="全部專案" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">全部專案</SelectItem>
                            <SelectItem value="A">A專案</SelectItem>
                            <SelectItem value="B">B專案</SelectItem>
                            <SelectItem value="C">C專案</SelectItem>
                            <SelectItem value="D">D專案</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <Button onClick={handleSearch} variant="default" disabled={loading}>
                      <Search className="w-4 h-4 mr-2" />
                      {loading ? "查詢中..." : "查詢"}
                    </Button>
                  </div>

                  {showComparison && (
                    <div className="flex gap-4 items-end pt-2 border-t">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end flex-1">
                        <div className="space-y-2">
                          <Label>比較期間快速選擇</Label>
                          <Select value={quickSelect2} onValueChange={handleComparisonQuickSelect}>
                            <SelectTrigger>
                              <SelectValue placeholder="選擇期間" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="lastMonth">上月</SelectItem>
                              <SelectItem value="lastQuarter">上季</SelectItem>
                              <SelectItem value="lastYear">去年</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2 lg:col-span-2">
                          <Label>比較日期區間</Label>
                          <div className="flex gap-2">
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  className={cn(
                                    "flex-1 justify-start text-left font-normal",
                                    !dateRange2?.from && "text-muted-foreground"
                                  )}
                                >
                                  <CalendarIcon className="mr-2 h-4 w-4" />
                                  {dateRange2?.from && dateRange2?.to ? (
                                    `${format(dateRange2.from, "yyyy-MM-dd")} ~ ${format(dateRange2.to, "yyyy-MM-dd")}`
                                  ) : (
                                    "請選擇比較日期區間"
                                  )}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0 bg-background z-50" align="start">
                                <Calendar
                                  mode="range"
                                  selected={dateRange2}
                                  onSelect={setDateRange2}
                                  numberOfMonths={2}
                                  initialFocus
                                  className="pointer-events-auto"
                                />
                              </PopoverContent>
                            </Popover>
                            <Button
                              variant="outline"
                              size="icon"
                              className="invisible pointer-events-none"
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="lg:col-span-2"></div>
                      </div>
                      <div className="w-[88px]"></div>
                    </div>
                  )}

                  <Collapsible className="pt-2">
                    <div className="flex items-center gap-3">
                      <CollapsibleTrigger asChild>
                        <Button variant="ghost" size="sm" className="text-sm">
                          其他條件
                          <span className="ml-2">▼</span>
                        </Button>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="hideZero"
                              checked={hideZeroBalance}
                              onCheckedChange={(checked) => setHideZeroBalance(checked as boolean)}
                            />
                            <label
                              htmlFor="hideZero"
                              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                              隱藏金額為0
                            </label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="hideNoVoucher"
                              checked={hideNoVoucher}
                              onCheckedChange={(checked) => setHideNoVoucher(checked as boolean)}
                            />
                            <label
                              htmlFor="hideNoVoucher"
                              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                              隱藏無傳票
                            </label>
                          </div>
                        </div>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                </div>
              </CardContent>
            </Card>

            {/* 列印專用表頭 */}
            {showReport && (
            <div className="print-area hidden print:block">
              <div className="text-center mb-6">
                <h1 className="text-2xl font-bold">文中餐飲連鎖集團股份有限公司</h1>
                <h2 className="text-xl font-semibold mt-2">綜合損益表</h2>
                <div className="flex justify-between mt-4 text-sm">
                  <div>期間：{dateRange?.from && dateRange?.to 
                    ? `${format(dateRange.from, 'yyyy/MM/dd')} ~ ${format(dateRange.to, 'yyyy/MM/dd')}`
                    : ''}
                  </div>
                  <div>列印日期：{format(new Date(), 'yyyy/MM/dd')}</div>
                </div>
                <div className="text-right text-sm">
                  頁次：1/1
                </div>
              </div>
            </div>
            )}

            {/* 綜合損益表 */}
            {showReport && (
            <Card className="w-full print-area">
            <CardHeader>
              <CardTitle>損益明細</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                {/* 營業收入 */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-primary">營業收入</h3>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[100px]">科目代號</TableHead>
                        <TableHead>科目名稱</TableHead>
                        <TableHead className="text-right">
                          {showComparison && dateRange?.from && dateRange?.to
                            ? `第一期 (${format(dateRange.from, "yyyy/MM/dd")}~${format(dateRange.to, "yyyy/MM/dd")})`
                            : "金額"}
                        </TableHead>
                        {showComparison && (
                          <>
                            <TableHead className="text-right">
                              {dateRange2?.from && dateRange2?.to
                                ? `第二期 (${format(dateRange2.from, "yyyy/MM/dd")}~${format(dateRange2.to, "yyyy/MM/dd")})`
                                : "第二期"}
                            </TableHead>
                            <TableHead className="text-right">差異值</TableHead>
                            <TableHead className="text-right">成長率(%)</TableHead>
                          </>
                        )}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRevenue.map((item) => (
                        <TableRow key={item.code}>
                          <TableCell className="font-medium">{item.code}</TableCell>
                          <TableCell>{item.name}</TableCell>
                          <TableCell className="text-right">
                            NT$ {item.amount.toLocaleString()}
                          </TableCell>
                          {showComparison && (
                            <>
                              <TableCell className="text-right">
                                NT$ {(item.amount * 0.88).toLocaleString()}
                              </TableCell>
                              <TableCell className="text-right">
                                NT$ {(item.amount * 0.12).toLocaleString()}
                              </TableCell>
                              <TableCell className="text-right text-emerald-600">+13.6%</TableCell>
                            </>
                          )}
                        </TableRow>
                      ))}
                      <TableRow className="font-bold bg-muted">
                        <TableCell colSpan={2}>營業收入合計</TableCell>
                        <TableCell className="text-right">
                          NT$ {totalRevenue.toLocaleString()}
                        </TableCell>
                        {showComparison && (
                          <>
                            <TableCell className="text-right">
                              NT$ {(totalRevenue * 0.88).toLocaleString()}
                            </TableCell>
                            <TableCell className="text-right">
                              NT$ {(totalRevenue * 0.12).toLocaleString()}
                            </TableCell>
                            <TableCell className="text-right text-emerald-600">+13.6%</TableCell>
                          </>
                        )}
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>

                {/* 營業費用 */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-destructive">營業費用</h3>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[100px]">科目代號</TableHead>
                        <TableHead>科目名稱</TableHead>
                        <TableHead className="text-right">
                          {showComparison && dateRange?.from && dateRange?.to
                            ? `第一期 (${format(dateRange.from, "yyyy/MM/dd")}~${format(dateRange.to, "yyyy/MM/dd")})`
                            : "金額"}
                        </TableHead>
                        {showComparison && (
                          <>
                            <TableHead className="text-right">
                              {dateRange2?.from && dateRange2?.to
                                ? `第二期 (${format(dateRange2.from, "yyyy/MM/dd")}~${format(dateRange2.to, "yyyy/MM/dd")})`
                                : "第二期"}
                            </TableHead>
                            <TableHead className="text-right">差異值</TableHead>
                            <TableHead className="text-right">成長率(%)</TableHead>
                          </>
                        )}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredExpenses.map((item) => (
                        <TableRow key={item.code}>
                          <TableCell className="font-medium">{item.code}</TableCell>
                          <TableCell>{item.name}</TableCell>
                          <TableCell className="text-right">
                            NT$ {item.amount.toLocaleString()}
                          </TableCell>
                          {showComparison && (
                            <>
                              <TableCell className="text-right">
                                NT$ {(item.amount * 0.92).toLocaleString()}
                              </TableCell>
                              <TableCell className="text-right text-destructive">
                                NT$ {(item.amount * 0.08).toLocaleString()}
                              </TableCell>
                              <TableCell className="text-right text-destructive">+8.7%</TableCell>
                            </>
                          )}
                        </TableRow>
                      ))}
                      <TableRow className="font-bold bg-muted">
                        <TableCell colSpan={2}>營業費用合計</TableCell>
                        <TableCell className="text-right">
                          NT$ {totalExpenses.toLocaleString()}
                        </TableCell>
                        {showComparison && (
                          <>
                            <TableCell className="text-right">
                              NT$ {(totalExpenses * 0.92).toLocaleString()}
                            </TableCell>
                            <TableCell className="text-right text-destructive">
                              NT$ {(totalExpenses * 0.08).toLocaleString()}
                            </TableCell>
                            <TableCell className="text-right text-destructive">+8.7%</TableCell>
                          </>
                        )}
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>

                {/* 本期淨利 */}
                <Card className={cn(
                  "border-2",
                  netIncome >= 0 ? "bg-primary/5 border-primary" : "bg-destructive/5 border-destructive"
                )}>
                  <CardContent className="pt-6">
                    {!showComparison ? (
                      <div className="flex justify-between items-center text-xl font-bold">
                        <span>本期淨利（損）</span>
                        <span className={netIncome >= 0 ? "text-primary" : "text-destructive"}>
                          NT$ {netIncome.toLocaleString()}
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="text-xl font-bold mb-4">本期淨利（損）</div>
                        <div className="grid grid-cols-4 gap-4">
                          <div className="text-center">
                            <div className="text-sm text-muted-foreground mb-2">第一期</div>
                            <div className={cn("text-lg font-bold", netIncome >= 0 ? "text-primary" : "text-destructive")}>
                              NT$ {netIncome.toLocaleString()}
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm text-muted-foreground mb-2">第二期</div>
                            <div className={cn("text-lg font-bold", netIncome >= 0 ? "text-primary" : "text-destructive")}>
                              NT$ {(netIncome * 0.85).toLocaleString()}
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm text-muted-foreground mb-2">差異值</div>
                            <div className="text-lg font-bold text-emerald-600">
                              NT$ {(netIncome * 0.15).toLocaleString()}
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm text-muted-foreground mb-2">成長率</div>
                            <div className="text-lg font-bold text-emerald-600">
                              +17.6%
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
          )}
          </div>
        </main>
    </>
  );
}
