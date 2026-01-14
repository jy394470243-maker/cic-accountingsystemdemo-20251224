import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface TransactionCardProps {
  title: string;
  company: string;
  date: string;
  category: string;
  amount: string;
  isIncome: boolean;
  categoryColor: "income" | "expense" | "service";
}

const categoryStyles = {
  income: "bg-success/10 text-success border-success/20",
  expense: "bg-destructive/10 text-destructive border-destructive/20",
  service: "bg-primary/10 text-primary border-primary/20",
};

export function TransactionCard({
  title,
  company,
  date,
  category,
  amount,
  isIncome,
  categoryColor,
}: TransactionCardProps) {
  return (
    <Card className="p-4">
      <CardContent className="p-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium",
                isIncome ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
              )}
            >
              {company.charAt(0)}
            </div>
            <div className="space-y-1">
              <h4 className="font-medium text-foreground">{title}</h4>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">{date}</span>
                <Badge variant="outline" className={categoryStyles[categoryColor]}>
                  {category}
                </Badge>
              </div>
            </div>
          </div>
          <div
            className={cn(
              "text-lg font-semibold",
              isIncome ? "text-success" : "text-destructive"
            )}
          >
            {isIncome ? "+" : ""}
            {amount}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}