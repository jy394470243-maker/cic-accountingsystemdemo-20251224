import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Save, X, ChevronsUp, ChevronsDown, Upload, Image, FileText, Trash2 } from "lucide-react";
import { fixedAssetService } from "@/services/fixedAssetService";

type AssetStatus = "正常使用" | "維護中" | "已報廢" | "待處分";
type DepreciationMethod = "直線法" | "定率遞減法" | "年數合計法";

export default function AddFixedAsset() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);

  const scrollToTop = () => {
    containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToBottom = () => {
    containerRef.current?.scrollTo({ top: containerRef.current.scrollHeight, behavior: 'smooth' });
  };

  const [formData, setFormData] = useState({
    assetCode: "",
    assetName: "",
    category: "",
    vendor: "",
    purchaseDate: "",
    purchaseCost: "",
    usefulLife: "",
    depreciationMethod: "直線法" as DepreciationMethod,
    warrantyExpiry: "",
    department: "",
    custodian: "",
    location: "",
    status: "正常使用" as AssetStatus,
    remarks: ""
  });

  const [attachments, setAttachments] = useState<File[]>([]);
  const [images, setImages] = useState<File[]>([]);
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handleAttachmentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setAttachments(prev => [...prev, ...Array.from(files)]);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
      if (imageFiles.length !== files.length) {
        toast.error("只能上傳圖片檔案");
      }
      setImages(prev => [...prev, ...imageFiles]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 驗證必填欄位
    if (!formData.assetCode || !formData.assetName || !formData.category) {
      toast.error("請填寫必填欄位");
      return;
    }

    setLoading(true);
    try {
      const response = await fixedAssetService.createFixedAsset({
        assetCode: formData.assetCode.trim(),
        assetName: formData.assetName.trim(),
        category: formData.category,
        vendor: formData.vendor.trim() || null,
        purchaseDate: formData.purchaseDate || null,
        purchaseCost: formData.purchaseCost ? parseFloat(formData.purchaseCost) : null,
        usefulLife: formData.usefulLife ? parseInt(formData.usefulLife) : null,
        depreciationMethod: formData.depreciationMethod || null,
        warrantyExpiry: formData.warrantyExpiry || null,
        department: formData.department.trim() || null,
        custodian: formData.custodian.trim() || null,
        location: formData.location.trim() || null,
        status: formData.status || '正常使用',
        remarks: formData.remarks.trim() || null,
        accumulatedDepreciation: 0,
        netValue: formData.purchaseCost ? parseFloat(formData.purchaseCost) : null
      });

      if (response.success) {
        toast.success("固定資產新增成功");
        navigate("/fixed-assets");
      } else {
        toast.error(response.error || "新增失敗");
      }
    } catch (error) {
      console.error("新增固定資產失敗:", error);
      toast.error("新增失敗，請稍後再試");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/fixed-assets");
  };

  return (
    <>
      <div ref={containerRef} className="p-6 pt-4 h-full overflow-auto">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* 上下快速按鈕 */}
          <div className="fixed bottom-6 right-6 flex flex-col gap-2 z-50">
            <Button
              variant="outline"
              size="icon"
              onClick={scrollToTop}
              className="rounded-full shadow-lg bg-background"
            >
              <ChevronsUp className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={scrollToBottom}
              className="rounded-full shadow-lg bg-background"
            >
              <ChevronsDown className="h-4 w-4" />
            </Button>
          </div>
          {/* Header */}
          <div>
            <h1 className="text-2xl font-semibold text-foreground">新增固定資產</h1>
            <p className="text-muted-foreground mt-1">填寫固定資產基本資料</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="bg-card rounded-lg border border-border p-6 space-y-6">
            {/* 基本資訊 */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-foreground border-b border-border pb-2">
                基本資訊
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="assetCode">
                    資產編號 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="assetCode"
                    value={formData.assetCode}
                    onChange={(e) => setFormData({ ...formData, assetCode: e.target.value })}
                    placeholder="請輸入資產編號"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="assetName">
                    資產名稱 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="assetName"
                    value={formData.assetName}
                    onChange={(e) => setFormData({ ...formData, assetName: e.target.value })}
                    placeholder="請輸入資產名稱"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">
                    資產類別 <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                  >
                    <SelectTrigger id="category">
                      <SelectValue placeholder="請選擇資產類別" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="電腦設備">電腦設備</SelectItem>
                      <SelectItem value="辦公設備">辦公設備</SelectItem>
                      <SelectItem value="運輸設備">運輸設備</SelectItem>
                      <SelectItem value="廠房建築">廠房建築</SelectItem>
                      <SelectItem value="生產設備">生產設備</SelectItem>
                      <SelectItem value="其他">其他</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">資產狀態</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => setFormData({ ...formData, status: value as AssetStatus })}
                  >
                    <SelectTrigger id="status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="正常使用">正常使用</SelectItem>
                      <SelectItem value="維護中">維護中</SelectItem>
                      <SelectItem value="已報廢">已報廢</SelectItem>
                      <SelectItem value="待處分">待處分</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* 購買資訊 */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-foreground border-b border-border pb-2">
                購買資訊
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="vendor">購買廠商</Label>
                  <Input
                    id="vendor"
                    value={formData.vendor}
                    onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                    placeholder="請輸入廠商名稱"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="purchaseDate">購入日期</Label>
                  <Input
                    id="purchaseDate"
                    type="date"
                    value={formData.purchaseDate}
                    onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="purchaseCost">原始成本 (NT$)</Label>
                  <Input
                    id="purchaseCost"
                    type="number"
                    value={formData.purchaseCost}
                    onChange={(e) => setFormData({ ...formData, purchaseCost: e.target.value })}
                    placeholder="請輸入金額"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="usefulLife">使用年限 (年)</Label>
                  <Input
                    id="usefulLife"
                    type="number"
                    value={formData.usefulLife}
                    onChange={(e) => setFormData({ ...formData, usefulLife: e.target.value })}
                    placeholder="請輸入年限"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="depreciationMethod">折舊方法</Label>
                  <Select
                    value={formData.depreciationMethod}
                    onValueChange={(value) => setFormData({ ...formData, depreciationMethod: value as DepreciationMethod })}
                  >
                    <SelectTrigger id="depreciationMethod">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="直線法">直線法</SelectItem>
                      <SelectItem value="定率遞減法">定率遞減法</SelectItem>
                      <SelectItem value="年數合計法">年數合計法</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="warrantyExpiry">保固到期日</Label>
                  <Input
                    id="warrantyExpiry"
                    type="date"
                    value={formData.warrantyExpiry}
                    onChange={(e) => setFormData({ ...formData, warrantyExpiry: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* 保管資訊 */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-foreground border-b border-border pb-2">
                保管資訊
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="department">保管部門</Label>
                  <Input
                    id="department"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="請輸入部門"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="custodian">保管人</Label>
                  <Input
                    id="custodian"
                    value={formData.custodian}
                    onChange={(e) => setFormData({ ...formData, custodian: e.target.value })}
                    placeholder="請輸入保管人"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="location">存放位置</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="請輸入存放位置"
                  />
                </div>
              </div>
            </div>

            {/* 附件與圖片 */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-foreground border-b border-border pb-2">
                附件與圖片
              </h2>
              
              {/* 附件上傳 */}
              <div className="space-y-2">
                <Label>附件</Label>
                <div className="flex items-center gap-2">
                  <input
                    ref={attachmentInputRef}
                    type="file"
                    multiple
                    onChange={handleAttachmentUpload}
                    className="hidden"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.txt"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => attachmentInputRef.current?.click()}
                    className="gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    上傳附件
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    支援 PDF、Word、Excel、文字檔
                  </span>
                </div>
                {attachments.length > 0 && (
                  <div className="space-y-2 mt-2">
                    {attachments.map((file, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <span className="flex-1 text-sm truncate">{file.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {(file.size / 1024).toFixed(1)} KB
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => removeAttachment(index)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 圖片上傳 */}
              <div className="space-y-2">
                <Label>圖片</Label>
                <div className="flex items-center gap-2">
                  <input
                    ref={imageInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => imageInputRef.current?.click()}
                    className="gap-2"
                  >
                    <Image className="w-4 h-4" />
                    上傳圖片
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    支援 JPG、PNG、GIF 格式
                  </span>
                </div>
                {images.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
                    {images.map((file, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={file.name}
                          className="w-full h-24 object-cover rounded-lg border border-border"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removeImage(index)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                        <p className="text-xs text-muted-foreground mt-1 truncate">{file.name}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 備註 */}
            <div className="space-y-2">
              <Label htmlFor="remarks">備註</Label>
              <Textarea
                id="remarks"
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                placeholder="請輸入備註說明"
                rows={4}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-4 justify-end pt-4 border-t border-border">
              <Button type="button" variant="outline" onClick={handleCancel} className="gap-2" disabled={loading}>
                <X className="w-4 h-4" />
                取消
              </Button>
              <Button type="submit" className="gap-2" disabled={loading}>
                <Save className="w-4 h-4" />
                {loading ? "儲存中..." : "儲存"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
