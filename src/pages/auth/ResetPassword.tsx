import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TrendingUp, Loader2, Eye, EyeOff } from "lucide-react";
import { CandlestickBackground } from "@/components/auth/CandlestickBackground";
import { PasswordStrengthBar, PasswordChecklist, getPasswordStrength } from "@/components/auth/PasswordStrength";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);

  useEffect(() => {
    // Check if we have a recovery session
    const hash = window.location.hash;
    if (hash.includes("type=recovery") || hash.includes("access_token")) {
      setTokenValid(true);
    } else {
      // Try to get session - if user landed here from email link, Supabase auto-exchanges
      supabase.auth.getSession().then(({ data }) => {
        setTokenValid(!!data.session);
      });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (getPasswordStrength(password) < 4) {
      setErrorMsg("Password does not meet all requirements");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    navigate("/auth/reset-success");
  };

  if (tokenValid === null) return null;

  if (tokenValid === false) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-background p-4">
        <CandlestickBackground />
        <div className="relative z-10 w-full max-w-[440px]">
          <Card className="border-border">
            <CardContent className="py-10 text-center space-y-4">
              <p className="text-sm text-muted-foreground">This reset link has expired or is invalid. Request a new one.</p>
              <Button onClick={() => navigate("/auth/forgot-password")}>Request new link</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background p-4">
      <CandlestickBackground />
      <div className="relative z-10 w-full max-w-[440px]">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
            <TrendingUp className="h-7 w-7 text-primary" />
          </div>
          <h1 className="text-xl font-bold">DeQuality</h1>
        </div>

        <Card className="border-border">
          <CardHeader className="pb-2 text-center">
            <h2 className="text-lg font-semibold">Set new password</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs">New Password</Label>
                <div className="relative">
                  <Input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <PasswordStrengthBar password={password} />
                <PasswordChecklist password={password} />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Confirm New Password</Label>
                <div className="relative">
                  <Input type={showConfirm ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {errorMsg && <p className="text-xs text-loss text-center">{errorMsg}</p>}

              <Button type="submit" className="w-full h-11" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Set New Password
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
