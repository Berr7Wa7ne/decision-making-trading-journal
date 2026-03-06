import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TrendingUp, Loader2 } from "lucide-react";
import { CandlestickBackground } from "@/components/auth/CandlestickBackground";
import { cn } from "@/lib/utils";

const timezones = [
  "UTC", "America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles",
  "Europe/London", "Europe/Paris", "Europe/Berlin", "Europe/Moscow",
  "Asia/Tokyo", "Asia/Shanghai", "Asia/Singapore", "Asia/Dubai",
  "Australia/Sydney", "Pacific/Auckland",
];

const experienceLevels = ["Beginner", "Intermediate", "Advanced"];
const currencies = ["USD", "EUR", "GBP", "JPY", "AUD", "CAD", "CHF"];

export default function Onboarding() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Read fullName from location.state first, fall back to sessionStorage
  // sessionStorage is the reliable source because location.state can be lost
  // if the component remounts or the router reinitialises during OTP flow
  const fullName: string =
    location.state?.fullName ||
    sessionStorage.getItem("dq_pending_full_name") ||
    "";

  console.log("[Onboarding] mounted. location.state:", JSON.stringify(location.state),
    "| sessionStorage fullName:", sessionStorage.getItem("dq_pending_full_name"),
    "| fullName resolved to:", fullName);

  const [timezone, setTimezone] = useState("UTC");
  const [experience, setExperience] = useState("Beginner");
  const [currency, setCurrency] = useState("USD");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    setSaveError(null);

    console.log("[Onboarding] saving. user.id:", user.id, "| fullName to write:", fullName);

    const { error, data } = await supabase
      .from("profiles")
      .update({
        full_name: fullName || null,
        timezone,
        experience_level: experience,
        preferred_currency: currency,
        onboarding_complete: true,
      } as any)
      .eq("user_id", user.id)
      .select();

    console.log("[Onboarding] DB result:", JSON.stringify(data), "| error:", error);

    if (error) {
      console.error("[Onboarding] ❌ save error:", error);
      setSaveError("Something went wrong. Please try again.");
      setSaving(false);
      return;
    }

    // Clear sessionStorage now that the name is saved to the DB
    sessionStorage.removeItem("dq_pending_full_name");
    console.log("[Onboarding] ✅ sessionStorage cleared");

    // Update the shared React Query cache before navigating
    // This ensures OnboardingGate, TopBar, WelcomeBanner all read the correct data immediately
    queryClient.setQueryData(["profile", user.id], (old: any) => ({
      ...old,
      full_name: fullName || null,
      timezone,
      experience_level: experience,
      preferred_currency: currency,
      onboarding_complete: true,
    }));

    console.log("[Onboarding] ✅ cache updated. Navigating to /");
    navigate("/", { replace: true });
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
            <h2 className="text-lg font-semibold">One last thing.</h2>
            <p className="text-sm text-muted-foreground">Help us set up your experience.</p>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-1.5">
              <Label className="text-xs">Timezone</Label>
              <Select value={timezone} onValueChange={setTimezone}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {timezones.map((tz) => (
                    <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Trading Experience Level</Label>
              <div className="flex gap-2">
                {experienceLevels.map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setExperience(l)}
                    className={cn(
                      "flex-1 rounded-lg py-2.5 text-sm font-medium transition-all",
                      experience === l
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-accent"
                    )}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Preferred Currency</Label>
              <div className="flex flex-wrap gap-2">
                {currencies.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCurrency(c)}
                    className={cn(
                      "rounded-lg px-4 py-2 text-sm font-medium transition-all",
                      currency === c
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-accent"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            {saveError && (
              <p className="text-sm text-destructive text-center">{saveError}</p>
            )}
            <Button className="w-full h-11" onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Let's go
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}