import { useState, useMemo } from "react";
import { Loader2 } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { DailyRhythmStrip } from "@/components/dashboard/DailyRhythmStrip";
import { MetricCards } from "@/components/dashboard/MetricCards";
import { NarrativeCard } from "@/components/dashboard/NarrativeCard";
import { TodaySession } from "@/components/dashboard/TodaySession";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { LogbookSection } from "@/components/dashboard/LogbookSection";
import { ChecklistSheet } from "@/components/dashboard/ChecklistSheet";
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";

function computeMetrics(trades: any[]) {
  if (!trades || trades.length === 0) {
    return { balance: 10000, weeklyPnl: 0, weeklyR: 0, winRate: 0, avgR: 0, ecr: 0, tradeCount: 0 };
  }
  const accountSize = trades[0]?.account_size || 10000;
  const realTrades = trades.filter((t: any) => !t.is_missed);
  const totalPnl = realTrades.reduce((sum: number, t: any) => sum + (t.pnl || 0), 0);
  const balance = accountSize + totalPnl;

  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay() + 1);
  weekStart.setHours(0, 0, 0, 0);
  const weekTrades = realTrades.filter((t: any) => new Date(t.trade_date) >= weekStart);
  const weeklyPnl = weekTrades.reduce((sum: number, t: any) => sum + (t.pnl || 0), 0);
  const weeklyR = weekTrades.reduce((sum: number, t: any) => sum + (t.result_r || 0), 0);

  const recent = realTrades.slice(0, 20);
  const wins = recent.filter((t: any) => t.result_r !== null && t.result_r > 0).length;
  const winRate = recent.length > 0 ? (wins / recent.length) * 100 : 0;

  const withR = realTrades.filter((t: any) => t.result_r !== null);
  const avgR = withR.length > 0 ? withR.reduce((s: number, t: any) => s + t.result_r, 0) / withR.length : 0;

  const validCount = realTrades.filter((t: any) => t.valid_setup === true).length;
  const planCount = realTrades.filter((t: any) => t.followed_plan === true).length;
  const ecr = realTrades.length > 0 ? ((validCount + planCount) / (realTrades.length * 2)) * 100 : 0;

  return { balance, weeklyPnl, weeklyR, winRate, avgR, ecr, tradeCount: trades.length };
}

export default function Dashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split("T")[0];
  const [checklistOpen, setChecklistOpen] = useState(false);

  const { data: trades, isLoading: tradesLoading } = useQuery({
    queryKey: ["trades", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("trades")
        .select("*")
        .order("trade_date", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: todayNarrative } = useQuery({
    queryKey: ["daily-narrative-today", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("daily_narratives")
        .select("*")
        .eq("narrative_date", today)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: todayChecklist } = useQuery({
    queryKey: ["checklist-today", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("checklists")
        .select("*")
        .eq("checklist_date", today)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: profile } = useQuery({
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
  });

  // Counts for logbook
  const { data: narrativeCount } = useQuery({
    queryKey: ["narrative-count", user?.id],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("daily_narratives")
        .select("*", { count: "exact", head: true });
      if (error) throw error;
      return count || 0;
    },
    enabled: !!user,
  });

  const { data: weeklyCount } = useQuery({
    queryKey: ["weekly-count", user?.id],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("weekly_narratives")
        .select("*", { count: "exact", head: true });
      if (error) throw error;
      return count || 0;
    },
    enabled: !!user,
  });

  const metrics = useMemo(() => computeMetrics(trades || []), [trades]);

  const todayTrades = useMemo(
    () => (trades || []).filter((t: any) => t.trade_date === today && !t.is_missed),
    [trades, today]
  );

  // Rhythm strip logic
  const checklistItems = todayChecklist?.items as any[] | null;
  const checklistComplete = checklistItems ? checklistItems.every((i: any) => i.checked) : false;
  const narrativeExists = !!todayNarrative;
  const hasExecutedTrade = todayTrades.length > 0;
  const hasReviewedTrade = todayTrades.some(
    (t: any) => t.emotion_before || t.emotion_during
  );

  const pairsInFocus = (todayNarrative?.pairs_in_focus as string[]) || [];

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["trades", user?.id] });
    queryClient.invalidateQueries({ queryKey: ["daily-narrative-today", user?.id] });
    queryClient.invalidateQueries({ queryKey: ["checklist-today", user?.id] });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
      {/* Welcome Banner */}
      <WelcomeBanner />

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Your trading cockpit</p>
      </div>

      {/* 1. Daily Rhythm Strip */}
      <DailyRhythmStrip
        checklistComplete={checklistComplete}
        narrativeExists={narrativeExists}
        hasExecutedTrade={hasExecutedTrade}
        hasReviewedTrade={hasReviewedTrade}
        onPrepareClick={() => setChecklistOpen(true)}
      />

      {/* Checklist Sheet */}
      <ChecklistSheet
        open={checklistOpen}
        onOpenChange={setChecklistOpen}
        checklist={todayChecklist}
        onSaved={() => {
          queryClient.invalidateQueries({ queryKey: ["checklist-today"] });
        }}
      />

      {/* 2. Metric Cards */}
      {tradesLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <MetricCards
          metrics={metrics}
          userId={user?.id}
          savedOrder={profile?.metric_card_order as string[] | null}
        />
      )}

      {/* 3. Daily Narrative Card */}
      <NarrativeCard narrative={todayNarrative} onUpdate={invalidateAll} />

      {/* 4. Quick Actions */}
      <QuickActions />

      {/* 5. Today's Session */}
      <TodaySession trades={todayTrades} pairsInFocus={pairsInFocus} onTradeUpdated={invalidateAll} />

      {/* 6. Logbook */}
      <LogbookSection
        tradeCount={trades?.length || 0}
        narrativeCount={narrativeCount || 0}
        weeklyCount={weeklyCount || 0}
      />

      {/* Footer */}
      <p className="pb-4 text-center text-[10px] text-muted-foreground/50">DeQuality v1.0</p>
    </div>
  );
}
