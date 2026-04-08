import { Bell } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

function getSessionInfo(): { session: string; dateStr: string; isWeekend: boolean } {
  const now = new Date();
  const utcDay = now.getUTCDay();
  const utcH = now.getUTCHours();
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dateStr = `${days[now.getDay()]} ${now.getDate()} ${months[now.getMonth()]}`;

  const isWeekend =
    (utcDay === 5 && utcH >= 22) ||
    utcDay === 6 ||
    (utcDay === 0 && utcH < 22);

  if (isWeekend) {
    return { session: "Weekend · Rest & Review", dateStr, isWeekend: true };
  }

  let session = "Off Market";
  if (utcH >= 0 && utcH < 8) session = "Asian";
  if (utcH >= 8 && utcH < 16) session = "London";
  if (utcH >= 13 && utcH < 21) session = "New York";

  return { session, dateStr, isWeekend: false };
}

function getInitials(name?: string | null): string {
  if (!name || !name.trim()) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return parts[0].substring(0, 2).toUpperCase();
}

export function TopBar() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [info, setInfo] = useState(getSessionInfo);

  // Use the same cache key as OnboardingGate, SettingsPage, and WelcomeBanner.
  // This means the profile is ALWAYS read from cache if already loaded —
  // no extra network request, and the initials update instantly when the
  // cache is updated by any other component (e.g. Settings save).
  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, default_account_size, default_risk_percent")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
    // Keep stale for 30s — consistent with OnboardingGate and SettingsPage
    staleTime: 30000,
  });

  // If the profile query has not run yet but there is already cached data
  // from OnboardingGate (which always fetches on mount), use it immediately.
  // This prevents the ? flashing on page transitions.
  const cachedProfile = queryClient.getQueryData(["profile", user?.id]) as any;
  const resolvedProfile = (profile as any) || cachedProfile;
  const initials = getInitials(resolvedProfile?.full_name);

  useEffect(() => {
    const interval = setInterval(() => setInfo(getSessionInfo()), 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="flex h-12 items-center justify-between border-b border-border bg-card px-4 md:px-6">
      {/* Session pill */}
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-medium",
            info.isWeekend
              ? "bg-amber-500/15 text-amber-400 animate-[pulse_3s_cubic-bezier(0.4,0,0.6,1)_infinite]"
              : "bg-muted text-foreground"
          )}
        >
          {info.isWeekend ? info.session : `${info.session} · ${info.dateStr}`}
        </span>
      </div>

      <div className="flex items-center gap-3">
        {/* Notification bell */}
        <Popover>
          <PopoverTrigger asChild>
            <button className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
              <Bell className="h-4 w-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-64">
            <p className="text-sm font-medium">Notifications</p>
            <p className="mt-2 text-xs text-muted-foreground">No notifications yet.</p>
          </PopoverContent>
        </Popover>

        {/* Profile avatar — shows initials from full_name */}
        <button
          onClick={() => navigate("/settings")}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground transition-transform hover:scale-105"
          title="Go to Settings"
        >
          {initials}
        </button>
      </div>
    </header>
  );
}