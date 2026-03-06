import { X } from "lucide-react";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export function WelcomeBanner() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name, welcome_banner_dismissed")
        .eq("user_id", user!.id)
        .maybeSingle();
      return data;
    },
    enabled: !!user,
    staleTime: 30000,
  });

  // As soon as the banner becomes visible for the first time,
  // immediately write welcome_banner_dismissed: true to the DB.
  // This means: on ANY subsequent login, the DB already has true
  // so the banner never shows again — even if the user never clicked X.
  // The banner still shows for the CURRENT session because we only
  // update the DB here, not the local cache.
  useEffect(() => {
    if (!user || !profile) return;
    if ((profile as any).welcome_banner_dismissed === true) return;

    // Banner is visible right now — mark it dismissed in DB silently
    console.log("[WelcomeBanner] first session — writing welcome_banner_dismissed: true to DB");
    supabase
      .from("profiles")
      .update({ welcome_banner_dismissed: true } as any)
      .eq("user_id", user.id)
      .then(({ error }) => {
        if (error) console.error("[WelcomeBanner] failed to auto-dismiss:", error);
        else console.log("[WelcomeBanner] ✅ auto-dismissed in DB. Will not show on next login.");
      });
  }, [user, profile]);

  const handleDismiss = () => {
    // Update local cache immediately so banner disappears right now
    queryClient.setQueryData(["profile", user?.id], (old: any) => ({
      ...old,
      welcome_banner_dismissed: true,
    }));
    // DB was already updated by the useEffect above
  };

  if (isLoading || !profile) return null;

  // welcome_banner_dismissed: true in DB means any login after first → never show
  // welcome_banner_dismissed: false means this is the first session → show banner
  if ((profile as any).welcome_banner_dismissed === true) return null;

  const firstName = (profile as any).full_name?.split(" ")[0] || "there";

  return (
    <div className="relative mb-4 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3">
      <button
        onClick={handleDismiss}
        className="absolute right-3 top-3 text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Dismiss welcome banner"
      >
        <X className="h-4 w-4" />
      </button>
      <p className="text-sm font-medium pr-6">
        Welcome to DeQuality, {firstName}. 👋
      </p>
      <p className="text-xs text-muted-foreground mt-0.5">
        Start by building your first daily narrative.
      </p>
    </div>
  );
}