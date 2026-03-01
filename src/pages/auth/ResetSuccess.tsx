import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import { CandlestickBackground } from "@/components/auth/CandlestickBackground";
import { AnimatedShieldCheck } from "@/components/auth/AnimatedIcons";

export default function ResetSuccess() {
  const navigate = useNavigate();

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
          <CardContent className="py-10 text-center space-y-5">
            <AnimatedShieldCheck />
            <h2 className="text-lg font-semibold">Password updated</h2>
            <p className="text-sm text-muted-foreground">Your password has been changed successfully. You can now sign in with your new password.</p>
            <Button className="w-full h-11" onClick={() => navigate("/auth/login")}>Back to Login</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
