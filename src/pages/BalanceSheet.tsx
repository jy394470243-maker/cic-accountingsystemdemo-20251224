import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { reportService } from "@/services/reportService";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon, Download, Printer, Search, Plus, X } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";

interface AccountItem {
  code: string;
  name: string;
  balance?: number;
  hasVoucher: boolean;
}

export default function BalanceSheet() {
  const { toast } = useToast();
  const [assets, setAssets] = useState<AccountItem[]>([]);
  const [liabilities, setLiabilities] = useState<AccountItem[]>([]);
  const [equity, setEquity] = useState<AccountItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [cutoffDate, setCutoffDate] = useState<Date | undefined>();
  const [cutoffDate2, setCutoffDate2] = useState<Date | undefined>();
  const [showComparison, setShowComparison] = useState(false);
  const [quickSelect, setQuickSelect] = useState("");
  const [quickSelect2, setQuickSelect2] = useState("");
  const [hideZeroBalance, setHideZeroBalance] = useState(false);
  const [hideNoVoucher, setHideNoVoucher] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const handleQuickSelect = (value: string, isSecondPeriod = false) => {
    if (isSecondPeriod) {
      setQuickSelect2(value);
    } else {
      setQuickSelect(value);
    }
    
    const now = new Date();
    let cutoff: Date;

    switch (value) {
      case "month":
        // 當月月底
        cutoff = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        break;
      case "quarter":
        // 當季季底
        const currentQuarter = Math.floor(now.getMonth() / 3);
        cutoff = new Date(now.getFullYear(), (currentQuarter + 1) * 3, 0);
        break;
      case "year":
        // 當年年底
        cutoff = new Date(now.getFullYear(), 11, 31);
        break;
      default:
        return;
    }

    if (isSecondPeriod) {
      setCutoffDate2(cutoff);
    } else {
      setCutoffDate(cutoff);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const response = await reportService.getBalanceSheet();
      
      if (response.success && response.data) {
        setAssets(response.data.assets || []);
        setLiabilities(response.data.liabilities || []);
        setEquity(response.data.equity || []);
        setShowReport(true);
        toast({
          title: "查詢成功",
          description: "報表資料已更新",
        });
      } else {
        toast({
          title: "查詢失敗",
          description: "無法取得資產負債表資料",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Failed to fetch balance sheet:', error);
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
      if (hideZeroBalance && account.balance === 0) return false;
      if (hideNoVoucher && !account.hasVoucher) return false;
      return true;
    });
  };

  const filteredAssets = filterAccounts(assets);
  const filteredLiabilities = filterAccounts(liabilities);
  const filteredEquity = filterAccounts(equity);

  const totalAssets = filteredAssets.reduce((sum, item) => sum + item.balance, 0);
  const totalLiabilities = filteredLiabilities.reduce((sum, item) => sum + item.balance, 0);
  const totalEquity = filteredEquity.reduce((sum, item) => sum + item.balance, 0);

  const handleExport = () => {
    const XLSX = require('xlsx');
    const wb = XLSX.utils.book_new();
    
    // 建立工作表資料
    const wsData: any[][] = [];
    
    // 標題行
    wsData.push(['文中餐飲連鎖集團股份有限公司']);
    wsData.push(['資產負債表']);
    wsData.push([`列印日期:${format(new Date(), 'yyyy/MM/dd')}`, '', '', `列印日期:${format(new Date(), 'yyyy/MM/dd')}`]);
    const dateStr = cutoffDate ? format(cutoffDate, 'yyyy年MM月dd日') : '';
    wsData.push([`截止日:${dateStr}`, '', '', '頁次：1/1']);
    wsData.push([]);
    
    // 表頭
    wsData.push(['資產項目', '金額', '合計', '負債及權益項目', '金額', '合計']);
    
    // 資產項目
    wsData.push(['流動資產', '', '', '流動負債', '', '']);
    const maxRows = Math.max(filteredAssets.length, filteredLiabilities.length);
    
    for (let i = 0; i < maxRows; i++) {
      const asset = filteredAssets[i];
      const liability = filteredLiabilities[i];
      wsData.push([
        asset ? `  ${asset.name}` : '',
        asset ? asset.balance : '',
        '',
        liability ? `  ${liability.name}` : '',
        liability ? liability.balance : '',
        ''
      ]);
    }
    
    // 資產小計
    wsData.push(['流動資產合計', '', totalAssets, '流動負債合計', '', totalLiabilities]);
    wsData.push([]);
    
    // 權益
    wsData.push(['', '', '', '權益', '', '']);
    filteredEquity.forEach(item => {
      wsData.push(['', '', '', `  ${item.name}`, item.balance, '']);
    });
    wsData.push(['', '', '', '權益合計', '', totalEquity]);
    wsData.push([]);
    
    // 總計
    wsData.push(['資產總計', '', totalAssets, '負債及權益總計', '', totalLiabilities + totalEquity]);
    
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    
    // 設定欄寬
    ws['!cols'] = [
      { wch: 20 },
      { wch: 15 },
      { wch: 15 },
      { wch: 20 },
      { wch: 15 },
      { wch: 15 }
    ];
    
    XLSX.utils.book_append_sheet(wb, ws, '資產負債表');
    XLSX.writeFile(wb, `資產負債表_${format(new Date(), 'yyyyMMdd')}.xlsx`);
    
    toast({
      title: "匯出成功",
      description: "資產負債表已匯出為 Excel 檔案",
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
                <h1 className="text-2xl font-semibold text-foreground">資產負債表</h1>
                <p className="text-muted-foreground mt-1">Balance Sheet</p>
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
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end flex-1">
                      <div className="space-y-2">
                        <Label>快速選擇</Label>
                        <Select value={quickSelect} onValueChange={handleQuickSelect}>
                          <SelectTrigger>
                            <SelectValue placeholder="選擇期間" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="month">當月底</SelectItem>
                            <SelectItem value="quarter">當季底</SelectItem>
                            <SelectItem value="year">當年底</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <Label>截止日</Label>
                        <div className="flex gap-2">
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  "flex-1 justify-start text-left font-normal",
                                  !cutoffDate && "text-muted-foreground"
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {cutoffDate ? format(cutoffDate, "yyyy年MM月dd日") : "請選擇截止日"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0 bg-background z-50" align="start">
                              <Calendar
                                mode="single"
                                selected={cutoffDate}
                                onSelect={setCutoffDate}
                                initialFocus
                                className="p-3 pointer-events-auto"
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
                                setCutoffDate2(undefined);
                              }}
                              title="移除比較期間"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>

                    <Button onClick={handleSearch} variant="default" disabled={loading}>
                      <Search className="w-4 h-4 mr-2" />
                      {loading ? "查詢中..." : "查詢"}
                    </Button>
                  </div>

                  {showComparison && (
                    <div className="flex gap-4 items-end pt-2 border-t">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
                        <div className="space-y-2">
                          <Label>快速選擇</Label>
                          <Select value={quickSelect2} onValueChange={(value) => handleQuickSelect(value, true)}>
                            <SelectTrigger>
                              <SelectValue placeholder="選擇期間" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="month">當月底</SelectItem>
                              <SelectItem value="quarter">當季底</SelectItem>
                              <SelectItem value="year">當年底</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2 md:col-span-2">
                          <Label>比較截止日</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full justify-start text-left font-normal",
                                  !cutoffDate2 && "text-muted-foreground"
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {cutoffDate2 ? format(cutoffDate2, "yyyy年MM月dd日") : "請選擇比較截止日"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0 bg-background z-50" align="start">
                              <Calendar
                                mode="single"
                                selected={cutoffDate2}
                                onSelect={setCutoffDate2}
                                initialFocus
                                className="p-3 pointer-events-auto"
                              />
                            </PopoverContent>
                          </Popover>
                        </div>
                      </div>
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
                              隱藏餘額為0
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

            {/* 報表內容 */}
            {showReport && (
            <Card className="w-full print-area">
              <CardContent className="p-6">
                {/* 報表表頭 */}
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-start">
                    <div className="text-sm text-muted-foreground">
                      公司名：文中餐飲連鎖集團股份有限公司
                    </div>
                    <div className="text-sm text-muted-foreground">
                      單位：TWD
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold">財務能表顯示名稱</h2>
                    <div className="flex gap-8 text-sm">
                      <span>
                        {cutoffDate 
                          ? `截止日: ${format(cutoffDate, "yyyy年M月d日")}`
                          : ""}
                      </span>
                      <span className="text-muted-foreground">(%)優先</span>
                    </div>
                  </div>
                </div>

                {/* 資產負債表 */}
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="w-[300px] font-semibold">財務能表顯示名稱</TableHead>
                        <TableHead className="text-right font-semibold w-[150px]">
                          {showComparison && cutoffDate
                            ? `第一期 (${format(cutoffDate, "yyyy/MM/dd")})`
                            : "金額"}
                        </TableHead>
                        {showComparison && (
                          <>
                            <TableHead className="text-right font-semibold w-[150px]">
                              {cutoffDate2
                                ? `第二期 (${format(cutoffDate2, "yyyy/MM/dd")})`
                                : "第二期"}
                            </TableHead>
                            <TableHead className="text-right font-semibold w-[120px]">差異值</TableHead>
                            <TableHead className="text-right font-semibold w-[100px]">成長率(%)</TableHead>
                          </>
                        )}
                        {!showComparison && (
                          <TableHead className="text-right font-semibold w-[100px]">(%)(優先)</TableHead>
                        )}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {/* 流動資產 */}
                      <TableRow className="bg-muted/30">
                        <TableCell className="font-medium">庫存現金</TableCell>
                        <TableCell className="text-right">{filteredAssets[0]?.balance.toLocaleString()}</TableCell>
                        {showComparison && (
                          <>
                            <TableCell className="text-right">{(filteredAssets[0]?.balance * 0.9).toLocaleString()}</TableCell>
                            <TableCell className="text-right">{(filteredAssets[0]?.balance * 0.1).toLocaleString()}</TableCell>
                            <TableCell className="text-right text-emerald-600">+11.1%</TableCell>
                          </>
                        )}
                        {!showComparison && <TableCell className="text-right">0</TableCell>}
                      </TableRow>
                      
                      {/* 銀行存款 */}
                      <TableRow className="font-medium">
                        <TableCell>銀行存款</TableCell>
                        <TableCell className="text-right">{filteredAssets[1]?.balance.toLocaleString()}</TableCell>
                        {showComparison && (
                          <>
                            <TableCell className="text-right">{(filteredAssets[1]?.balance * 0.85).toLocaleString()}</TableCell>
                            <TableCell className="text-right">{(filteredAssets[1]?.balance * 0.15).toLocaleString()}</TableCell>
                            <TableCell className="text-right text-emerald-600">+17.6%</TableCell>
                          </>
                        )}
                        {!showComparison && <TableCell className="text-right">0</TableCell>}
                      </TableRow>
                      <TableRow>
                        <TableCell className="pl-8 text-muted-foreground">銀行存款-玉山銀行</TableCell>
                        <TableCell className="text-right">660,380</TableCell>
                        {showComparison && (
                          <>
                            <TableCell className="text-right">594,342</TableCell>
                            <TableCell className="text-right">66,038</TableCell>
                            <TableCell className="text-right text-emerald-600">+11.1%</TableCell>
                          </>
                        )}
                        {!showComparison && <TableCell className="text-right">0</TableCell>}
                      </TableRow>
                      <TableRow>
                        <TableCell className="pl-8 text-muted-foreground">銀行存款-花旗銀行(美金)</TableCell>
                        <TableCell className="text-right">7,810</TableCell>
                        {showComparison && (
                          <>
                            <TableCell className="text-right">7,029</TableCell>
                            <TableCell className="text-right">781</TableCell>
                            <TableCell className="text-right text-emerald-600">+11.1%</TableCell>
                          </>
                        )}
                        {!showComparison && <TableCell className="text-right">0</TableCell>}
                      </TableRow>
                      <TableRow>
                        <TableCell className="pl-8 text-muted-foreground">銀行存款-土地</TableCell>
                        <TableCell className="text-right">1,443,000</TableCell>
                        {showComparison && (
                          <>
                            <TableCell className="text-right">1,298,700</TableCell>
                            <TableCell className="text-right">144,300</TableCell>
                            <TableCell className="text-right text-emerald-600">+11.1%</TableCell>
                          </>
                        )}
                        {!showComparison && <TableCell className="text-right">0</TableCell>}
                      </TableRow>

                      {/* 應收票據 */}
                      <TableRow>
                        <TableCell>應收票據</TableCell>
                        <TableCell className="text-right">{filteredAssets[2]?.balance.toLocaleString()}</TableCell>
                        {showComparison && (
                          <>
                            <TableCell className="text-right">{(filteredAssets[2]?.balance * 0.88).toLocaleString()}</TableCell>
                            <TableCell className="text-right">{(filteredAssets[2]?.balance * 0.12).toLocaleString()}</TableCell>
                            <TableCell className="text-right text-emerald-600">+13.6%</TableCell>
                          </>
                        )}
                        {!showComparison && <TableCell className="text-right">0</TableCell>}
                      </TableRow>
                      <TableRow>
                        <TableCell className="pl-8 text-muted-foreground">應收帳款</TableCell>
                        <TableCell className="text-right">{filteredAssets[3]?.balance.toLocaleString()}</TableCell>
                        {showComparison && (
                          <>
                            <TableCell className="text-right">{(filteredAssets[3]?.balance * 0.92).toLocaleString()}</TableCell>
                            <TableCell className="text-right">{(filteredAssets[3]?.balance * 0.08).toLocaleString()}</TableCell>
                            <TableCell className="text-right text-emerald-600">+8.7%</TableCell>
                          </>
                        )}
                        {!showComparison && <TableCell className="text-right">0</TableCell>}
                      </TableRow>
                      <TableRow>
                        <TableCell className="pl-8 text-muted-foreground">其他應收款 - 其他</TableCell>
                        <TableCell className="text-right">4,200</TableCell>
                        {showComparison && (
                          <>
                            <TableCell className="text-right">3,780</TableCell>
                            <TableCell className="text-right">420</TableCell>
                            <TableCell className="text-right text-emerald-600">+11.1%</TableCell>
                          </>
                        )}
                        {!showComparison && <TableCell className="text-right">0</TableCell>}
                      </TableRow>

                      {/* 存貨 */}
                      <TableRow className="font-medium">
                        <TableCell>商品存貨</TableCell>
                        <TableCell className="text-right">1,839,325</TableCell>
                        {showComparison && (
                          <>
                            <TableCell className="text-right">1,655,393</TableCell>
                            <TableCell className="text-right">183,932</TableCell>
                            <TableCell className="text-right text-emerald-600">+11.1%</TableCell>
                          </>
                        )}
                        {!showComparison && <TableCell className="text-right">0</TableCell>}
                      </TableRow>
                      <TableRow>
                        <TableCell className="pl-8 text-muted-foreground">製成品</TableCell>
                        <TableCell className="text-right">110</TableCell>
                        {showComparison && (
                          <>
                            <TableCell className="text-right">99</TableCell>
                            <TableCell className="text-right">11</TableCell>
                            <TableCell className="text-right text-emerald-600">+11.1%</TableCell>
                          </>
                        )}
                        {!showComparison && <TableCell className="text-right">0</TableCell>}
                      </TableRow>
                      <TableRow>
                        <TableCell className="pl-8 text-muted-foreground">在製品</TableCell>
                        <TableCell className="text-right">84,040</TableCell>
                        {showComparison && (
                          <>
                            <TableCell className="text-right">75,636</TableCell>
                            <TableCell className="text-right">8,404</TableCell>
                            <TableCell className="text-right text-emerald-600">+11.1%</TableCell>
                          </>
                        )}
                        {!showComparison && <TableCell className="text-right">0</TableCell>}
                      </TableRow>

                      {/* 總計 */}
                      <TableRow className="font-bold bg-muted border-t-2">
                        <TableCell>流動資產合計</TableCell>
                        <TableCell className="text-right">{totalAssets.toLocaleString()}</TableCell>
                        {showComparison && (
                          <>
                            <TableCell className="text-right">{(totalAssets * 0.9).toLocaleString()}</TableCell>
                            <TableCell className="text-right">{(totalAssets * 0.1).toLocaleString()}</TableCell>
                            <TableCell className="text-right text-emerald-600">+11.1%</TableCell>
                          </>
                        )}
                        {!showComparison && <TableCell className="text-right">0</TableCell>}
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
