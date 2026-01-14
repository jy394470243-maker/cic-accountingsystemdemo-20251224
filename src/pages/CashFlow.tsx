import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function CashFlow() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [visibleBanks, setVisibleBanks] = useState({
    "台灣銀行帳戶": true,
    "玉山銀行帳戶": true,
    "中國信託帳戶": true,
  });
  const [visibleCheckTypes, setVisibleCheckTypes] = useState({
    "收受支票": true,
    "開立支票": true,
  });

  // 範例資金流量數據
  const cashFlowData = [
    {
      date: "2024-03-01",
      "台灣銀行帳戶": 1200000,
      "玉山銀行帳戶": 850000,
      "中國信託帳戶": 650000
    },
    {
      date: "2024-03-08",
      "台灣銀行帳戶": 1350000,
      "玉山銀行帳戶": 920000,
      "中國信託帳戶": 580000
    },
    {
      date: "2024-03-15",
      "台灣銀行帳戶": 1180000,
      "玉山銀行帳戶": 1050000,
      "中國信託帳戶": 720000
    },
    {
      date: "2024-03-22",
      "台灣銀行帳戶": 1420000,
      "玉山銀行帳戶": 880000,
      "中國信託帳戶": 690000
    },
    {
      date: "2024-03-29",
      "台灣銀行帳戶": 1550000,
      "玉山銀行帳戶": 1120000,
      "中國信託帳戶": 780000
    }
  ];

  // 範例支票統計數據
  const checkData = [
    {
      date: "2024-03-01",
      "收受支票": 450000,
      "開立支票": 320000
    },
    {
      date: "2024-03-08",
      "收受支票": 520000,
      "開立支票": 380000
    },
    {
      date: "2024-03-15",
      "收受支票": 480000,
      "開立支票": 420000
    },
    {
      date: "2024-03-22",
      "收受支票": 610000,
      "開立支票": 350000
    },
    {
      date: "2024-03-29",
      "收受支票": 580000,
      "開立支票": 460000
    }
  ];

  useEffect(() => {
    // 模擬載入延遲
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const toggleBank = (bank: string) => {
    setVisibleBanks(prev => ({
      ...prev,
      [bank]: !prev[bank]
    }));
  };

  const toggleCheckType = (checkType: string) => {
    setVisibleCheckTypes(prev => ({
      ...prev,
      [checkType]: !prev[checkType]
    }));
  };

  const CustomLegend = ({ payload, onClick, visibleItems }: any) => {
    return (
      <div className="flex justify-center gap-6 mt-4">
        {payload.map((entry: any, index: number) => {
          const isVisible = visibleItems[entry.value];
          return (
            <div
              key={`item-${index}`}
              className="flex items-center gap-2 cursor-pointer transition-opacity"
              onClick={() => onClick(entry)}
              style={{
                opacity: isVisible ? 1 : 0.5,
              }}
            >
              <div
                style={{
                  width: 12,
                  height: 12,
                  backgroundColor: entry.color,
                  borderRadius: 2,
                }}
              />
              <span className="text-sm">{entry.value}</span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="p-6 pt-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/checks")}
              className="rounded-full"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-semibold text-foreground">資金圖表分析</h1>
              <p className="text-muted-foreground mt-1">查看資金流動與支票統計</p>
            </div>
          </div>

          {/* Cash Flow Chart - Bar */}
          <Card>
            <CardHeader>
              <CardTitle>資金預測表</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center h-[350px]">
                  <p className="text-muted-foreground">載入中...</p>
                </div>
              ) : cashFlowData.length === 0 ? (
                <div className="flex items-center justify-center h-[350px]">
                  <p className="text-muted-foreground">暫無資料</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={cashFlowData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend 
                    content={<CustomLegend visibleItems={visibleBanks} onClick={(e: any) => {
                      if (e && e.value) {
                        toggleBank(e.value);
                      }
                    }} />}
                  />
                  <Bar dataKey="台灣銀行帳戶" fill="#3b82f6" fillOpacity={visibleBanks["台灣銀行帳戶"] ? 1 : 0} strokeOpacity={visibleBanks["台灣銀行帳戶"] ? 1 : 0} />
                  <Bar dataKey="玉山銀行帳戶" fill="#10b981" fillOpacity={visibleBanks["玉山銀行帳戶"] ? 1 : 0} strokeOpacity={visibleBanks["玉山銀行帳戶"] ? 1 : 0} />
                  <Bar dataKey="中國信託帳戶" fill="#f59e0b" fillOpacity={visibleBanks["中國信託帳戶"] ? 1 : 0} strokeOpacity={visibleBanks["中國信託帳戶"] ? 1 : 0} />
                </BarChart>
              </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Check Statistics Chart - Bar */}
          <Card>
            <CardHeader>
              <CardTitle>支票統計</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center h-[350px]">
                  <p className="text-muted-foreground">載入中...</p>
                </div>
              ) : checkData.length === 0 ? (
                <div className="flex items-center justify-center h-[350px]">
                  <p className="text-muted-foreground">暫無資料</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={checkData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend 
                    content={<CustomLegend visibleItems={visibleCheckTypes} onClick={(e: any) => {
                      if (e && e.value) {
                        toggleCheckType(e.value);
                      }
                    }} />}
                  />
                  <Bar dataKey="收受支票" fill="#8b5cf6" fillOpacity={visibleCheckTypes["收受支票"] ? 1 : 0} strokeOpacity={visibleCheckTypes["收受支票"] ? 1 : 0} />
                  <Bar dataKey="開立支票" fill="#ec4899" fillOpacity={visibleCheckTypes["開立支票"] ? 1 : 0} strokeOpacity={visibleCheckTypes["開立支票"] ? 1 : 0} />
                </BarChart>
              </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
      </div>
    </div>
  );
}
