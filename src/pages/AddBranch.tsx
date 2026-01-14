import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Plus, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { AIAssistant } from "@/components/AIAssistant";
import { bankService, type Bank } from "@/services/bankService";
import { branchService } from "@/services/branchService";
import { branchContactService } from "@/services/branchContactService";

interface Contact {
  priority: string;
  name: string;
  phone: string;
  notes: string;
}

export default function AddBranch() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [selectedBank, setSelectedBank] = useState("");
  const [branchCode, setBranchCode] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    establishmentDate: "",
    address: "",
    notes: "",
    status: "啟用"
  });
  const [contacts, setContacts] = useState<Contact[]>([
    { priority: "1", name: "", phone: "", notes: "" }
  ]);

  // 載入銀行列表
  useEffect(() => {
    loadBanks();
  }, []);

  const loadBanks = async () => {
    try {
      const response = await bankService.getBanks();
      if (response.success && response.data) {
        setBanks(response.data);
      } else {
        toast({
          title: "載入失敗",
          description: response.error || "無法載入銀行資料",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("載入銀行資料失敗:", error);
      toast({
        title: "載入失敗",
        description: "無法載入銀行資料，請檢查網路連線",
        variant: "destructive",
      });
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 基本驗證
    if (!selectedBank) {
      toast({
        title: "驗證失敗",
        description: "請選擇銀行",
        variant: "destructive",
      });
      return;
    }

    if (!branchCode.trim()) {
      toast({
        title: "驗證失敗",
        description: "請輸入分行代碼",
        variant: "destructive",
      });
      return;
    }

    if (!formData.name.trim()) {
      toast({
        title: "驗證失敗",
        description: "請輸入分行名稱",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // 新增分行
      const branchResponse = await branchService.createBranch({
        bankCode: selectedBank,
        code: branchCode.trim(),
        name: formData.name.trim(),
        phone: formData.phone.trim() || null,
        establishmentDate: formData.establishmentDate || null,
        address: formData.address.trim() || null,
        notes: formData.notes.trim() || null,
        status: formData.status
      });

      if (!branchResponse.success) {
        toast({
          title: "新增失敗",
          description: branchResponse.error || "無法新增分行",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      const branchId = branchResponse.data?.id;
      if (!branchId) {
        toast({
          title: "新增失敗",
          description: "無法取得分行ID",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      // 批次新增聯絡人（如果有填寫）
      const validContacts = contacts.filter(
        contact => contact.name.trim() || contact.phone.trim()
      );
      
      if (validContacts.length > 0) {
        const contactsData = validContacts.map(contact => ({
          priority: contact.priority || "1",
          name: contact.name.trim(),
          phone: contact.phone.trim() || null,
          notes: contact.notes.trim() || null,
          isActive: true
        }));

        const contactsResponse = await branchContactService.createBranchContacts(
          branchId,
          contactsData
        );

        if (!contactsResponse.success) {
          // 分行已建立，但聯絡人建立失敗，顯示警告但不阻止
          toast({
            title: "分行已新增",
            description: "分行已建立，但聯絡人資料儲存失敗",
            variant: "default",
          });
        }
      }

      toast({
        title: "新增成功",
        description: "分行資料已成功新增",
      });
      navigate("/bank-accounts");
    } catch (error: any) {
      console.error("新增分行失敗:", error);
      toast({
        title: "新增失敗",
        description: error?.message || "無法新增分行，請檢查網路連線",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/bank-accounts");
  };

  const addContact = () => {
    if (contacts.length < 3) {
      setContacts([...contacts, { 
        priority: (contacts.length + 1).toString(), 
        name: "", 
        phone: "", 
        notes: "" 
      }]);
    }
  };

  const removeContact = (index: number) => {
    if (contacts.length > 1) {
      const newContacts = contacts.filter((_, i) => i !== index);
      // Update priorities
      const updatedContacts = newContacts.map((contact, i) => ({
        ...contact,
        priority: (i + 1).toString()
      }));
      setContacts(updatedContacts);
    }
  };

  const updateContact = (index: number, field: keyof Contact, value: string) => {
    const newContacts = [...contacts];
    newContacts[index] = { ...newContacts[index], [field]: value };
    setContacts(newContacts);
  };

  return (
    <div className="min-h-screen bg-background py-1">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/bank-accounts")}
            className="rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">新增分行</h1>
            <p className="text-muted-foreground">建立新的分行資訊</p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Left Column - Basic Info */}
            <Card className="lg:col-span-1">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">基本資訊</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="space-y-1">
                  <Label htmlFor="bankCode" className="text-xs">銀行代號 *</Label>
                  <Select 
                    value={selectedBank} 
                    onValueChange={setSelectedBank} 
                    required
                    disabled={loading || banks.length === 0}
                  >
                    <SelectTrigger className="h-8 text-sm">
                      <SelectValue placeholder={banks.length === 0 ? "載入中..." : "請選擇銀行"} />
                    </SelectTrigger>
                    <SelectContent>
                      {banks.map((bank) => (
                        <SelectItem key={bank.id} value={bank.code}>
                          {bank.code} {bank.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-1">
                  <Label htmlFor="branchCodeNumber" className="text-xs">分行代碼 *</Label>
                  <Input 
                    id="branchCodeNumber" 
                    placeholder="例如：0174"
                    maxLength={4}
                    value={branchCode}
                    onChange={(e) => setBranchCode(e.target.value)}
                    required 
                    className="h-8 text-sm"
                    disabled={loading}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="branchName" className="text-xs">分行名稱 *</Label>
                  <Input 
                    id="branchName" 
                    placeholder="例如：板橋分行"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    required 
                    className="h-8 text-sm"
                    disabled={loading}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="branchPhone" className="text-xs">分行電話</Label>
                  <Input 
                    id="branchPhone" 
                    placeholder="例如：(02) 2258-3568"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    className="h-8 text-sm"
                    disabled={loading}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="establishmentDate" className="text-xs">分行成立日期</Label>
                  <Input 
                    id="establishmentDate" 
                    type="date"
                    value={formData.establishmentDate}
                    onChange={(e) => handleInputChange("establishmentDate", e.target.value)}
                    className="h-8 text-sm"
                    disabled={loading}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="branchAddress" className="text-xs">分行地址</Label>
                  <Textarea 
                    id="branchAddress" 
                    placeholder="例如：新北市板橋區文化路一段187號"
                    className="resize-none text-sm"
                    rows={2}
                    value={formData.address}
                    onChange={(e) => handleInputChange("address", e.target.value)}
                    disabled={loading}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Right Column - Contacts */}
            <Card className="lg:col-span-2">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">聯絡人資訊</CardTitle>
                  {contacts.length < 3 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addContact}
                      className="flex items-center gap-1 h-7 text-xs"
                      disabled={loading}
                    >
                      <Plus className="w-3 h-3" />
                      新增聯絡人
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>

                <div className="space-y-2">
                  {contacts.map((contact, index) => (
                    <Card key={index} className="p-2">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium">聯絡人 {index + 1}</span>
                          {contacts.length > 1 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeContact(index)}
                              className="text-destructive hover:text-destructive h-6 w-6 p-0"
                              disabled={loading}
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-4 gap-2">
                          <div className="space-y-1">
                            <Label className="text-xs">優先度</Label>
                            <Input
                              value={contact.priority}
                              onChange={(e) => updateContact(index, "priority", e.target.value)}
                              placeholder="1"
                              maxLength={1}
                              className="h-7 text-xs"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">聯絡人</Label>
                            <Input
                              value={contact.name}
                              onChange={(e) => updateContact(index, "name", e.target.value)}
                              placeholder="請輸入聯絡人姓名"
                              className="h-7 text-xs"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">聯絡電話</Label>
                            <Input
                              value={contact.phone}
                              onChange={(e) => updateContact(index, "phone", e.target.value)}
                              placeholder="請輸入聯絡電話"
                              className="h-7 text-xs"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">聯絡備註</Label>
                            <Input
                              value={contact.notes}
                              onChange={(e) => updateContact(index, "notes", e.target.value)}
                              placeholder="請輸入備註資訊"
                              className="h-7 text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
                
                {/* Branch Notes moved here */}
                <div className="space-y-1 mt-3">
                  <Label htmlFor="branchNotes" className="text-xs">分行備註</Label>
                  <Textarea 
                    id="branchNotes" 
                    placeholder="請輸入備註資訊"
                    className="resize-none text-sm"
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => handleInputChange("notes", e.target.value)}
                    disabled={loading}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-3">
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
              {loading ? "新增中..." : "新增分行"}
            </Button>
          </div>
        </form>
      </div>
      <AIAssistant />
    </div>
  );
}