import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from "@/components/ui/select";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TrendingUp, Loader2 } from "lucide-react";
import { CandlestickBackground } from "@/components/auth/CandlestickBackground";
import { cn } from "@/lib/utils";

const timezoneGroups = [
  {
    label: "Africa",
    zones: [
      "Africa/Lagos",        // Nigeria, West Africa (WAT UTC+1)
      "Africa/Abidjan",      // Ivory Coast, Ghana, Senegal (GMT UTC+0)
      "Africa/Accra",        // Ghana
      "Africa/Nairobi",      // Kenya, East Africa (EAT UTC+3)
      "Africa/Johannesburg", // South Africa (SAST UTC+2)
      "Africa/Cairo",        // Egypt (EET UTC+2)
      "Africa/Casablanca",   // Morocco (WET UTC+0/+1)
      "Africa/Addis_Ababa",  // Ethiopia (EAT UTC+3)
      "Africa/Dar_es_Salaam",// Tanzania (EAT UTC+3)
      "Africa/Kampala",      // Uganda (EAT UTC+3)
      "Africa/Kigali",       // Rwanda (CAT UTC+2)
      "Africa/Lusaka",       // Zambia (CAT UTC+2)
    ],
  },
  {
    label: "Europe",
    zones: [
      "Europe/London",
      "Europe/Paris",
      "Europe/Berlin",
      "Europe/Amsterdam",
      "Europe/Zurich",
      "Europe/Moscow",
      "Europe/Istanbul",
    ],
  },
  {
    label: "Americas",
    zones: [
      "America/New_York",
      "America/Chicago",
      "America/Denver",
      "America/Los_Angeles",
      "America/Toronto",
      "America/Sao_Paulo",
    ],
  },
  {
    label: "Asia & Middle East",
    zones: [
      "Asia/Dubai",
      "Asia/Riyadh",
      "Asia/Karachi",
      "Asia/Kolkata",
      "Asia/Singapore",
      "Asia/Shanghai",
      "Asia/Tokyo",
      "Asia/Hong_Kong",
    ],
  },
  {
    label: "Pacific",
    zones: [
      "Australia/Sydney",
      "Pacific/Auckland",
    ],
  },
  {
    label: "UTC",
    zones: ["UTC"],
  },
];

const experienceLevels = ["Beginner", "Intermediate", "Advanced"];
const currencies = ["USD", "EUR", "GBP", "JPY", "AUD", "CAD", "CHF"];

export default function Onboarding() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Read fullName from location.state first (same-tab flow),
  // fall back to localStorage (cross-tab flow — user opened email link in new tab).
  // localStorage persists across tabs unlike sessionStorage.
  const fullName: string =
    location.state?.fullName ||
    localStorage.getItem("dq_pending_full_name") ||
    "";

  console.log("[Onboarding] mounted.",
    "| location.state:", JSON.stringify(location.state),
    "| localStorage fullName:", localStorage.getItem("dq_pending_full_name"),
    "| resolved fullName:", fullName
  );

  const [timezone, setTimezone] = useState(
    Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
  );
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

    // Clean up localStorage now that the name is safely in the DB
    localStorage.removeItem("dq_pending_full_name");
    console.log("[Onboarding] ✅ localStorage cleared");

    // Synchronously update the shared React Query cache before navigating.
    // All components using ["profile", user.id] — TopBar, WelcomeBanner,
    // SettingsPage — will read the correct full_name immediately without a refetch.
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
                  {timezoneGroups.map((group) => (
                    <SelectGroup key={group.label}>
                      <SelectLabel className="text-xs font-semibold text-muted-foreground px-2 py-1">
                        {group.label}
                      </SelectLabel>
                      {group.zones.map((tz) => (
                        <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                      ))}
                    </SelectGroup>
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