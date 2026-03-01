import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import { CandlestickBackground } from "@/components/auth/CandlestickBackground";
import { AnimatedLockEmail } from "@/components/auth/AnimatedIcons";
import { toast } from "sonner";

export default function ResetEmailSent() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";
  const [countdown, setCountdown] = useState(60);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleResend = async () => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });
    if (error) toast.error(error.message);
    else toast.success("Reset link resent!");
    setCountdown(60);
  };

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
            <AnimatedLockEmail />
            <h2 className="text-lg font-semibold">Check your email</h2>
            <p className="text-sm text-muted-foreground">
              We sent a password reset link to <span className="font-medium text-foreground">{email}</span>. The link expires in 15 minutes.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center text-sm text-muted-foreground">
              {countdown > 0 ? (
                <span>Resend in 0:{countdown.toString().padStart(2, "0")}</span>
              ) : (
                <button onClick={handleResend} className="font-medium text-primary hover:underline">Resend link</button>
              )}
            </div>

            <div className="rounded-lg bg-warning/10 p-3">
              <p className="text-xs text-warning">The link expires in 15 minutes. Check your spam folder if you don't see it.</p>
            </div>

            <p className="text-center text-sm text-muted-foreground">
              <button type="button" onClick={() => navigate("/auth/login")} className="font-medium text-primary hover:underline">Back to login</button>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
