import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, EyeOff } from "lucide-react";
import loginBg from "@/assets/login-bg.png";
import { userService } from "@/services/userService";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 特殊處理：輸入 admin/admin123 時，自動轉換為 user 帳號登入
      if (username === "admin" && password === "admin123") {
        // 查詢 userCode = "user" 的用戶
        const userResponse = await userService.getUserByUserCode("user");
        
        if (userResponse.success && userResponse.data) {
          const user = userResponse.data;
          
          // 保存使用者資訊到 localStorage
          localStorage.setItem("isAuthenticated", "true");
          localStorage.setItem("username", user.username);
          localStorage.setItem("userCode", user.userCode);
          localStorage.setItem("userName", user.username);
          localStorage.setItem("userId", user.id);
          
          // 保存角色資訊
          if (user.roleIds && user.roleIds.length > 0) {
            localStorage.setItem("roleIds", JSON.stringify(user.roleIds));
          }
          if (user.roleNames && user.roleNames.length > 0) {
            localStorage.setItem("roleNames", JSON.stringify(user.roleNames));
          }
          
          toast.success("登入成功！");
          navigate("/");
        } else {
          toast.error("找不到用戶 userCode='user'，請確認該用戶已建立");
          setLoading(false);
        }
      } else {
        // 一般登入：使用後端 API 驗證帳號密碼
        const response = await userService.login(username, password);
        
        if (response.success && response.data) {
          const user = response.data;
          
          // 保存使用者資訊到 localStorage
          localStorage.setItem("isAuthenticated", "true");
          localStorage.setItem("username", user.username);
          localStorage.setItem("userCode", user.userCode);
          localStorage.setItem("userName", user.username);
          localStorage.setItem("userId", user.id);
          
          // 保存角色資訊
          if (user.roleIds && user.roleIds.length > 0) {
            localStorage.setItem("roleIds", JSON.stringify(user.roleIds));
          }
          if (user.roleNames && user.roleNames.length > 0) {
            localStorage.setItem("roleNames", JSON.stringify(user.roleNames));
          }
          
          toast.success("登入成功！");
          navigate("/");
        } else {
          const errorMessage = response.error || response.message || "帳號或密碼錯誤，請重新輸入";
          toast.error(errorMessage);
          setLoading(false);
        }
      }
    } catch (error: any) {
      console.error("登入失敗:", error);
      toast.error(error.message || "登入失敗，請稍後再試");
      setLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat relative"
      style={{ backgroundImage: `url(${loginBg})` }}
    >
      <div className="absolute inset-0 bg-background/40 backdrop-blur-sm" />
      <Card className="w-full max-w-md mx-4 relative z-10 shadow-xl border-border/50 bg-card/95 backdrop-blur-sm">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">系統登入</CardTitle>
          <CardDescription className="text-center">
            請輸入您的帳號密碼以登入系統
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">帳號</Label>
              <Input
                id="username"
                type="text"
                placeholder="請輸入帳號"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">密碼</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="請輸入密碼"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked as boolean)}
              />
              <label
                htmlFor="remember"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                記住帳號
              </label>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "登入中..." : "登入"}
            </Button>
            <p className="text-xs text-muted-foreground text-center mt-4">
              測試帳號: admin / 密碼: admin123（將自動轉為 user 帳號登入）
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
