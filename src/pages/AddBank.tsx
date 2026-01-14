import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Building } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { AIAssistant } from "@/components/AIAssistant";
import { bankService } from "@/services/bankService";

export default function AddBank() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    country: "台灣",
    swiftCode: "",
    phone: "",
    establishmentDate: "",
    address: "",
    notes: "",
    status: "啟用"
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 基本驗證
    if (!formData.code.trim()) {
      toast({
        title: "驗證失敗",
        description: "請輸入銀行代碼",
        variant: "destructive",
      });
      return;
    }

    if (!formData.name.trim()) {
      toast({
        title: "驗證失敗",
        description: "請輸入銀行名稱",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await bankService.createBank({
        code: formData.code.trim(),
        name: formData.name.trim(),
        country: formData.country || "台灣",
        swiftCode: formData.swiftCode.trim() || null,
        phone: formData.phone.trim() || null,
        establishmentDate: formData.establishmentDate || null,
        address: formData.address.trim() || null,
        notes: formData.notes.trim() || null,
        status: formData.status
      });

      if (response.success) {
        toast({
          title: "新增成功",
          description: "銀行資料已成功新增",
        });
        navigate("/bank-accounts");
      } else {
        // 處理後端回傳的錯誤（包含銀行代碼重複）
        const errorMessage = response.error || "新增銀行失敗";
        toast({
          title: "新增失敗",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("新增銀行失敗:", error);
      toast({
        title: "新增失敗",
        description: error?.message || "無法新增銀行，請檢查網路連線",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/bank-accounts");
  };

  return (
    <div className="min-h-screen bg-background py-1">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/bank-accounts")}
            className="rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">新增銀行</h1>
            <p className="text-muted-foreground">建立新的銀行資訊</p>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader className="pb-3">
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* First Row */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="bankCodeNumber">銀行代碼 *</Label>
                  <Input 
                    id="bankCodeNumber" 
                    placeholder="例如：822"
                    value={formData.code}
                    onChange={(e) => handleInputChange("code", e.target.value)}
                    required 
                    disabled={loading}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="bankName">銀行名稱 *</Label>
                  <Input 
                    id="bankName" 
                    placeholder="例如：中國信託"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    required 
                    disabled={loading}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="country">國別 *</Label>
                  <Input 
                    id="country" 
                    placeholder="例如：台灣"
                    value={formData.country}
                    onChange={(e) => handleInputChange("country", e.target.value)}
                    required 
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Second Row */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="swiftCode">SWIFT碼</Label>
                  <Input 
                    id="swiftCode" 
                    placeholder="例如：CTCBTWTP"
                    value={formData.swiftCode}
                    onChange={(e) => handleInputChange("swiftCode", e.target.value)}
                    disabled={loading}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="bankPhone">銀行電話</Label>
                  <Input 
                    id="bankPhone" 
                    placeholder="例如：(02) 2745-8080"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    disabled={loading}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="establishmentDate">銀行成立日期</Label>
                  <Input 
                    id="establishmentDate" 
                    type="date"
                    placeholder="例如：1966年9月1日"
                    value={formData.establishmentDate}
                    onChange={(e) => handleInputChange("establishmentDate", e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Third Row - Combined Address and Notes */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="bankAddress">銀行地址</Label>
                  <Textarea 
                    id="bankAddress" 
                    placeholder="例如：台北市南港區經貿二路168號"
                    className="resize-none"
                    rows={2}
                    value={formData.address}
                    onChange={(e) => handleInputChange("address", e.target.value)}
                    disabled={loading}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="bankNotes">銀行備註</Label>
                  <Textarea 
                    id="bankNotes" 
                    placeholder="請輸入備註資訊"
                    className="resize-none"
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => handleInputChange("notes", e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleCancel}
                  disabled={loading}
                >
                  取消
                </Button>
                <Button 
                  type="submit" 
                  className="bg-primary hover:bg-primary/90"
                  disabled={loading}
                >
                  {loading ? "新增中..." : "新增銀行"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
    </div>
    <AIAssistant />
  </div>
  );
}