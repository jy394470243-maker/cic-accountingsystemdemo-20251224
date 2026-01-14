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
import { Calendar as CalendarIcon, Download, Printer, Search } from "lucide-react";
import { format, startOfMonth, endOfMonth, startOfQuarter, endOfQuarter, startOfYear, endOfYear } from "date-fns";
import { cn } from "@/lib/utils";
import type { DateRange } from "react-day-picker";

interface TrialBalanceItem {
  code: string;
  name: string;
  debit: number;
  credit: number;
  hasVoucher: boolean;
}

export default function TrialBalance() {
  const { toast } = useToast();
  const [trialBalanceData, setTrialBalanceData] = useState<TrialBalanceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange | undefined>({ 
    from: new Date(new Date().getFullYear(), 0, 1), 
    to: new Date() 
  });
  const [quickSelect, setQuickSelect] = useState("");
  const [department, setDepartment] = useState("");
  const [project, setProject] = useState("");
  const [hideZeroBalance, setHideZeroBalance] = useState(false);
  const [hideNoVoucher, setHideNoVoucher] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const handleQuickSelect = (value: string) => {
    setQuickSelect(value);
    const today = new Date();
    
    switch (value) {
      case "month":
        setDateRange({ from: startOfMonth(today), to: endOfMonth(today) });
        break;
      case "quarter":
        setDateRange({ from: startOfQuarter(today), to: endOfQuarter(today) });
        break;
      case "year":
        setDateRange({ from: startOfYear(today), to: endOfYear(today) });
        break;
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const response = await reportService.getTrialBalance();
      
      if (response.success && response.data) {
        setTrialBalanceData(response.data);
        setShowReport(true);
        toast({
          title: "查詢成功",
          description: "報表資料已更新",
        });
      } else {
        toast({
          title: "查詢失敗",
          description: "無法取得試算表資料",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Failed to fetch trial balance:', error);
      toast({
        title: "載入失敗",
        description: "無法連接到後端服務，請確認 API 服務是否正常運作",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterAccounts = (accounts: TrialBalanceItem[]) => {
    return accounts.filter(account => {
      if (hideZeroBalance && account.debit === 0 && account.credit === 0) return false;
      if (hideNoVoucher && !account.hasVoucher) return false;
      return true;
    });
  };

  const filteredAccounts = filterAccounts(trialBalanceData);

  const totalDebit = filteredAccounts.reduce((sum, item) => sum + item.debit, 0);
  const totalCredit = filteredAccounts.reduce((sum, item) => sum + item.credit, 0);
  const isBalanced = totalDebit === totalCredit;

  const handleExport = () => {
    const XLSX = require('xlsx');
    const wb = XLSX.utils.book_new();
    
    // 建立工作表資料
    const wsData: any[][] = [];
    
    // 標題行
    wsData.push(['文中餐飲連鎖集團股份有限公司']);
    wsData.push(['試算表']);
    const dateStr = dateRange?.from && dateRange?.to 
      ? `${format(dateRange.from, 'yyyy/MM/dd')} ~ ${format(dateRange.to, 'yyyy/MM/dd')}` 
      : '';
    wsData.push([`期間：${dateStr}`, '', '', '', `列印日期:${format(new Date(), 'yyyy/MM/dd')}`]);
    wsData.push(['', '', '', '', '頁次：1/1']);
    wsData.push([]);
    
    // 表頭
    wsData.push(['會計項目', '項目名稱', '借方金額', '貸方金額']);
    
    // 資料
    filteredAccounts.forEach(item => {
      wsData.push([
        item.code,
        item.name,
        item.debit > 0 ? item.debit : '',
        item.credit > 0 ? item.credit : ''
      ]);
    });
    
    // 合計
    wsData.push(['總額', '', totalDebit, totalCredit]);
    
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    
    // 設定欄寬
    ws['!cols'] = [
      { wch: 12 },
      { wch: 25 },
      { wch: 15 },
      { wch: 15 }
    ];
    
    XLSX.utils.book_append_sheet(wb, ws, '試算表');
    XLSX.writeFile(wb, `試算表_${format(new Date(), 'yyyyMMdd')}.xlsx`);
    
    toast({
      title: "匯出成功",
      description: "試算表已匯出為 Excel 檔案",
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
                <h1 className="text-2xl font-semibold text-foreground">試算表</h1>
                <p className="text-muted-foreground mt-1">Trial Balance</p>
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
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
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
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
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
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="range"
                            selected={dateRange}
                            onSelect={setDateRange}
                            numberOfMonths={2}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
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

                    <div>
                    <Button className="w-full" variant="default" onClick={handleSearch} disabled={loading}>
                        <Search className="w-4 h-4 mr-2" />
                        {loading ? "查詢中..." : "查詢"}
                      </Button>
                    </div>
                  </div>

                  <Collapsible>
                    <div className="flex items-center gap-4">
                      <CollapsibleTrigger asChild>
                        <Button variant="ghost" size="sm" className="text-sm">
                          其他條件
                          <span className="ml-2">▼</span>
                        </Button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="flex-1">
                        <div className="flex gap-6">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="hideZero"
                              checked={hideZeroBalance}
                              onCheckedChange={(checked) => setHideZeroBalance(checked as boolean)}
                            />
                            <Label htmlFor="hideZero" className="text-sm font-normal cursor-pointer">
                              隱藏零餘額科目
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="hideNoVoucher"
                              checked={hideNoVoucher}
                              onCheckedChange={(checked) => setHideNoVoucher(checked as boolean)}
                            />
                            <Label htmlFor="hideNoVoucher" className="text-sm font-normal cursor-pointer">
                              隱藏無憑證科目
                            </Label>
                          </div>
                        </div>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                </div>
              </CardContent>
            </Card>

            {/* 平衡狀態提示 */}
            {!isBalanced && (
              <Card className="border-destructive bg-destructive/5 no-print">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 text-destructive font-semibold">
                  <span className="text-2xl">⚠️</span>
                  <span>警告：借貸不平衡！借方總計與貸方總計不相等。</span>
                </div>
              </CardContent>
            </Card>
            )}

            {/* 列印專用表頭 */}
            {showReport && (
            <div className="print-area hidden print:block">
              <div className="text-center mb-6">
                <h1 className="text-2xl font-bold">文中餐飲連鎖集團股份有限公司</h1>
                <h2 className="text-xl font-semibold mt-2">試算表</h2>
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

            {/* 試算表 */}
            {showReport && (
            <Card className="w-full print-area">
            <CardHeader>
              <CardTitle>試算明細</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[100px]">科目代號</TableHead>
                    <TableHead>科目名稱</TableHead>
                    <TableHead className="text-right w-[150px]">借方金額</TableHead>
                    <TableHead className="text-right w-[150px]">貸方金額</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAccounts.map((item) => (
                    <TableRow key={item.code}>
                      <TableCell className="font-medium">{item.code}</TableCell>
                      <TableCell>{item.name}</TableCell>
                      <TableCell className="text-right">
                        {item.debit > 0 ? `NT$ ${item.debit.toLocaleString()}` : "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        {item.credit > 0 ? `NT$ ${item.credit.toLocaleString()}` : "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="font-bold bg-muted">
                    <TableCell colSpan={2}>合計</TableCell>
                    <TableCell className={cn(
                      "text-right",
                      !isBalanced && "text-destructive"
                    )}>
                      NT$ {totalDebit.toLocaleString()}
                    </TableCell>
                    <TableCell className={cn(
                      "text-right",
                      !isBalanced && "text-destructive"
                    )}>
                      NT$ {totalCredit.toLocaleString()}
                    </TableCell>
                  </TableRow>
                  <TableRow className="font-bold bg-primary/10">
                    <TableCell colSpan={2}>差異</TableCell>
                    <TableCell colSpan={2} className={cn(
                      "text-right text-lg",
                      isBalanced ? "text-primary" : "text-destructive"
                    )}>
                      {isBalanced ? "✓ 平衡" : `NT$ ${Math.abs(totalDebit - totalCredit).toLocaleString()}`}
                    </TableCell>
                  </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        )}
      </div>
    </main>
  </>
  );
}
