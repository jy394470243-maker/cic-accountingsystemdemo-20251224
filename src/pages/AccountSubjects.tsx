import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Search, Download, ToggleLeft, ChevronRight, ChevronDown, X } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { accountService } from "@/services/accountService";

// Mock data for account subjects tree - 初始數據
const initialAccountSubjects = [
  {
    code: "1",
    name: "資產",
    isActive: true,
    children: [
      {
        code: "11",
        name: "流動資產",
        isActive: true,
        children: [
          { code: "1101", name: "現金", isActive: true },
          { code: "1102", name: "銀行存款", isActive: true },
          { code: "1103", name: "短期投資", isActive: true },
          { code: "1104", name: "應收票據", isActive: true },
        ],
      },
      {
        code: "12",
        name: "固定資產",
        isActive: true,
        children: [
          { code: "1201", name: "土地", isActive: true },
          { code: "1202", name: "房屋建築", isActive: true },
          { code: "1203", name: "機器設備", isActive: true },
        ],
      },
    ],
  },
  {
    code: "2",
    name: "負債",
    isActive: true,
    children: [
      {
        code: "21",
        name: "流動負債",
        isActive: true,
        children: [
          { code: "2101", name: "應付帳款", isActive: true },
          { code: "2102", name: "短期借款", isActive: true },
          { code: "2103", name: "應付票據", isActive: true },
        ],
      },
    ],
  },
  {
    code: "3",
    name: "權益",
    isActive: true,
    children: [
      {
        code: "31",
        name: "股東權益",
        isActive: true,
        children: [
          { code: "3101", name: "股本", isActive: true },
          { code: "3102", name: "保留盈餘", isActive: true },
        ],
      },
    ],
  },
  {
    code: "5",
    name: "費用",
    isActive: true,
    children: [
      {
        code: "51",
        name: "營業費用",
        isActive: true,
        children: [
          { code: "5101", name: "手續費", isActive: true },
          { code: "5102", name: "郵遞費", isActive: true },
        ],
      },
    ],
  },
];

// 檢查節點本身是否匹配搜尋條件
const nodeMatchesSearch = (node: any, searchTerm: string, searchField: string): boolean => {
  if (!searchTerm) return true; // 沒有搜尋條件時，所有節點都匹配
  
  const lowerSearch = searchTerm.toLowerCase();
  const nodeCode = (node.fullcode || node.code || "").toString();
  
  // 根據搜尋欄位進行匹配
  if (searchField === "code") {
    // 科目編號：使用 startsWith 來匹配開頭
    return nodeCode.toLowerCase().startsWith(lowerSearch);
  } else if (searchField === "name") {
    return (node.name || "").toLowerCase().includes(lowerSearch);
  } else if (searchField === "type") {
    // 根據科目編號判斷類型
    const firstChar = nodeCode.charAt(0);
    const typeMap: Record<string, string> = {
      "1": "資產",
      "2": "負債",
      "3": "權益",
      "4": "收入",
      "5": "費用",
    };
    const nodeType = typeMap[firstChar] || "";
    return nodeType.toLowerCase().includes(lowerSearch);
  }
  
  return true;
};

// 遞迴檢查節點及其子節點是否有任何匹配
const hasMatchingDescendant = (node: any, searchTerm: string, searchField: string): boolean => {
  if (!searchTerm) return true;
  
  // 檢查節點本身
  if (nodeMatchesSearch(node, searchTerm, searchField)) {
    return true;
  }
  
  // 檢查子節點
  if (node.children && node.children.length > 0) {
    return node.children.some((child: any) => hasMatchingDescendant(child, searchTerm, searchField));
  }
  
  return false;
};

