import { Bell } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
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

  // Weekend: Friday 22:00 UTC through Sunday 22:00 UTC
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
  const [info, setInfo] = useState(getSessionInfo);

  // IMPORTANT: use the same query key ["profile", user?.id] as OnboardingGate,
  // SettingsPage, and WelcomeBanner so they all share one cache entry.
  // When Onboarding.tsx writes full_name to the cache, this component sees it immediately.
  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("user_id", user!.id)
        .maybeSingle();
      console.log("[TopBar] profile fetched from DB. full_name:", data?.full_name);
      return data;
    },
    enabled: !!user,
    staleTime: 30000,
  });

  useEffect(() => {
    const interval = setInterval(() => setInfo(getSessionInfo()), 60000);
    return () => clearInterval(interval);
  }, []);

  const initials = getInitials((profile as any)?.full_name);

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