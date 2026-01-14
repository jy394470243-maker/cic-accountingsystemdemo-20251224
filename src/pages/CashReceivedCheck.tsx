import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, ChevronsUpDown, Check as CheckIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { AIAssistant } from "@/components/AIAssistant";
import { toast } from "sonner";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { checkService, Check } from "@/services/checkService";
import { projectService, Project } from "@/services/projectService";
import { bankAccountService, BankAccount } from "@/services/bankAccountService";

export default function CashReceivedCheck() {
  const navigate = useNavigate();
  const [selectedCheckId, setSelectedCheckId] = useState("");
  const [checkNumberOpen, setCheckNumberOpen] = useState(false);
  const [cashDate, setCashDate] = useState("");
  const [handler, setHandler] = useState("");
  const [notes, setNotes] = useState("");
  const [accountant, setAccountant] = useState("");
  const [supervisor, setSupervisor] = useState("");
  const [creator] = useState("目前使用者");
  const [accountantReviewTime, setAccountantReviewTime] = useState("");
  const [supervisorReviewTime, setSupervisorReviewTime] = useState("");
  const [createdTime] = useState(new Date().toISOString().slice(0, 16));
  const [maturedChecks, setMaturedChecks] = useState<Check[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // 載入資料
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      // 載入到期支票
      const checksResponse = await checkService.getMaturityChecks();
      if (checksResponse.success && checksResponse.data) {
        // 過濾出 checkType 為 "收受" 的支票
        const receivedChecks = checksResponse.data.filter(check => 
          (check.checkType === "收受" || check.type === "收受") && check.status !== "已兌現"
        );
        setMaturedChecks(receivedChecks);
      }

      // 載入專案列表
      const projectsResponse = await projectService.getProjects();
      if (projectsResponse.success && projectsResponse.data) {
        setProjects(projectsResponse.data);
      }

      // 載入銀行帳戶列表
      const bankAccountsResponse = await bankAccountService.getBankAccounts();
      if (bankAccountsResponse.success && bankAccountsResponse.data) {
        setBankAccounts(bankAccountsResponse.data);
      }
    } catch (error) {
      console.error("載入資料失敗:", error);
      toast.error("載入資料失敗", {
        description: "無法載入支票資料，請檢查網路連線",
      });
    } finally {
      setLoading(false);
    }
  };

  // 取得銀行帳戶顯示字串
  const getBankAccountDisplay = (check: Check): string => {
    if (check.bankAccount) {
      return check.bankAccount;
    }
    return check.bankAccountId || "";
  };

  // 取得手續費
  const getFee = (check: Check): number => {
    if (!check.bankAccountId) return 0;
    const account = bankAccounts.find(acc => acc.id === check.bankAccountId);
    return account?.feeAmount || 30; // 預設 30 元
  };

  const selectedCheck = maturedChecks.find(c => c.id === selectedCheckId);
  const fee = selectedCheck ? getFee(selectedCheck) : 0;

  const handleCheckNumberChange = (checkId: string) => {
    setSelectedCheckId(checkId);
    const check = maturedChecks.find(c => c.id === checkId);
    if (check) {
      // 根據專案 ID 找到專案資訊
      if (check.projectId) {
        const project = projects.find(p => p.id === check.projectId);
        if (project) {
          setSupervisor(project.projectManager || "");
          setAccountant(project.accountingManager || "");
        }
      }
      
      setAccountantReviewTime("");
      setSupervisorReviewTime("");
    }
    setCheckNumberOpen(false);
  };

  const handleConfirmCash = async () => {
    if (!selectedCheckId || !cashDate || !handler) {
      toast.error("請填寫所有必填欄位", {
        description: "請選擇支票號碼、填寫兌現日期和經辦人",
      });
      return;
    }

    if (!selectedCheck) {
      toast.error("找不到選中的支票");
      return;
    }

    try {
      setSaving(true);

      // 更新支票狀態為"已兌現"
      const response = await checkService.updateCheck(selectedCheckId, {
        status: "已兌現",
        notes: notes || selectedCheck.notes || null,
      });

      if (response.success) {
        toast.success("收受支票兌現成功", {
          description: `支票 ${selectedCheck.checkNumber} 已標記為已兌現`,
        });
        navigate("/checks");
      } else {
        toast.error("兌現失敗", {
          description: response.message || "無法更新支票狀態",
        });
      }
    } catch (error: any) {
      console.error("兌現支票失敗:", error);
      toast.error("兌現失敗", {
        description: error.message || "無法更新支票狀態，請稍後再試",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate("/checks");
  };

  return (
    <div className="min-h-screen bg-background py-1">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/checks")}
            className="rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">兌現收受支票</h1>
            <p className="text-muted-foreground">選擇收受支票並進行兌現處理</p>
          </div>
        </div>

        {/* Content */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">支票兌現資訊</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
              {/* Check Selection */}
              <div className="space-y-1">
                <Label htmlFor="checkNumber">支票號碼</Label>
                <Popover open={checkNumberOpen} onOpenChange={setCheckNumberOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      className={cn(
                        "w-full h-9 justify-between border-2",
                        !selectedCheckId && "text-muted-foreground"
                      )}
                      disabled={loading}
                    >
                      {selectedCheck ? selectedCheck.checkNumber : loading ? "載入中..." : "選擇支票號碼"}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[500px] p-0 bg-background z-50">
                    <Command>
                      <CommandInput placeholder="搜尋支票號碼、專案或付款人..." />
                      <CommandList>
                        <CommandEmpty>沒有找到到期支票</CommandEmpty>
                        <CommandGroup>
                          {maturedChecks.map((check) => (
                            <CommandItem
                              key={check.id}
                              value={`${check.checkNumber} ${check.project || ""} ${check.payee}`}
                              onSelect={() => handleCheckNumberChange(check.id)}
                            >
                              <CheckIcon
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  selectedCheckId === check.id
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />
                              <div className="flex flex-col">
                                <span className="font-medium">{check.checkNumber}</span>
                                <span className="text-xs text-muted-foreground">
                                  {check.project || ""} - {check.payee} - NT$ {check.amount.toLocaleString()}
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

              {/* Check Details Display */}
              {selectedCheck && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground">銀行帳戶</p>
                      <p className="font-medium">{getBankAccountDisplay(selectedCheck)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">金額</p>
                      <p className="font-medium">NT$ {selectedCheck.amount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">開票日期</p>
                      <p className="font-medium">{selectedCheck.issueDate}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">到期日</p>
                      <p className="font-medium">{selectedCheck.dueDate}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">專案名稱</p>
                      <p className="font-medium">{selectedCheck.project || "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">付款人</p>
                      <p className="font-medium">{selectedCheck.payee}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">手續費</p>
                      <p className="font-medium">NT$ {fee.toLocaleString()}</p>
                    </div>
                  </div>

                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                {/* Cash Date */}
                <div className="space-y-1">
                  <Label htmlFor="cashDate">兌現日期</Label>
                  <Input
                    id="cashDate"
                    type="date"
                    value={cashDate}
                    onChange={(e) => setCashDate(e.target.value)}
                  />
                </div>

                {/* Handler */}
                <div className="space-y-1">
                  <Label htmlFor="handler">經辦人</Label>
                  <Input
                    id="handler"
                    value={handler}
                    onChange={(e) => setHandler(e.target.value)}
                    placeholder="請輸入經辦人"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <Label htmlFor="notes">備註</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="請輸入備註"
                  rows={2}
                  className="min-h-[60px]"
                />
              </div>

              {/* 兌現分錄區塊（只能預覽） */}
              <Card className="bg-muted/30 border-muted">
                <CardContent className="pt-6">
                  <h3 className="font-semibold text-base mb-4 text-foreground">兌現分錄</h3>
                  <div className="border rounded-lg overflow-hidden bg-muted/50">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted">
                          <TableHead className="w-[50px]">NO</TableHead>
                          <TableHead>科目代號</TableHead>
                          <TableHead>科目名稱</TableHead>
                          <TableHead>交易摘要</TableHead>
                          <TableHead className="text-right">借方金額</TableHead>
                          <TableHead className="text-right">貸方金額</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedCheck?.cashEntries && selectedCheck.cashEntries.length > 0 ? (
                          selectedCheck.cashEntries.map((entry, index) => (
                            <TableRow key={entry.id || index}>
                              <TableCell>{index + 1}</TableCell>
                              <TableCell>
                                <Input value={entry.accountCode || ""} disabled className="bg-muted" />
                              </TableCell>
                              <TableCell>
                                <Input value={entry.accountName || ""} disabled className="bg-muted" />
                              </TableCell>
                              <TableCell>
                                <Input value={entry.description || "兌現分錄"} disabled className="bg-muted" />
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  value={entry.debit?.toString() || ""}
                                  disabled
                                  placeholder="0"
                                  className="text-right bg-muted"
                                />
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  value={entry.credit?.toString() || ""}
                                  disabled
                                  placeholder="0"
                                  className="text-right bg-muted"
                                />
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <>
                            <TableRow>
                              <TableCell>1</TableCell>
                              <TableCell>
                                <Input value="1102" disabled className="bg-muted" />
                              </TableCell>
                              <TableCell>
                                <Input value="銀行存款" disabled className="bg-muted" />
                              </TableCell>
                              <TableCell>
                                <Input value="兌現分錄" disabled className="bg-muted" />
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  value={selectedCheck ? (selectedCheck.amount - fee).toString() : ""}
                                  disabled
                                  placeholder="0"
                                  className="text-right bg-muted"
                                />
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  value=""
                                  disabled
                                  placeholder="0"
                                  className="text-right bg-muted"
                                />
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>2</TableCell>
                              <TableCell>
                                <Input value="5101" disabled className="bg-muted" />
                              </TableCell>
                              <TableCell>
                                <Input value="手續費" disabled className="bg-muted" />
                              </TableCell>
                              <TableCell>
                                <Input value="手續費" disabled className="bg-muted" />
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  value={fee.toString()}
                                  disabled
                                  placeholder="0"
                                  className="text-right bg-muted"
                                />
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  value=""
                                  disabled
                                  placeholder="0"
                                  className="text-right bg-muted"
                                />
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>3</TableCell>
                              <TableCell>
                                <Input value="1104" disabled className="bg-muted" />
                              </TableCell>
                              <TableCell>
                                <Input value="應收票據" disabled className="bg-muted" />
                              </TableCell>
                              <TableCell>
                                <Input value="兌現分錄" disabled className="bg-muted" />
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  value=""
                                  disabled
                                  placeholder="0"
                                  className="text-right bg-muted"
                                />
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  value={selectedCheck ? selectedCheck.amount.toString() : ""}
                                  disabled
                                  placeholder="0"
                                  className="text-right bg-muted"
                                />
                              </TableCell>
                            </TableRow>
                          </>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              {/* Personnel Information */}
              <Card className="bg-muted/30 border-muted mt-4">
                <CardContent className="pt-6">
                  <h3 className="font-semibold text-base mb-4 text-foreground">人員資訊</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="accountant" className="text-sm">審核人員</Label>
                      <Input
                        id="accountant"
                        value={accountant}
                        disabled
                        placeholder="由專案自動帶出"
                        className="bg-muted"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="accountantReviewTime" className="text-sm">覆核時間</Label>
                      <Input
                        id="accountantReviewTime"
                        type="datetime-local"
                        value={accountantReviewTime}
                        disabled
                        className="bg-muted"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="supervisor" className="text-sm">主管人員</Label>
                      <Input
                        id="supervisor"
                        value={supervisor}
                        disabled
                        placeholder="由專案自動帶出"
                        className="bg-muted"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="supervisorReviewTime" className="text-sm">覆核時間</Label>
                      <Input
                        id="supervisorReviewTime"
                        type="datetime-local"
                        value={supervisorReviewTime}
                        disabled
                        className="bg-muted"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="creator" className="text-sm">建立人員</Label>
                      <Input
                        id="creator"
                        value={creator}
                        disabled
                        className="bg-muted"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="createdTime" className="text-sm">建立時間</Label>
                      <Input
                        id="createdTime"
                        type="datetime-local"
                        value={createdTime}
                        disabled
                        className="bg-muted"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 mt-4 mb-8">
          <Button type="button" variant="outline" onClick={handleCancel} disabled={saving}>
            取消
          </Button>
          <Button type="button" onClick={handleConfirmCash} disabled={saving}>
            {saving ? "處理中..." : "確認兌現"}
          </Button>
        </div>
      </div>
      <AIAssistant />
    </div>
  );
}