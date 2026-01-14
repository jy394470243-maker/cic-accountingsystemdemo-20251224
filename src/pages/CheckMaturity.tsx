import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft } from "lucide-react";
import { AIAssistant } from "@/components/AIAssistant";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "sonner";

const bankAccountFees = {
  "台灣銀行 - 123456789": 30,
  "玉山銀行 - 987654321": 25,
  "中國信託 - 456789123": 35,
};

const maturedChecks = [
  {
    id: "1",
    checkNumber: "CH004",
    bankAccount: "台灣銀行 - 123456789",
    amount: 120000,
    issueDate: "2023-12-01",
    dueDate: "2024-02-01",
    project: "網站重建專案",
    payee: "GHI公司",
  },
  {
    id: "2",
    checkNumber: "CH005",
    bankAccount: "玉山銀行 - 987654321",
    amount: 95000,
    issueDate: "2023-11-15",
    dueDate: "2024-01-15",
    project: "ERP系統導入",
    payee: "JKL廠商",
  },
];

export default function CheckMaturity() {
  const navigate = useNavigate();
  const [selectedCheckNumber, setSelectedCheckNumber] = useState("");
  const [writeOffMethod, setWriteOffMethod] = useState("");
  const [writeOffDate, setWriteOffDate] = useState("");
  const [handler, setHandler] = useState("");
  const [notes, setNotes] = useState("");
  const [includeFee, setIncludeFee] = useState(false);
  const [accountant, setAccountant] = useState("");
  const [supervisor, setSupervisor] = useState("");
  const [creator] = useState("目前使用者");
  const [accountantReviewTime, setAccountantReviewTime] = useState("");
  const [supervisorReviewTime, setSupervisorReviewTime] = useState("");
  const [createdTime] = useState(new Date().toISOString().slice(0, 16));
  const [accountantConfirmed, setAccountantConfirmed] = useState(false);
  const [supervisorConfirmed, setSupervisorConfirmed] = useState(false);

  // 專案與負責人的對應
  const projectManagers: Record<string, string> = {
    "網站重建專案": "王經理",
    "ERP系統導入": "李經理",
    "行動APP開發": "陳經理"
  };

  // 專案與會計負責人的對應
  const projectAccountants: Record<string, string> = {
    "網站重建專案": "張會計",
    "ERP系統導入": "林會計",
    "行動APP開發": "陳會計"
  };

  const selectedCheck = maturedChecks.find(c => c.checkNumber === selectedCheckNumber);
  const fee = selectedCheck ? bankAccountFees[selectedCheck.bankAccount as keyof typeof bankAccountFees] || 0 : 0;

  const handleCheckNumberChange = (value: string) => {
    setSelectedCheckNumber(value);
    const check = maturedChecks.find(c => c.checkNumber === value);
    if (check && check.project) {
      const manager = projectManagers[check.project] || "";
      const accountantName = projectAccountants[check.project] || "";
      
      setSupervisor(manager);
      setAccountant(accountantName);
      
      // 清空覆核時間，等待各自確認
      setAccountantReviewTime("");
      setSupervisorReviewTime("");
      setAccountantConfirmed(false);
      setSupervisorConfirmed(false);
    }
  };

  const handleAccountantConfirm = () => {
    if (!accountantConfirmed) {
      setAccountantReviewTime(new Date().toISOString().slice(0, 16));
      setAccountantConfirmed(true);
      toast.success("審核人員已確認");
    }
  };

  const handleSupervisorConfirm = () => {
    if (!supervisorConfirmed) {
      setSupervisorReviewTime(new Date().toISOString().slice(0, 16));
      setSupervisorConfirmed(true);
      toast.success("主管人員已確認");
    }
  };

  const handleConfirmWriteOff = () => {
    if (!selectedCheckNumber || !writeOffDate || !handler) {
      toast.error("請填寫所有必填欄位");
      return;
    }
    toast.success("支票兌現成功");
    navigate("/checks");
  };

  const handleVoid = () => {
    if (!selectedCheckNumber) {
      toast.error("請選擇支票");
      return;
    }
    toast.success("支票已作廢");
    navigate("/checks");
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
            <h1 className="text-2xl font-semibold text-foreground">兌現支票</h1>
            <p className="text-muted-foreground">選擇支票並進行兌現處理</p>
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
                <Select value={selectedCheckNumber} onValueChange={handleCheckNumberChange}>
                  <SelectTrigger id="checkNumber">
                    <SelectValue placeholder="選擇支票號碼" />
                  </SelectTrigger>
                  <SelectContent>
                    {maturedChecks.map((check) => (
                      <SelectItem key={check.id} value={check.checkNumber}>
                        {check.checkNumber}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Check Details Display */}
              {selectedCheck && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground">銀行帳戶</p>
                      <p className="font-medium">{selectedCheck.bankAccount}</p>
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
                      <p className="font-medium">{selectedCheck.project}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">受款人</p>
                      <p className="font-medium">{selectedCheck.payee}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">手續費</p>
                      <p className="font-medium">NT$ {fee}</p>
                    </div>
                  </div>

                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                {/* Cash Date */}
                <div className="space-y-1">
                  <Label htmlFor="writeOffDate">兌現日期</Label>
                  <Input
                    id="writeOffDate"
                    type="date"
                    value={writeOffDate}
                    onChange={(e) => setWriteOffDate(e.target.value)}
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
                        <TableRow>
                          <TableCell>1</TableCell>
                          <TableCell>
                            <Input value="1111" disabled className="bg-muted" />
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
                            <Input value="1122" disabled className="bg-muted" />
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
                        <TableRow>
                          <TableCell>3</TableCell>
                          <TableCell>
                            <Input value="6511" disabled className="bg-muted" />
                          </TableCell>
                          <TableCell>
                            <Input value="手續費支出" disabled className="bg-muted" />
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
          <Button type="button" variant="outline" onClick={handleCancel}>
            取消
          </Button>
          <Button type="button" onClick={handleConfirmWriteOff} className="bg-primary hover:bg-primary/90">
            儲存
          </Button>
        </div>
      </div>
      <AIAssistant />
    </div>
  );
}
