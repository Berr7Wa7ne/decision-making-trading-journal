import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { PasswordStrengthBar, PasswordChecklist, getPasswordStrength } from "@/components/auth/PasswordStrength";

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
const commonPairs = ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD", "USD/CAD", "NZD/USD", "EUR/GBP", "GBP/JPY", "XAU/USD", "NAS100", "US30", "SPX500"];
const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function SettingsPage() {
  const { user, signOut } = useAuth();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();

  const [fullName, setFullName] = useState("");
  const [timezone, setTimezone] = useState("UTC");
  const [experienceLevel, setExperienceLevel] = useState("Beginner");
  const [preferredCurrency, setPreferredCurrency] = useState("USD");
  const [savingProfile, setSavingProfile] = useState(false);

  const [accountSize, setAccountSize] = useState("10000");
  const [riskPercent, setRiskPercent] = useState("1");
  const [preferredPairs, setPreferredPairs] = useState<string[]>([]);
  const [customPairInput, setCustomPairInput] = useState("");
  const [savingDefaults, setSavingDefaults] = useState(false);

  const [dailyReminderEnabled, setDailyReminderEnabled] = useState(false);
  const [dailyReminderTime, setDailyReminderTime] = useState("07:00");
  const [weeklyReminderEnabled, setWeeklyReminderEnabled] = useState(false);
  const [weeklyReminderDay, setWeeklyReminderDay] = useState("Friday");
  const [weeklyReminderTime, setWeeklyReminderTime] = useState("17:00");
  const [savingNotifications, setSavingNotifications] = useState(false);

  const [darkMode, setDarkMode] = useState(true);

  const [resetOpen, setResetOpen] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [pwError, setPwError] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  // IMPORTANT: same query key as TopBar, WelcomeBanner, OnboardingGate
  // All components share one cache entry for the profile
  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
    staleTime: 30000,
  });

  useEffect(() => {
    if (profile) {
      const p = profile as any;
      setFullName(p.full_name || "");
      setTimezone(p.timezone || "UTC");
      setExperienceLevel(p.experience_level || "Beginner");
      setPreferredCurrency(p.preferred_currency || "USD");
      setAccountSize(String(p.default_account_size || 10000));
      setRiskPercent(String(p.default_risk_percent || 1));
      setPreferredPairs(p.preferred_pairs || []);
      setDailyReminderEnabled(p.daily_reminder_enabled || false);
      setDailyReminderTime(p.daily_reminder_time?.substring(0, 5) || "07:00");
      setWeeklyReminderEnabled(p.weekly_reminder_enabled || false);
      setWeeklyReminderDay(p.weekly_reminder_day || "Friday");
      setWeeklyReminderTime(p.weekly_reminder_time?.substring(0, 5) || "17:00");
    }
  }, [profile]);

  const handleSaveProfile = async () => {
    if (!user) return;
    setSavingProfile(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName || null,
        timezone,
        experience_level: experienceLevel,
        preferred_currency: preferredCurrency,
      } as any)
      .eq("user_id", user.id);

    setSavingProfile(false);

    if (error) {
      console.error("Settings save error:", error);
      toast.error("Something went wrong. Please try again.");
      return;
    }

    // Update cache immediately so TopBar avatar reflects new name without a refetch
    queryClient.setQueryData(["profile", user.id], (old: any) => ({
      ...old,
      full_name: fullName || null,
      timezone,
      experience_level: experienceLevel,
      preferred_currency: preferredCurrency,
    }));

    toast.success("Profile saved");
  };

  const handleSaveDefaults = async () => {
    if (!user) return;
    setSavingDefaults(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        default_account_size: parseFloat(accountSize) || 10000,
        default_risk_percent: parseFloat(riskPercent) || 1,
        preferred_pairs: preferredPairs,
      } as any)
      .eq("user_id", user.id);

    setSavingDefaults(false);

    if (error) {
      console.error("Settings save error:", error);
      toast.error("Something went wrong. Please try again.");
      return;
    }

    queryClient.setQueryData(["profile", user.id], (old: any) => ({
      ...old,
      default_account_size: parseFloat(accountSize) || 10000,
      default_risk_percent: parseFloat(riskPercent) || 1,
      preferred_pairs: preferredPairs,
    }));

    toast.success("Defaults saved");
  };

  const handleSaveNotifications = async () => {
    if (!user) return;
    setSavingNotifications(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        daily_reminder_enabled: dailyReminderEnabled,
        daily_reminder_time: dailyReminderTime + ":00",
        weekly_reminder_enabled: weeklyReminderEnabled,
        weekly_reminder_day: weeklyReminderDay,
        weekly_reminder_time: weeklyReminderTime + ":00",
      } as any)
      .eq("user_id", user.id);

    setSavingNotifications(false);

    if (error) {
      toast.error("Failed to save notifications");
      return;
    }

    toast.success("Notification preferences saved");
  };

  const handleResetPassword = async () => {
    setPwError("");
    if (getPasswordStrength(newPw) < 4) { setPwError("Password does not meet all requirements"); return; }
    if (newPw !== confirmPw) { setPwError("Passwords do not match"); return; }

    setSavingPw(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user?.email || "",
      password: currentPw,
    });

    if (signInError) {
      setSavingPw(false);
      setPwError("Current password is incorrect");
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: newPw });
    setSavingPw(false);

    if (error) { setPwError(error.message); return; }

    toast.success("Password updated successfully.");
    setResetOpen(false);
    setCurrentPw(""); setNewPw(""); setConfirmPw("");
  };

  const toggleDark = (checked: boolean) => {
    setDarkMode(checked);
    document.documentElement.classList.toggle("dark", checked);
  };

  const handleLogout = async () => {
    await signOut();
    toast.success("Logged out");
  };

  const togglePair = (pair: string) => {
    setPreferredPairs((prev) =>
      prev.includes(pair) ? prev.filter((p) => p !== pair) : [...prev, pair]
    );
  };

  const addCustomPair = () => {
    const p = customPairInput.trim().toUpperCase();
    if (p && !preferredPairs.includes(p)) setPreferredPairs([...preferredPairs, p]);
    setCustomPairInput("");
  };

  const ResetPasswordForm = (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-xs">Current Password</Label>
        <div className="relative">
          <Input
            type={showCurrent ? "text" : "password"}
            value={currentPw}
            onChange={(e) => setCurrentPw(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowCurrent(!showCurrent)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {pwError === "Current password is incorrect" && (
          <p className="text-xs text-destructive">{pwError}</p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">New Password</Label>
        <div className="relative">
          <Input
            type={showNew ? "text" : "password"}
            value={newPw}
            onChange={(e) => setNewPw(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowNew(!showNew)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <PasswordStrengthBar password={newPw} />
        <PasswordChecklist password={newPw} />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Confirm New Password</Label>
        <div className="relative">
          <Input
            type={showConfirmPw ? "text" : "password"}
            value={confirmPw}
            onChange={(e) => setConfirmPw(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPw(!showConfirmPw)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showConfirmPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {pwError && pwError !== "Current password is incorrect" && (
        <p className="text-xs text-destructive text-center">{pwError}</p>
      )}
      <div className="flex gap-3">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => {
            setResetOpen(false);
            setCurrentPw(""); setNewPw(""); setConfirmPw(""); setPwError("");
          }}
        >
          Cancel
        </Button>
        <Button className="flex-1" onClick={handleResetPassword} disabled={savingPw}>
          {savingPw && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Password
        </Button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-lg space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your preferences</p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="w-full grid grid-cols-5 h-9">
          <TabsTrigger value="profile" className="text-xs">Profile</TabsTrigger>
          <TabsTrigger value="defaults" className="text-xs">Account</TabsTrigger>
          <TabsTrigger value="password" className="text-xs">Password</TabsTrigger>
          <TabsTrigger value="notifications" className="text-xs">Alerts</TabsTrigger>
          <TabsTrigger value="appearance" className="text-xs">Theme</TabsTrigger>
        </TabsList>

        {/* Tab 1: Profile */}
        <TabsContent value="profile">
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Profile</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Full Name</Label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Email</Label>
                <Input value={user?.email || ""} disabled className="opacity-60" />
              </div>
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
                      onClick={() => setExperienceLevel(l)}
                      className={cn(
                        "flex-1 rounded-lg py-2 text-xs font-medium transition-all",
                        experienceLevel === l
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
                      onClick={() => setPreferredCurrency(c)}
                      className={cn(
                        "rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                        preferredCurrency === c
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:bg-accent"
                      )}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <Button className="w-full" onClick={handleSaveProfile} disabled={savingProfile}>
                {savingProfile && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Profile
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Defaults */}
        <TabsContent value="defaults">
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Account Defaults</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Default Account Size ($)</Label>
                <Input type="number" value={accountSize} onChange={(e) => setAccountSize(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Default Risk %</Label>
                <Input type="number" value={riskPercent} onChange={(e) => setRiskPercent(e.target.value)} step="0.1" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Preferred Pairs</Label>
                <div className="flex flex-wrap gap-1.5">
                  {commonPairs.map((pair) => (
                    <button
                      key={pair}
                      type="button"
                      onClick={() => togglePair(pair)}
                      className={cn(
                        "rounded-md px-2.5 py-1 text-xs font-medium transition-all",
                        preferredPairs.includes(pair)
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:bg-accent"
                      )}
                    >
                      {pair}
                    </button>
                  ))}
                  {preferredPairs.filter((p) => !commonPairs.includes(p)).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => togglePair(p)}
                      className="rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground"
                    >
                      {p} ×
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={customPairInput}
                    onChange={(e) => setCustomPairInput(e.target.value)}
                    placeholder="Add custom pair..."
                    className="text-xs"
                    onKeyDown={(e) => e.key === "Enter" && addCustomPair()}
                  />
                  <Button variant="outline" size="sm" onClick={addCustomPair}>Add</Button>
                </div>
              </div>
              <Button className="w-full" onClick={handleSaveDefaults} disabled={savingDefaults}>
                {savingDefaults && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Account Defaults
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Reset Password */}
        <TabsContent value="password">
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Reset Password</CardTitle></CardHeader>
            <CardContent>
              <Button className="w-full" onClick={() => setResetOpen(true)}>Reset Password</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 4: Notifications */}
        <TabsContent value="notifications">
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Notification Preferences</CardTitle></CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm">Daily narrative reminder</Label>
                  <Switch checked={dailyReminderEnabled} onCheckedChange={setDailyReminderEnabled} />
                </div>
                {dailyReminderEnabled && (
                  <div className="space-y-1.5 pl-1">
                    <Label className="text-xs">Reminder time</Label>
                    <Input
                      type="time"
                      value={dailyReminderTime}
                      onChange={(e) => setDailyReminderTime(e.target.value)}
                    />
                  </div>
                )}
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm">Weekly review reminder</Label>
                  <Switch checked={weeklyReminderEnabled} onCheckedChange={setWeeklyReminderEnabled} />
                </div>
                {weeklyReminderEnabled && (
                  <div className="space-y-3 pl-1">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Day</Label>
                      <Select value={weeklyReminderDay} onValueChange={setWeeklyReminderDay}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {daysOfWeek.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Time</Label>
                      <Input
                        type="time"
                        value={weeklyReminderTime}
                        onChange={(e) => setWeeklyReminderTime(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Reminders will appear in your notification inbox in the top bar.
              </p>
              <Button className="w-full" onClick={handleSaveNotifications} disabled={savingNotifications}>
                {savingNotifications && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Notifications
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 5: Appearance */}
        <TabsContent value="appearance">
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Appearance</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <Label>Dark Mode</Label>
                <Switch checked={darkMode} onCheckedChange={toggleDark} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Logout — always visible below tabs */}
      <Button variant="destructive" className="w-full" onClick={handleLogout}>
        Logout
      </Button>

      {/* Reset Password Sheet (mobile) / Dialog (desktop) */}
      {isMobile ? (
        <Sheet open={resetOpen} onOpenChange={setResetOpen}>
          <SheetContent side="bottom" className="space-y-4">
            <SheetHeader><SheetTitle>Reset Password</SheetTitle></SheetHeader>
            {ResetPasswordForm}
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={resetOpen} onOpenChange={setResetOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Reset Password</DialogTitle></DialogHeader>
            {ResetPasswordForm}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}