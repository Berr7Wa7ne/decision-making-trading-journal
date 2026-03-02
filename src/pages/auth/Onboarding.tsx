import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [timezone, setTimezone] = useState("UTC");
  const [experience, setExperience] = useState("Beginner");
  const [currency, setCurrency] = useState("USD");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);

    const { error } = await supabase.from("profiles").update({
      timezone,
      experience_level: experience,
      preferred_currency: currency,
      onboarding_complete: true,
    } as any).eq("user_id", user.id);

    if (error) {
      setSaving(false);
      return;
    }

    // Invalidate and wait for refetch so OnboardingGate reads fresh server data
    await queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
    await queryClient.refetchQueries({ queryKey: ["profile", user.id] });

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
                  {timezones.map((tz) => <SelectItem key={tz} value={tz}>{tz}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Trading Experience Level</Label>
              <div className="flex gap-2">
                {experienceLevels.map((l) => (
                  <button key={l} type="button" onClick={() => setExperience(l)}
                    className={cn("flex-1 rounded-lg py-2.5 text-sm font-medium transition-all",
                      experience === l ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"
                    )}>
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Preferred Currency</Label>
              <div className="flex flex-wrap gap-2">
                {currencies.map((c) => (
                  <button key={c} type="button" onClick={() => setCurrency(c)}
                    className={cn("rounded-lg px-4 py-2 text-sm font-medium transition-all",
                      currency === c ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"
                    )}>
                    {c}
                  </button>
                ))}
              </div>
            </div>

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
