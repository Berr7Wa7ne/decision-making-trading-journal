import { X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export function WelcomeBanner() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").eq("user_id", user!.id).maybeSingle();
      return data;
    },
    enabled: !!user,
  });

  const dismissed = (profile as any)?.welcome_banner_dismissed;
  const firstName = (profile as any)?.full_name?.split(" ")[0] || "there";

  if (dismissed || !profile) return null;

  const handleDismiss = async () => {
    await supabase.from("profiles").update({ welcome_banner_dismissed: true } as any).eq("user_id", user!.id);
    queryClient.invalidateQueries({ queryKey: ["profile"] });
  };

  return (
    <div className="relative rounded-lg border border-primary/20 bg-primary/5 p-4">
      <button onClick={handleDismiss} className="absolute right-3 top-3 text-muted-foreground hover:text-foreground">
        <X className="h-4 w-4" />
      </button>
      <p className="pr-8 text-sm">
        Welcome to DeQuality, <span className="font-semibold">{firstName}</span>. Start by building your first daily narrative.
      </p>
    </div>
  );
}
