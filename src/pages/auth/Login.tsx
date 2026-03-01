import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TrendingUp, Loader2, Eye, EyeOff, Check } from "lucide-react";
import { CandlestickBackground } from "@/components/auth/CandlestickBackground";
import { EquityCurve } from "@/components/auth/AnimatedIcons";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [shake, setShake] = useState(false);
  const [failCount, setFailCount] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);

  const isLocked = lockedUntil && Date.now() < lockedUntil;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;
    setErrorMsg("");
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setLoading(false);
      const newFails = failCount + 1;
      setFailCount(newFails);

      if (newFails >= 5) {
        setLockedUntil(Date.now() + 10 * 60 * 1000);
        setErrorMsg("Too many failed attempts. Please try again in 10 minutes.");
        return;
      }

      // Show specific error
      if (error.message.includes("Invalid login")) {
        setErrorMsg("Incorrect email or password.");
      } else if (error.message.includes("Email not confirmed")) {
        setErrorMsg("Please verify your email first.");
      } else {
        setErrorMsg(error.message);
      }

      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    setSuccess(true);
    setFailCount(0);
    setTimeout(() => navigate("/", { replace: true }), 800);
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
          <p className="mt-1 text-sm text-muted-foreground">Trade with a plan. Journal with purpose.</p>
        </div>

        <motion.div animate={shake ? { x: [0, -8, 8, -4, 4, 0] } : {}} transition={{ duration: 0.4 }}>
          <Card className="border-border overflow-hidden">
            <EquityCurve />
            <CardHeader className="pb-2 text-center pt-2">
              <h2 className="text-lg font-semibold">Welcome back</h2>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-xs">Email</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required
                    className={errorMsg ? "border-loss" : ""} />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="password" className="text-xs">Password</Label>
                  <div className="relative">
                    <Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required
                      className={errorMsg ? "border-loss" : ""} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="flex justify-end">
                    <button type="button" onClick={() => navigate("/auth/forgot-password")} className="text-xs text-primary hover:underline">
                      Forgot Password?
                    </button>
                  </div>
                </div>

                {errorMsg && <p className="text-xs text-loss text-center">{errorMsg}</p>}

                <Button type="submit" className="w-full h-11" disabled={loading || success || !!isLocked}>
                  {loading && !success && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {success && <Check className="mr-2 h-4 w-4" />}
                  {success ? "Signed In" : "Sign In"}
                </Button>
              </form>

              <p className="mt-4 text-center text-sm text-muted-foreground">
                Don't have an account?{" "}
                <button type="button" onClick={() => navigate("/auth/register")} className="font-medium text-primary hover:underline">Sign up</button>
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