// 根據搜尋條件過濾節點樹
const filterNodesBySearch = (nodes: any[], searchTerm: string, searchField: string): any[] => {
  if (!searchTerm) return nodes; // 沒有搜尋條件時，返回所有節點
  
  return nodes.reduce((acc: any[], node) => {
    // 先遞迴過濾子節點
    const filteredChildren = node.children 
      ? filterNodesBySearch(node.children, searchTerm, searchField)
      : undefined;
    
    // 檢查節點本身是否匹配
    const nodeMatches = nodeMatchesSearch(node, searchTerm, searchField);
    // 檢查是否有匹配的子節點
    const hasMatchingChildren = filteredChildren && filteredChildren.length > 0;
    
    // 如果節點本身匹配或有匹配的子節點，則保留此節點
    if (nodeMatches || hasMatchingChildren) {
      acc.push({
        ...node,
        children: filteredChildren,
      });
    }
    
    return acc;
  }, []);
};

// 遞迴過濾節點：根據啟用狀態篩選
const filterNodesByActiveStatus = (nodes: any[], activeFilter: string): any[] => {
  if (activeFilter === "all") return nodes;
  
  const shouldInclude = activeFilter === "active";
  
  return nodes.reduce((acc: any[], node) => {
    // 先遞迴處理子節點
    const filteredChildren = node.children 
      ? filterNodesByActiveStatus(node.children, activeFilter)
      : undefined;
    
    // 如果節點本身符合條件，或有符合條件的子節點，則保留此節點
    const nodeMatches = node.isActive === shouldInclude;
    const hasMatchingChildren = filteredChildren && filteredChildren.length > 0;
    
    if (nodeMatches || hasMatchingChildren) {
      acc.push({
        ...node,
        children: filteredChildren,
      });
    }
    
    return acc;
  }, []);
};

interface TreeNodeProps {
  node: any;
  level: number;
  isExpanded: boolean;
  onSelect: (node: any) => void;
  selectedCode: string;
  searchQuery: string;
  searchField: string;
  isSelected: boolean;
  onCheckboxChange: (code: string, checked: boolean) => void;
  selectedCodes: Set<string>;
  highlightedCode: string | null;
}

