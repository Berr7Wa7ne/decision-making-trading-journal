import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import { CandlestickBackground } from "@/components/auth/CandlestickBackground";
import { AnimatedEnvelope } from "@/components/auth/AnimatedIcons";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function VerifyOTP() {
  const navigate = useNavigate();
  const location = useLocation();

  const email: string = location.state?.email || "";
  const fullName: string = location.state?.fullName || "";

  console.log("[VerifyOTP] mounted. location.state:", JSON.stringify(location.state), "| email:", email, "| fullName:", fullName);

  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [status, setStatus] = useState<"idle" | "verifying" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [countdown, setCountdown] = useState(60);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const verifyOtp = useCallback(async (code: string) => {
    setStatus("verifying");

    const { error } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: "signup",
    });

    if (error) {
      setStatus("error");
      setErrorMsg("Incorrect code. Try again.");
      setOtp(Array(6).fill(""));
      setTimeout(() => inputRefs.current[0]?.focus(), 300);
      return;
    }

    setStatus("success");
    console.log("[VerifyOTP] ✅ OTP verified. Navigating to /auth/onboarding with state:", { email, fullName });

    // Forward fullName to Onboarding — this is the only place it needs to travel
    setTimeout(() => {
      navigate("/auth/onboarding", { state: { email, fullName } });
    }, 1000);
  }, [email, fullName, navigate]);

  const handleChange = (index: number, value: string) => {
    if (status === "verifying" || status === "success") return;
    setStatus("idle");
    setErrorMsg("");

    if (value.length > 1) {
      const digits = value.replace(/\D/g, "").slice(0, 6).split("");
      const newOtp = [...otp];
      digits.forEach((d, i) => { if (index + i < 6) newOtp[index + i] = d; });
      setOtp(newOtp);
      const nextIdx = Math.min(index + digits.length, 5);
      inputRefs.current[nextIdx]?.focus();
      if (newOtp.every(d => d !== "")) verifyOtp(newOtp.join(""));
      return;
    }

    const digit = value.replace(/\D/g, "");
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);
    if (digit && index < 5) inputRefs.current[index + 1]?.focus();
    if (newOtp.every(d => d !== "")) verifyOtp(newOtp.join(""));
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      const newOtp = [...otp];
      newOtp[index - 1] = "";
      setOtp(newOtp);
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = async () => {
    const { error } = await supabase.auth.resend({ type: "signup", email });
    if (error) toast.error(error.message);
    else toast.success("New code sent!");
    setCountdown(60);
  };

  if (!email) {
    navigate("/auth/register");
    return null;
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
            <AnimatedEnvelope />
            <h2 className="text-lg font-semibold">Verify your email</h2>
            <p className="text-sm text-muted-foreground">
              Enter the 6-digit code we sent to{" "}
              <span className="font-medium text-foreground">{email}</span>
            </p>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex justify-center gap-3">
              {otp.map((digit, i) => (
                <motion.input
                  key={i}
                  ref={(el) => { inputRefs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={digit}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  animate={
                    status === "error" ? { x: [0, -8, 8, -4, 4, 0] } :
                    status === "success" ? { scale: [1, 1.05, 1] } : {}
                  }
                  transition={{ duration: 0.4 }}
                  className={cn(
                    "h-12 w-10 rounded-lg border-2 bg-background text-center text-lg font-bold outline-none transition-all",
                    status === "error" ? "border-loss text-loss" :
                    status === "success" ? "border-profit text-profit" :
                    digit ? "border-primary scale-105" : "border-border",
                    status === "verifying" && "animate-pulse"
                  )}
                  disabled={status === "verifying" || status === "success"}
                />
              ))}
            </div>
            {status === "success" && (
              <p className="text-center text-sm text-profit font-medium">✓ Verified!</p>
            )}
            {errorMsg && <p className="text-center text-xs text-loss">{errorMsg}</p>}
            <div className="text-center text-sm text-muted-foreground">
              {countdown > 0 ? (
                <span>Resend code in 0:{countdown.toString().padStart(2, "0")}</span>
              ) : (
                <button onClick={handleResend} className="font-medium text-primary hover:underline">
                  Resend code
                </button>
              )}
            </div>
            <p className="text-center text-xs text-muted-foreground">
              Wrong email?{" "}
              <button
                onClick={() => navigate("/auth/register")}
                className="font-medium text-primary hover:underline"
              >
                Go back
              </button>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}