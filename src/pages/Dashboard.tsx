import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Target, Award, ShieldCheck, ClipboardList, Plus, ScrollText, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { useMemo } from "react";

function computeMetrics(trades: any[]) {
  if (!trades || trades.length === 0) {
    return {
      balance: 10000,
      weeklyPnl: 0,
      weeklyR: 0,
      winRate: 0,
      avgR: 0,
      ecr: 0,
      tradeCount: 0,
    };
  }

  const accountSize = trades[0]?.account_size || 10000;
  const totalPnl = trades.reduce((sum: number, t: any) => sum + (t.pnl || 0), 0);
  const balance = accountSize + totalPnl;

  // Weekly PnL
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay() + 1);
  weekStart.setHours(0, 0, 0, 0);
  const weekTrades = trades.filter((t: any) => new Date(t.trade_date) >= weekStart);
  const weeklyPnl = weekTrades.reduce((sum: number, t: any) => sum + (t.pnl || 0), 0);
  const weeklyR = weekTrades.reduce((sum: number, t: any) => sum + (t.result_r || 0), 0);

  // Win rate (rolling 20)
  const recent = trades.filter((t: any) => !t.is_missed).slice(0, 20);
  const wins = recent.filter((t: any) => t.result_r !== null && t.result_r > 0).length;
  const winRate = recent.length > 0 ? (wins / recent.length) * 100 : 0;

  // Average R
  const withR = trades.filter((t: any) => t.result_r !== null && !t.is_missed);
  const avgR = withR.length > 0 ? withR.reduce((s: number, t: any) => s + t.result_r, 0) / withR.length : 0;

  // ECR
  const realTrades = trades.filter((t: any) => !t.is_missed);
  const validCount = realTrades.filter((t: any) => t.valid_setup === true).length;
  const planCount = realTrades.filter((t: any) => t.followed_plan === true).length;
  const ecr = realTrades.length > 0 ? ((validCount + planCount) / (realTrades.length * 2)) * 100 : 0;

  return { balance, weeklyPnl, weeklyR, winRate, avgR, ecr, tradeCount: trades.length };
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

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
      const today = new Date().toISOString().split("T")[0];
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
      const today = new Date().toISOString().split("T")[0];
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

  const metrics = useMemo(() => computeMetrics(trades || []), [trades]);

  const today = new Date().toISOString().split("T")[0];
  const todayTrades = useMemo(
    () => (trades || []).filter((t: any) => t.trade_date === today && !t.is_missed),
    [trades, today]
  );

  const metricCards = [
    {
      label: "Balance",
      value: `$${metrics.balance.toLocaleString()}`,
      icon: TrendingUp,
      color: metrics.weeklyPnl >= 0 ? "text-profit" : "text-loss",
    },
    {
      label: "Weekly PnL",
      value: `${metrics.weeklyPnl >= 0 ? "+" : ""}$${metrics.weeklyPnl.toFixed(0)} / ${metrics.weeklyR >= 0 ? "+" : ""}${metrics.weeklyR.toFixed(1)}R`,
      icon: TrendingDown,
      color: metrics.weeklyPnl >= 0 ? "text-profit" : "text-loss",
    },
    {
      label: "Win Rate",
      value: `${metrics.winRate.toFixed(0)}%`,
      icon: Target,
      color: "text-foreground",
    },
    {
      label: "Avg R",
      value: `${metrics.avgR.toFixed(2)}R`,
      icon: Award,
      color: metrics.avgR >= 1 ? "text-profit" : metrics.avgR >= 0.5 ? "text-warning" : "text-loss",
    },
    {
      label: "ECR",
      value: `${metrics.ecr.toFixed(0)}%`,
      icon: ShieldCheck,
      color: metrics.ecr >= 75 ? "text-profit" : metrics.ecr >= 60 ? "text-warning" : "text-loss",
    },
  ];

  // Checklist status
  const checklistStatus = todayChecklist
    ? todayChecklist.status === "completed"
      ? "completed"
      : "in_progress"
    : "not_started";

  const checklistItems = todayChecklist?.items as any[] | null;
  const checkedCount = checklistItems ? checklistItems.filter((i: any) => i.checked).length : 0;
  const totalItems = checklistItems ? checklistItems.length : 7;

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Your trading overview at a glance</p>
      </div>

      {/* Metric Cards */}
      {tradesLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {metricCards.map((m, i) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
            >
              <Card className="border-border">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <m.icon className="h-4 w-4" />
                    <span className="text-xs font-medium">{m.label}</span>
                  </div>
                  <p className={`mt-2 text-2xl font-bold tabular-nums ${m.color}`}>{m.value}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Checklist Status Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <Card
          className={`cursor-pointer border-border transition-all hover:scale-[1.01] ${
            checklistStatus === "not_started"
              ? "border-loss glow-loss"
              : checklistStatus === "in_progress"
              ? "border-warning glow-warning"
              : "border-profit glow-profit"
          }`}
          onClick={() => navigate("/narrative")}
        >
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardList className="h-4 w-4" />
              Today's Pre-Trade Checklist
            </CardTitle>
          </CardHeader>
          <CardContent>
            {checklistStatus === "not_started" && (
              <div className="flex items-center justify-between">
                <Badge variant="destructive">Not started</Badge>
                <Button size="sm" variant="outline" className="gap-1.5">
                  Start Your Day
                </Button>
              </div>
            )}
            {checklistStatus === "in_progress" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Badge className="bg-warning text-warning-foreground">{checkedCount} of {totalItems} completed</Badge>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-warning transition-all"
                    style={{ width: `${(checkedCount / totalItems) * 100}%` }}
                  />
                </div>
              </div>
            )}
            {checklistStatus === "completed" && (
              <Badge className="bg-profit text-profit-foreground">✓ Completed</Badge>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Daily Narrative Preview */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        <Card
          className="cursor-pointer border-border transition-all hover:scale-[1.01]"
          onClick={() => navigate("/narrative")}
        >
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <ScrollText className="h-4 w-4" />
              Daily Narrative
            </CardTitle>
          </CardHeader>
          <CardContent>
            {todayNarrative ? (
              <div className="flex items-center gap-3">
                {todayNarrative.htf_bias && (
                  <Badge
                    className={
                      todayNarrative.htf_bias === "bullish"
                        ? "bg-profit text-profit-foreground"
                        : todayNarrative.htf_bias === "bearish"
                        ? "bg-loss text-loss-foreground"
                        : "bg-muted text-muted-foreground"
                    }
                  >
                    {todayNarrative.htf_bias.charAt(0).toUpperCase() + todayNarrative.htf_bias.slice(1)}
                  </Badge>
                )}
                <span className="text-sm text-muted-foreground line-clamp-1">
                  {todayNarrative.htf_narrative || todayNarrative.draw_on_liquidity || "Narrative built"}
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">No narrative built today</span>
                <Button size="sm" variant="outline" className="gap-1.5">
                  Build Narrative
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button
          size="lg"
          className="h-14 gap-2"
          onClick={() => navigate("/journal/new")}
        >
          <Plus className="h-5 w-5" />
          Log New Trade
        </Button>
        {!todayNarrative && (
          <Button
            size="lg"
            variant="outline"
            className="h-14 gap-2"
            onClick={() => navigate("/narrative")}
          >
            <ScrollText className="h-5 w-5" />
            Build Daily Narrative
          </Button>
        )}
      </div>

      {/* Today's Trade Feed */}
      <div>
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Today's Trades</h2>
        {todayTrades.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-10 text-center">
            <p className="text-sm text-muted-foreground">No trades logged yet today.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {todayTrades.map((trade: any, i: number) => (
              <motion.div
                key={trade.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="border-border">
                  <CardContent className="flex items-center justify-between p-3">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{trade.pair}</span>
                      <Badge
                        variant={trade.direction === "buy" ? "default" : "destructive"}
                        className="text-[10px] px-1.5 py-0"
                      >
                        {trade.direction?.toUpperCase()}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">{trade.session}</span>
                      {trade.valid_setup !== null && (
                        <Badge
                          variant={trade.valid_setup ? "default" : "outline"}
                          className="text-[10px] px-1.5 py-0"
                        >
                          {trade.valid_setup ? "Valid" : "Invalid"}
                        </Badge>
                      )}
                    </div>
                    {trade.result_r !== null && (
                      <span className={`text-lg font-bold tabular-nums ${trade.result_r >= 0 ? "text-profit" : "text-loss"}`}>
                        {trade.result_r > 0 ? "+" : ""}{trade.result_r}R
                      </span>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