const TreeNode = ({ node, level, isExpanded, onSelect, selectedCode, searchQuery, searchField, isSelected, onCheckboxChange, selectedCodes, highlightedCode }: TreeNodeProps) => {
  // 檢查此節點本身是否匹配搜尋
  const nodeMatches = nodeMatchesSearch(node, searchQuery, searchField);
  // 檢查此節點或其子節點是否有匹配（使用外部定義的函數）
  const hasMatching = hasMatchingDescendant(node, searchQuery, searchField);
  
  // 如果有搜尋條件，只有匹配的節點或其子節點匹配時才自動展開
  // 如果沒有搜尋條件，使用 expandAll 狀態
  const shouldAutoExpand = searchQuery 
    ? hasMatching 
    : isExpanded;
  
  const [isOpen, setIsOpen] = useState(shouldAutoExpand);
  const hasChildren = node.children && node.children.length > 0;
  const nodeFullcode = node.fullcode || node.code;
  const isHighlighted = highlightedCode === nodeFullcode;

  useEffect(() => {
    // 當搜尋條件改變時，自動展開匹配的節點
    setIsOpen(shouldAutoExpand);
  }, [shouldAutoExpand]);

  return (
    <div>
      <div
        className={`flex items-center gap-2 py-2 px-3 hover:bg-accent cursor-pointer rounded-md transition-all duration-300 ${
          selectedCode === nodeFullcode ? "bg-accent" : ""
        } ${isHighlighted ? "bg-primary/20 ring-2 ring-primary" : ""}`}
        style={{ paddingLeft: `${level * 1.5 + 0.75}rem` }}
        onClick={() => onSelect(node)}
      >
        <Checkbox
          checked={isSelected}
          onCheckedChange={(checked) => {
            onCheckboxChange(nodeFullcode, checked as boolean);
          }}
          onClick={(e) => e.stopPropagation()}
        />
        {hasChildren ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(!isOpen);
            }}
            className="p-0 h-4 w-4 flex-shrink-0"
          >
            {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
        ) : (
          <div className="w-4 flex-shrink-0" />
        )}
        <span className="text-sm flex-1">
          {node.fullcode || node.code} {node.name}
        </span>
      </div>
      {hasChildren && isOpen && (
        <div>
          {node.children.map((child: any) => (
            <TreeNode
              key={child.fullcode || child.code}
              node={child}
              level={level + 1}
              isExpanded={isExpanded}
              onSelect={onSelect}
              selectedCode={selectedCode}
              searchQuery={searchQuery}
              searchField={searchField}
              isSelected={selectedCodes.has(child.fullcode || child.code)}
              onCheckboxChange={onCheckboxChange}
              selectedCodes={selectedCodes}
              highlightedCode={highlightedCode}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// 將平鋪的資料轉換為樹狀結構
function buildTree(data: any[]): any[] {
  const map = new Map<string, any>();
  const roots: any[] = [];

  // 第一遍：建立所有節點的映射
  data.forEach(item => {
    map.set(item.id, {
      ...item,
      // 保留原始的 code 和 fullcode，不要覆盖
      children: []
    });
  });

  // 第二遍：建立父子關係
  data.forEach(item => {
    const node = map.get(item.id)!;
    if (item.parentId) {
      const parent = map.get(item.parentId);
      if (parent) {
        parent.children.push(node);
      } else {
        // 如果找不到父節點，則作為根節點
        roots.push(node);
      }
    } else {
      // 沒有父節點，作為根節點
      roots.push(node);
    }
  });

  // 對每個節點的子節點進行排序
  const sortChildren = (nodes: any[]) => {
    nodes.forEach(node => {
      if (node.children && node.children.length > 0) {
        node.children.sort((a: any, b: any) => a.fullcode.localeCompare(b.fullcode));
        sortChildren(node.children);
      }
    });
    return nodes.sort((a, b) => a.fullcode.localeCompare(b.fullcode));
  };

  return sortChildren(roots);
}

export default function AccountSubjects() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [accountSubjects, setAccountSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandAll, setExpandAll] = useState(false);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [searchField, setSearchField] = useState<string>("code");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("active");
  const [accountType, setAccountType] = useState("debit");
  const [isActive, setIsActive] = useState(true);
  const [formKey, setFormKey] = useState(0);
  const [selectedCodes, setSelectedCodes] = useState<Set<string>>(new Set());
  const [batchAction, setBatchAction] = useState<string>("");
  const [showBatchConfirm, setShowBatchConfirm] = useState(false);
  const [batchStatusValue, setBatchStatusValue] = useState<string>("已啟用");
  const [filters, setFilters] = useState<Array<{ id: number; field: string; value: string }>>([]);
  const [highlightedCode, setHighlightedCode] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [subjectEnglishName, setSubjectEnglishName] = useState("");

  // 從 API 載入資料
  const loadAccountSubjects = async () => {
    try {
      setLoading(true);
      const response = await accountService.getAccountSubjects();
      if (response.success && response.data) {
        // 將平鋪的資料轉換為樹狀結構
        const treeData = buildTree(response.data);
        setAccountSubjects(treeData);
      } else {
        toast({
          title: "載入失敗",
          description: response.message || "無法載入會計科目資料",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "載入失敗",
        description: error.message || "載入會計科目資料時發生錯誤",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 組件載入時取得資料
  useEffect(() => {
    loadAccountSubjects();
  }, []);

  // 遞迴獲取所有節點的 fullcode
  const getAllCodes = (nodes: any[]): string[] => {
    let codes: string[] = [];
    nodes.forEach(node => {
      codes.push(node.fullcode || node.code);
      if (node.children) {
        codes = codes.concat(getAllCodes(node.children));
      }
    });
    return codes;
  };

  // 遞迴獲取單一節點及其所有子節點的 fullcode
  const getNodeAndChildrenCodes = (node: any): string[] => {
    const codes = [node.fullcode || node.code];
    if (node.children && node.children.length > 0) {
      node.children.forEach((child: any) => {
        codes.push(...getNodeAndChildrenCodes(child));
      });
    }
    return codes;
  };

  // 在樹狀結構中找到特定節點（根據 fullcode）
  const findNode = (nodes: any[], fullcode: string): any => {
    for (const node of nodes) {
      if ((node.fullcode || node.code) === fullcode) {
        return node;
      }
      if (node.children) {
        const found = findNode(node.children, fullcode);
        if (found) return found;
      }
    }
    return null;
  };

  // 先根據啟用狀態篩選科目，再根據搜尋條件篩選
  const subjectsByActive = filterNodesByActiveStatus(accountSubjects, activeFilter);
  const filteredSubjects = searchQuery 
    ? filterNodesBySearch(subjectsByActive, searchQuery, searchField)
    : subjectsByActive;
  
  const allCodes = getAllCodes(filteredSubjects);
  const isAllSelected = allCodes.length > 0 && allCodes.every(code => selectedCodes.has(code));

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedCodes(new Set(allCodes));
    } else {
      setSelectedCodes(new Set());
    }
  };

  const handleCheckboxChange = (fullcode: string, checked: boolean) => {
    const node = findNode(accountSubjects, fullcode);
    if (!node) return;

    const nodeCodes = getNodeAndChildrenCodes(node);
    const newSelected = new Set(selectedCodes);
    
    if (checked) {
      // 選取節點及其所有子節點
      nodeCodes.forEach(c => newSelected.add(c));
    } else {
      // 取消選取節點及其所有子節點
      nodeCodes.forEach(c => newSelected.delete(c));
    }
    
    setSelectedCodes(newSelected);
  };

const handleSelectNode = (node: any) => {
  setSelectedNode(node);
  setIsActive(node?.isActive ?? true);
  setAccountType(node?.accountType || "debit");
  setSubjectEnglishName(node?.subjectEnglishName || "");
};

const handleAdd = () => {
    setSelectedNode(null);
    toast({
      title: "新增模式",
      description: "請在右側輸入新科目資料",
    });
  };

  const handleEdit = () => {
    if (!selectedNode) {
      toast({
        title: "請選擇科目",
        description: "請先從左側樹狀圖選擇要編輯的科目",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "編輯模式",
      description: `正在編輯 ${selectedNode.code} ${selectedNode.name}`,
    });
  };

  const handleDelete = () => {
    if (!selectedNode) {
      toast({
        title: "請選擇科目",
        description: "請先從左側樹狀圖選擇要刪除的科目",
        variant: "destructive",
      });
      return;
    }
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!selectedNode || !selectedNode.id) {
      toast({
        title: "刪除失敗",
        description: "無法取得科目 ID",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await accountService.deleteAccountSubject(selectedNode.id);
      if (response.success) {
        toast({
          title: "刪除成功",
          description: `已刪除科目 ${selectedNode.fullcode || selectedNode.code} ${selectedNode.name}`,
        });
        setSelectedNode(null);
        setShowDeleteConfirm(false);
        // 重新載入資料
        await loadAccountSubjects();
      } else {
        throw new Error(response.message || '刪除失敗');
      }
    } catch (error: any) {
      toast({
        title: "刪除失敗",
        description: error.message || "刪除會計科目時發生錯誤",
        variant: "destructive",
      });
    }
  };

  const handleExport = () => {
    if (selectedCodes.size === 0) {
      toast({
        title: "請選擇科目",
        description: "請至少勾選一個科目進行匯出",
        variant: "destructive",
      });
      return;
    }

    // 收集所有選中的科目資料
    const selectedData: any[] = [];
    const collectSelectedNodes = (nodes: any[]) => {
      nodes.forEach(node => {
        if (selectedCodes.has(node.code)) {
          selectedData.push({
            科目編號: node.code,
            科目名稱: node.name,
          });
        }
        if (node.children) {
          collectSelectedNodes(node.children);
        }
      });
    };
    collectSelectedNodes(accountSubjects);

    // 匯出Excel（這裡需要使用xlsx library）
    import('xlsx').then((XLSX) => {
      const worksheet = XLSX.utils.json_to_sheet(selectedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "會計科目");
      XLSX.writeFile(workbook, `會計科目_${new Date().toLocaleDateString()}.xlsx`);
      
      toast({
        title: "匯出成功",
        description: `已匯出 ${selectedCodes.size} 個科目`,
      });
    });
  };

  const handleBatchToggle = () => {
    if (selectedCodes.size === 0) {
      toast({
        title: "請選擇科目",
        description: "請至少勾選一個科目進行調整",
        variant: "destructive",
      });
      return;
    }
    setShowBatchConfirm(true);
  };

  const confirmBatchToggle = () => {
    // 執行批次啟用或停用
    const isActivating = batchStatusValue === "啟用";
    
    // 遞迴更新節點狀態
    const updateNodeStatus = (nodes: any[]): any[] => {
      return nodes.map(node => {
        if (selectedCodes.has(node.code)) {
          return {
            ...node,
            isActive: isActivating,
            children: node.children ? updateNodeStatus(node.children) : undefined,
          };
        }
        return {
          ...node,
          children: node.children ? updateNodeStatus(node.children) : undefined,
        };
      });
    };
    
    // 更新科目狀態並同步右側欄位
    const updatedSubjects = updateNodeStatus(accountSubjects);
    setAccountSubjects(updatedSubjects);

    if (selectedNode) {
      const updatedSelected = findNode(updatedSubjects, selectedNode.code);
      if (updatedSelected) {
        setSelectedNode(updatedSelected);
        setIsActive(updatedSelected.isActive ?? true);
      }
    }
    
    toast({
      title: `批次調整成功`,
      description: `已成功${batchStatusValue} ${selectedCodes.size} 個科目`,
    });
    
    // 清空選擇
    setSelectedCodes(new Set());
    setShowBatchConfirm(false);
  };

  // 檢查子項目編號是否唯一
  const isChildCodeUnique = (code: string): boolean => {
    if (!code) return true;
    const checkUnique = (nodes: any[]): boolean => {
      for (const node of nodes) {
        if (node.code === code) return false;
        if (node.children && !checkUnique(node.children)) return false;
      }
      return true;
    };
    return checkUnique(accountSubjects);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const code = formData.get('subjectCode') as string;
    const childCode = (formData.get('childCode') as string) || '';
    const name = formData.get('subjectName') as string;
    const subjectEnglishName = formData.get('subjectEnglishName') as string;
    const description = formData.get('description') as string;
    
    // 生成 fullcode = code + childCode
    const fullcode = childCode ? `${code}${childCode}` : code;
    
    try {
      // 準備資料
      const accountData = {
        code,
        childCode: childCode || '',
        fullcode,
        name,
        subjectEnglishName: subjectEnglishName || null,
        accountType,
        description: description || null,
        isActive,
      };
      
      // 調用 API 保存（根據 fullcode 自動判斷新增或更新）
      const response = await accountService.saveAccountSubjectByFullcode(accountData);
      
      if (response.success && response.data) {
        // 新增成功後 highlight 該科目
        setHighlightedCode(fullcode);
        setTimeout(() => {
          setHighlightedCode(null);
        }, 3000);
        
        toast({
          title: "儲存成功",
          description: "會計科目資料已儲存",
        });
        
        // 重新載入資料
        await loadAccountSubjects();
        
        // 清空表單
        setFormKey(prev => prev + 1);
        setSelectedNode(null);
      } else {
        throw new Error(response.message || '儲存失敗');
      }
    } catch (error: any) {
      toast({
        title: "操作失敗",
        description: error.message || "儲存會計科目時發生錯誤",
        variant: "destructive",
      });
    }
  };

  const handleCancel = () => {
    setSelectedNode(null);
    setAccountType("debit");
    setIsActive(true);
    setFormKey(prev => prev + 1); // 重新渲染表單以清空欄位
    toast({
      title: "已清空",
      description: "表單已重置",
    });
  };

  return (
    <>
      <main className="p-6 pt-4 w-full min-w-0">
        <div className="space-y-4 w-full min-w-0">
          {/* 頁面標題與按鈕 */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-foreground">會計科目維護</h1>
              <p className="text-muted-foreground mt-1">管理和維護會計科目資料</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAdd}>
                <Plus className="mr-2 h-4 w-4" />
                新增
              </Button>
              <Button onClick={handleDelete} variant="destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                刪除
              </Button>
              <Button variant="secondary" onClick={handleBatchToggle}>
                <ToggleLeft className="mr-2 h-4 w-4" />
                調整
              </Button>
              <Button variant="secondary" onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" />
                匯出
              </Button>
            </div>
          </div>

          {/* 篩選區塊 */}
          <div className="w-full bg-card border border-border rounded-lg p-4">
            <div className="flex flex-col gap-2">
              <div className="flex gap-3 items-center">
                <Select value={searchField} onValueChange={setSearchField}>
                  <SelectTrigger className="w-[140px] min-w-[140px] max-w-[140px] border-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-background z-50 w-[140px]">
                    <SelectItem value="all">全選</SelectItem>
                    <SelectItem value="code">科目編號</SelectItem>
                    <SelectItem value="name">科目名稱</SelectItem>
                    <SelectItem value="type">類型</SelectItem>
                  </SelectContent>
                </Select>
                <div className="relative w-64">
                  <Input
                    placeholder="請輸入搜尋內容"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="border-2 pr-10"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => {
                      const maxFilters = 1;
                      if (filters.length < maxFilters) {
                        setFilters([...filters, { id: Date.now(), field: "code", value: "" }]);
                      } else {
                        toast({
                          title: "已達上限",
                          description: "篩選條件數量已達上限",
                          variant: "destructive",
                        });
                      }
                    }}
                    disabled={filters.length >= 1}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Select value={activeFilter} onValueChange={setActiveFilter}>
                  <SelectTrigger className="w-[140px] min-w-[140px] max-w-[140px] border-2">
                    <SelectValue placeholder="啟用狀態" />
                  </SelectTrigger>
                  <SelectContent className="bg-background z-50 w-[140px]">
                    <SelectItem value="all">全部狀態</SelectItem>
                    <SelectItem value="active">啟用</SelectItem>
                    <SelectItem value="inactive">未啟用</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {/* 額外篩選條件 */}
              {filters.map((filter) => (
                <div key={filter.id} className="flex items-center gap-3">
                  <Select
                    value={filter.field}
                    onValueChange={(value) => {
                      setFilters(filters.map(f => f.id === filter.id ? { ...f, field: value } : f));
                    }}
                  >
                    <SelectTrigger className="w-[140px] min-w-[140px] max-w-[140px] border-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-background z-50 w-[140px]">
                      <SelectItem value="code">科目編號</SelectItem>
                      <SelectItem value="name">科目名稱</SelectItem>
                      <SelectItem value="type">類型</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="relative w-64">
                    <Input
                      placeholder="請輸入搜尋內容"
                      value={filter.value}
                      onChange={(e) => {
                        setFilters(filters.map(f => f.id === filter.id ? { ...f, value: e.target.value } : f));
                      }}
                      className="border-2 pr-10"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setFilters(filters.filter(f => f.id !== filter.id))}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* 資料區塊 */}
          <Card className="w-full">
            <CardContent className="p-0">
            <div className="grid grid-cols-12 divide-x min-h-[600px]">
              {/* Left Side - Tree View */}
              <div className="col-span-4 p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="selectAll"
                      checked={isAllSelected}
                      onCheckedChange={handleSelectAll}
                    />
                    <Label htmlFor="selectAll" className="cursor-pointer">
                      全選
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="expandAll"
                      checked={expandAll}
                      onCheckedChange={(checked) => setExpandAll(checked as boolean)}
                    />
                    <Label htmlFor="expandAll" className="cursor-pointer">
                      展開樹狀圖
                    </Label>
                  </div>
                </div>
                <div className="border rounded-md p-2 max-h-[520px] overflow-y-auto">
                  {loading ? (
                    <div className="flex items-center justify-center py-8">
                      <p className="text-muted-foreground">載入中...</p>
                    </div>
                  ) : filteredSubjects.length === 0 ? (
                    <div className="flex items-center justify-center py-8">
                      <p className="text-muted-foreground">沒有會計科目資料</p>
                    </div>
                  ) : (
                    filteredSubjects.map((node) => (
                      <TreeNode
                        key={node.fullcode || node.code}
                        node={node}
                        level={0}
                        isExpanded={expandAll}
                        onSelect={handleSelectNode}
                        selectedCode={selectedNode?.fullcode || selectedNode?.code || ""}
                        searchQuery={searchQuery}
                        searchField={searchField}
                        isSelected={selectedCodes.has(node.fullcode || node.code)}
                        onCheckboxChange={handleCheckboxChange}
                        selectedCodes={selectedCodes}
                        highlightedCode={highlightedCode}
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Right Side - Form */}
              <div className="col-span-8 p-6">
                <form key={formKey} onSubmit={handleSubmit} className="space-y-4">
                  {/* 第一列：科目編號 */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="subjectCode">
                        科目編號 <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="subjectCode"
                        name="subjectCode"
                        placeholder="數字"
                        defaultValue={selectedNode?.code || ""}
                        required
                      />
                    </div>
                  </div>

                  {/* 第二列：科目名稱、科目英文名 */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="subjectName">
                        科目名稱 <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="subjectName"
                        name="subjectName"
                        placeholder="文字輸入框"
                        defaultValue={selectedNode?.name || ""}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="subjectEnglishName">科目英文名</Label>
                      <Input
                        id="subjectEnglishName"
                        name="subjectEnglishName"
                        placeholder="English Name"
                        value={subjectEnglishName}
                        onChange={(e) => setSubjectEnglishName(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* 第三列：子項目編號、借貸別、啟用 */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="childCode">子項目編號</Label>
                      <Input 
                        id="childCode" 
                        name="childCode"
                        placeholder="數字 (3碼)" 
                        defaultValue={selectedNode?.childCode || ""}
                        maxLength={3}
                        pattern="[0-9]{0,3}"
                        onInput={(e) => {
                          const target = e.target as HTMLInputElement;
                          target.value = target.value.replace(/[^0-9]/g, '').slice(0, 3);
                        }}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>借貸別</Label>
                      <RadioGroup value={accountType} onValueChange={setAccountType} className="flex gap-4 pt-2">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="debit" id="debit" />
                          <Label htmlFor="debit" className="cursor-pointer font-normal">
                            借
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="credit" id="credit" />
                          <Label htmlFor="credit" className="cursor-pointer font-normal">
                            貸
                          </Label>
                        </div>
                      </RadioGroup>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="activeStatus">啟用</Label>
                      <div className="pt-2">
                        <Switch id="activeStatus" checked={isActive} onCheckedChange={setIsActive} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">科目說明</Label>
                    <Textarea
                      id="description"
                      name="description"
                      placeholder="輸入科目說明..."
                      className="min-h-[200px]"
                      defaultValue={selectedNode?.description || ""}
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <Button type="button" variant="outline" onClick={handleCancel}>
                      取消
                    </Button>
                    <Button type="submit">確認</Button>
                  </div>
                </form>
              </div>
            </div>
          </CardContent>
          </Card>
        </div>

        {/* 批次調整狀態對話框 */}
        <Dialog open={showBatchConfirm} onOpenChange={setShowBatchConfirm}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>批次調整狀態</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <p className="text-sm text-muted-foreground">
                將選中的 {selectedCodes.size} 個科目狀態調整為：
              </p>
              <div className="space-y-2">
                <Label>選擇狀態</Label>
                <Select value={batchStatusValue} onValueChange={setBatchStatusValue}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="已啟用">已啟用</SelectItem>
                    <SelectItem value="未啟用">未啟用</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowBatchConfirm(false)}>
                取消
              </Button>
              <Button onClick={confirmBatchToggle}>
                確認調整
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 刪除確認對話框 */}
        <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>確認是否刪除</AlertDialogTitle>
              <AlertDialogDescription>
                確定要刪除科目「{selectedNode?.code} {selectedNode?.name}」嗎？此操作無法復原。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete}>確認刪除</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </main>
    </>
  );
}
