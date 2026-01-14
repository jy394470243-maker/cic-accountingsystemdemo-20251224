import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { FileText } from "lucide-react";

interface VoucherCardProps {
  remarks?: string;
  date: string;
  amount?: number | null;
  status: string;
}

const statusStyles: Record<string, { bg: string; text: string; border: string }> = {
  "草稿": {
    bg: "bg-muted/50",
    text: "text-muted-foreground",
    border: "border-muted"
  },
  "審核中": {
    bg: "bg-blue-500/10",
    text: "text-blue-600",
    border: "border-blue-500/20"
  },
  "審核通過": {
    bg: "bg-green-500/10",
    text: "text-green-600",
    border: "border-green-500/20"
  },
  "已過帳": {
    bg: "bg-purple-500/10",
    text: "text-purple-600",
    border: "border-purple-500/20"
  },
  "已退回": {
    bg: "bg-red-500/10",
    text: "text-red-600",
    border: "border-red-500/20"
  }
};

export function VoucherCard({
  remarks,
  date,
  amount,
  status,
}: VoucherCardProps) {
  const statusStyle = statusStyles[status] || statusStyles["草稿"];
  const formattedDate = new Date(date).toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  const formattedAmount = amount ? `NT$ ${amount.toLocaleString('zh-TW')}` : 'NT$ 0';

  return (
    <Card className="p-4">
      <CardContent className="p-0">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary flex-shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="space-y-1 flex-1 min-w-0">
              <h4 className="font-medium text-foreground truncate">
                {remarks || "無摘要"}
              </h4>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm text-muted-foreground">{formattedDate}</span>
                <Badge 
                  variant="outline" 
                  className={cn(
                    "text-xs",
                    statusStyle.bg,
                    statusStyle.text,
                    statusStyle.border
                  )}
                >
                  {status}
                </Badge>
              </div>
            </div>
          </div>
          <div className="text-lg font-semibold text-foreground flex-shrink-0">
            {formattedAmount}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


