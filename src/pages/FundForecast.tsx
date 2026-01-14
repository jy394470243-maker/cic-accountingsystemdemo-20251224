import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon, Download, Printer, Search, TrendingUp, TrendingDown, Wallet } from "lucide-react";
import { format, startOfMonth, endOfMonth, startOfQuarter, endOfQuarter, startOfYear, endOfYear, addMonths } from "date-fns";
import { cn } from "@/lib/utils";
import type { DateRange } from "react-day-picker";

interface FundForecastItem {
  date: string;
  receivableAmount: number;
  receivableCheck: number;
  payableAmount: number;
  payableCheck: number;
  estimatedBalance: number;
}

export default function FundForecast() {
  const { toast } = useToast();
  const [forecastData, setForecastData] = useState<FundForecastItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(),
    to: addMonths(new Date(), 3)
  });
  const [quickSelect, setQuickSelect] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [showReport, setShowReport] = useState(false);

  const handleQuickSelect = (value: string) => {
    setQuickSelect(value);
    const today = new Date();
    
    let range: DateRange | undefined;
    switch (value) {
      case "month":
        range = { from: today, to: endOfMonth(today) };
        break;
      case "quarter":
        range = { from: today, to: endOfQuarter(today) };
        break;
      case "halfYear":
        range = { from: today, to: addMonths(today, 6) };
        break;
      case "year":
        range = { from: today, to: endOfYear(today) };
        break;
    }
    setDateRange(range);
  };

  // 初始餘額
  const cashBalance = 102020;
  const bankBalance = 1709716;

  const handleSearch = async () => {
    try {
      setLoading(true);
      
      // 模擬資料 - 根據圖片格式
      const mockData: FundForecastItem[] = [
        { date: "期初開帳", receivableAmount: 13400, receivableCheck: 0, payableAmount: -40700, payableCheck: 0, estimatedBalance: 1784436 },
        { date: "2022/02/01", receivableAmount: 7250, receivableCheck: 0, payableAmount: -113400, payableCheck: 0, estimatedBalance: 1678286 },
        { date: "2022/02/10", receivableAmount: 139500, receivableCheck: 0, payableAmount: 0, payableCheck: 0, estimatedBalance: 1817786 },
        { date: "2022/02/15", receivableAmount: 0, receivableCheck: 0, payableAmount: -7395, payableCheck: 0, estimatedBalance: 1810391 },
        { date: "2022/02/20", receivableAmount: 2388, receivableCheck: 0, payableAmount: -14390, payableCheck: 0, estimatedBalance: 1798389 },
        { date: "2022/03/01", receivableAmount: 19430, receivableCheck: 0, payableAmount: 0, payableCheck: 0, estimatedBalance: 1817819 },
        { date: "2022/03/10", receivableAmount: -11550, receivableCheck: 0, payableAmount: -3400, payableCheck: 0, estimatedBalance: 1802869 },
        { date: "2022/03/15", receivableAmount: 0, receivableCheck: 0, payableAmount: -71045, payableCheck: 0, estimatedBalance: 1731824 },
        { date: "2022/03/20", receivableAmount: 2100, receivableCheck: 0, payableAmount: -6426, payableCheck: 0, estimatedBalance: 1727498 },
        { date: "2022/04/01", receivableAmount: 16545, receivableCheck: 0, payableAmount: 0, payableCheck: 0, estimatedBalance: 1744043 },
        { date: "2022/04/05", receivableAmount: 4988, receivableCheck: 0, payableAmount: 0, payableCheck: 0, estimatedBalance: 1749031 },
        { date: "2022/04/10", receivableAmount: 0, receivableCheck: 0, payableAmount: -10000, payableCheck: 0, estimatedBalance: 1739031 },
        { date: "2022/04/15", receivableAmount: 0, receivableCheck: 0, payableAmount: -21671, payableCheck: 0, estimatedBalance: 1717360 },
        { date: "2022/04/20", receivableAmount: 3400, receivableCheck: 0, payableAmount: 0, payableCheck: 0, estimatedBalance: 1720760 },
        { date: "2022/05/01", receivableAmount: 28834, receivableCheck: 0, payableAmount: 0, payableCheck: 0, estimatedBalance: 1749594 },
        { date: "2022/05/05", receivableAmount: 2000, receivableCheck: 0, payableAmount: 0, payableCheck: 0, estimatedBalance: 1751594 },
        { date: "2022/05/10", receivableAmount: -27825, receivableCheck: 0, payableAmount: -100, payableCheck: 0, estimatedBalance: 1723669 },
      ];
      
      setForecastData(mockData);
      setShowReport(true);
      toast({
        title: "查詢成功",
        description: "資金預估資料已更新",
      });
    } catch (error) {
      console.error('Failed to fetch fund forecast:', error);
      toast({
        title: "載入失敗",
        description: "無法連接到後端服務",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const totalReceivableAmount = forecastData.reduce((sum, item) => sum + item.receivableAmount, 0);
  const totalReceivableCheck = forecastData.reduce((sum, item) => sum + item.receivableCheck, 0);
  const totalPayableAmount = forecastData.reduce((sum, item) => sum + item.payableAmount, 0);
  const totalPayableCheck = forecastData.reduce((sum, item) => sum + item.payableCheck, 0);
  const lastEstimatedBalance = forecastData.length > 0 ? forecastData[forecastData.length - 1].estimatedBalance : 0;

  const handleExport = () => {
    const XLSX = require('xlsx');
    const wb = XLSX.utils.book_new();
    
    const wsData: any[][] = [];
    
    wsData.push(['文中餐飲連鎖集團股份有限公司']);
    wsData.push(['資金預估表']);
    const dateStr = dateRange?.to ? `預估截止日：${format(dateRange.to, 'yyyy/MM/dd')}` : '';
    wsData.push([dateStr, '', '', '', '', `製表：${format(new Date(), 'yyyy/MM/dd')} 頁次：1`]);
    wsData.push([]);
    
    wsData.push(['日期', '應收帳款', '應收票據', '應付帳款', '應付票據', '預估餘額']);
    wsData.push(['現金', '', '', '', '', cashBalance]);
    wsData.push(['銀行存款', '', '', '', '', bankBalance]);
    
    forecastData.forEach(item => {
      wsData.push([
        item.date,
        item.receivableAmount,
        item.receivableCheck,
        item.payableAmount,
        item.payableCheck,
        item.estimatedBalance
      ]);
    });
    
    wsData.push(['總計', totalReceivableAmount, totalReceivableCheck, totalPayableAmount, totalPayableCheck, lastEstimatedBalance]);
    
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    
    ws['!cols'] = [
      { wch: 15 },
      { wch: 12 },
      { wch: 12 },
      { wch: 12 },
      { wch: 12 },
      { wch: 15 }
    ];
    
    XLSX.utils.book_append_sheet(wb, ws, '資金預估表');
    XLSX.writeFile(wb, `資金預估表_${format(new Date(), 'yyyyMMdd')}.xlsx`);
    
    toast({
      title: "匯出成功",
      description: "資金預估表已匯出為 Excel 檔案",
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
            size: A4 landscape;
            margin: 1cm;
          }
        }
      `}</style>
      <main className="p-6 pt-4 w-full">
          <div className="space-y-6 w-full">
            {/* 頁面標題 */}
            <div className="flex justify-between items-center no-print">
              <div>
                <h1 className="text-2xl font-semibold text-foreground">資金預估表</h1>
                <p className="text-muted-foreground mt-1">Fund Forecast Report</p>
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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
                  <div className="space-y-2">
                    <Label>快速選擇</Label>
                    <Select value={quickSelect} onValueChange={handleQuickSelect}>
                      <SelectTrigger>
                        <SelectValue placeholder="選擇期間" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="month">當月</SelectItem>
                        <SelectItem value="quarter">當季</SelectItem>
                        <SelectItem value="halfYear">半年</SelectItem>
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
                  </div>

                  <div className="space-y-2">
                    <Label>銀行帳戶</Label>
                    <Select value={bankAccount} onValueChange={setBankAccount}>
                      <SelectTrigger>
                        <SelectValue placeholder="全部帳戶" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">全部帳戶</SelectItem>
                        <SelectItem value="bank1">台灣銀行 - 活期存款</SelectItem>
                        <SelectItem value="bank2">中國信託 - 活期存款</SelectItem>
                        <SelectItem value="bank3">玉山銀行 - 活期存款</SelectItem>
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
              </CardContent>
            </Card>


            {/* 列印專用表頭 */}
            {showReport && (
              <div className="print-area hidden print:block">
                <div className="text-center mb-6">
                  <h1 className="text-2xl font-bold">文中餐飲連鎖集團股份有限公司</h1>
                  <h2 className="text-xl font-semibold mt-2">資金預估表</h2>
                  <div className="flex justify-between mt-4 text-sm">
                    <div>預估截止日：{dateRange?.to ? format(dateRange.to, 'yyyy/MM/dd') : ''}</div>
                    <div>製表：{format(new Date(), 'yyyy/MM/dd')} 頁次：1</div>
                  </div>
                </div>
              </div>
            )}

            {/* 資金預估表 */}
            {showReport && (
              <Card className="w-full print-area">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>資金預估明細</CardTitle>
                  <div className="text-sm text-muted-foreground">
                    預估截止日：{dateRange?.to ? format(dateRange.to, 'yyyy/MM/dd') : ''} | 製表：{format(new Date(), 'yyyy/MM/dd')} 頁次：1
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="whitespace-nowrap">日期</TableHead>
                          <TableHead className="text-right whitespace-nowrap">應收帳款</TableHead>
                          <TableHead className="text-right whitespace-nowrap">應收票據</TableHead>
                          <TableHead className="text-right whitespace-nowrap">應付帳款</TableHead>
                          <TableHead className="text-right whitespace-nowrap">應付票據</TableHead>
                          <TableHead className="text-right whitespace-nowrap">預估餘額</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {/* 現金和銀行存款初始餘額 */}
                        <TableRow className="bg-primary/5">
                          <TableCell className="font-medium">現金</TableCell>
                          <TableCell className="text-right"></TableCell>
                          <TableCell className="text-right"></TableCell>
                          <TableCell className="text-right"></TableCell>
                          <TableCell className="text-right"></TableCell>
                          <TableCell className="text-right font-semibold">{cashBalance.toLocaleString()}</TableCell>
                        </TableRow>
                        <TableRow className="bg-primary/5">
                          <TableCell className="font-medium">銀行存款</TableCell>
                          <TableCell className="text-right"></TableCell>
                          <TableCell className="text-right"></TableCell>
                          <TableCell className="text-right"></TableCell>
                          <TableCell className="text-right"></TableCell>
                          <TableCell className="text-right font-semibold">{bankBalance.toLocaleString()}</TableCell>
                        </TableRow>
                        {/* 資料列 */}
                        {forecastData.map((item, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium">{item.date}</TableCell>
                            <TableCell className={cn("text-right", item.receivableAmount < 0 && "text-destructive")}>
                              {item.receivableAmount !== 0 ? item.receivableAmount.toLocaleString() : ''}
                            </TableCell>
                            <TableCell className={cn("text-right", item.receivableCheck < 0 && "text-destructive")}>
                              {item.receivableCheck !== 0 ? item.receivableCheck.toLocaleString() : ''}
                            </TableCell>
                            <TableCell className={cn("text-right", item.payableAmount < 0 && "text-destructive")}>
                              {item.payableAmount !== 0 ? item.payableAmount.toLocaleString() : ''}
                            </TableCell>
                            <TableCell className={cn("text-right", item.payableCheck < 0 && "text-destructive")}>
                              {item.payableCheck !== 0 ? item.payableCheck.toLocaleString() : ''}
                            </TableCell>
                            <TableCell className="text-right font-semibold">{item.estimatedBalance.toLocaleString()}</TableCell>
                          </TableRow>
                        ))}
                        {/* 總計列 */}
                        <TableRow className="font-bold bg-muted">
                          <TableCell>總計</TableCell>
                          <TableCell className={cn("text-right", totalReceivableAmount < 0 && "text-destructive")}>
                            {totalReceivableAmount.toLocaleString()}
                          </TableCell>
                          <TableCell className={cn("text-right", totalReceivableCheck < 0 && "text-destructive")}>
                            {totalReceivableCheck.toLocaleString()}
                          </TableCell>
                          <TableCell className={cn("text-right", totalPayableAmount < 0 && "text-destructive")}>
                            {totalPayableAmount.toLocaleString()}
                          </TableCell>
                          <TableCell className={cn("text-right", totalPayableCheck < 0 && "text-destructive")}>
                            {totalPayableCheck.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right">{lastEstimatedBalance.toLocaleString()}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
    </>
  );
}