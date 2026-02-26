import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Target, Award, TrendingUp, ShieldCheck, BarChart3, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell,
} from "recharts";

function numColor(value: number): string {
  if (value > 0) return "text-profit";
  if (value < 0) return "text-loss";
  return "text-muted-foreground";
}

function pctColor(value: number): string {
  if (value >= 50) return "text-profit";
  if (value > 0) return "text-loss";
  return "text-muted-foreground";
}

export default function Analytics() {
  const { user } = useAuth();

  const { data: trades, isLoading } = useQuery({
    queryKey: ["trades", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("trades")
        .select("*")
        .order("trade_date", { ascending: true })
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const realTrades = useMemo(() => (trades || []).filter((t: any) => !t.is_missed), [trades]);

  const metrics = useMemo(() => {
    if (realTrades.length === 0) return { winRate: 0, avgR: 0, totalR: 0, ecr: 0, profitFactor: "—", profitFactorNum: 0 };
    const withR = realTrades.filter((t: any) => t.result_r !== null);
    const wins = withR.filter((t: any) => t.result_r > 0);
    const losses = withR.filter((t: any) => t.result_r < 0);
    const winRate = withR.length > 0 ? (wins.length / withR.length) * 100 : 0;
    const avgR = withR.length > 0 ? withR.reduce((s: number, t: any) => s + t.result_r, 0) / withR.length : 0;
    const totalR = withR.reduce((s: number, t: any) => s + t.result_r, 0);
    const validCount = realTrades.filter((t: any) => t.valid_setup === true).length;
    const planCount = realTrades.filter((t: any) => t.followed_plan === true).length;
    const ecr = ((validCount + planCount) / (realTrades.length * 2)) * 100;
    const grossWins = wins.reduce((s: number, t: any) => s + t.result_r, 0);
    const grossLosses = Math.abs(losses.reduce((s: number, t: any) => s + t.result_r, 0));
    const profitFactorNum = grossLosses > 0 ? grossWins / grossLosses : grossWins > 0 ? Infinity : 0;
    const profitFactor = grossLosses > 0 ? (grossWins / grossLosses).toFixed(2) : grossWins > 0 ? "∞" : "—";
    return { winRate, avgR, totalR, ecr, profitFactor, profitFactorNum };
  }, [realTrades]);

  const equityData = useMemo(() => {
    let cumR = 0;
    return realTrades.filter((t: any) => t.result_r !== null).map((t: any) => {
      cumR += t.result_r;
      return { date: t.trade_date, cumR: parseFloat(cumR.toFixed(2)) };
    });
  }, [realTrades]);

  const rDistribution = useMemo(() => {
    const buckets: Record<string, number> = { "≤-2R": 0, "-1R": 0, "BE": 0, "1R": 0, "2R": 0, "3R+": 0 };
    realTrades.filter((t: any) => t.result_r !== null).forEach((t: any) => {
      const r = t.result_r;
      if (r <= -2) buckets["≤-2R"]++;
      else if (r < -0.1) buckets["-1R"]++;
      else if (r <= 0.1) buckets["BE"]++;
      else if (r <= 1.5) buckets["1R"]++;
      else if (r <= 2.5) buckets["2R"]++;
      else buckets["3R+"]++;
    });
    return Object.entries(buckets).map(([label, count]) => ({ label, count }));
  }, [realTrades]);

  const sessionPerf = useMemo(() => {
    const sessionsMap: Record<string, { trades: number; wins: number; totalR: number; valid: number; plan: number }> = {};
    realTrades.forEach((t: any) => {
      const s = t.session || "Other";
      if (!sessionsMap[s]) sessionsMap[s] = { trades: 0, wins: 0, totalR: 0, valid: 0, plan: 0 };
      sessionsMap[s].trades++;
      if (t.result_r !== null && t.result_r > 0) sessionsMap[s].wins++;
      sessionsMap[s].totalR += t.result_r || 0;
      if (t.valid_setup) sessionsMap[s].valid++;
      if (t.followed_plan) sessionsMap[s].plan++;
    });
    return Object.entries(sessionsMap).map(([session, d]) => ({
      session,
      winRate: d.trades > 0 ? (d.wins / d.trades) * 100 : 0,
      avgR: d.trades > 0 ? d.totalR / d.trades : 0,
      ecr: d.trades > 0 ? ((d.valid + d.plan) / (d.trades * 2)) * 100 : 0,
      trades: d.trades,
    }));
  }, [realTrades]);

  const setupPerf = useMemo(() => {
    const setupMap: Record<string, { trades: number; wins: number; totalR: number }> = {};
    realTrades.forEach((t: any) => {
      const s = t.strategy || "Unknown";
      if (!setupMap[s]) setupMap[s] = { trades: 0, wins: 0, totalR: 0 };
      setupMap[s].trades++;
      if (t.result_r !== null && t.result_r > 0) setupMap[s].wins++;
      setupMap[s].totalR += t.result_r || 0;
    });
    return Object.entries(setupMap).map(([setup, d]) => ({
      setup,
      trades: d.trades,
      winRate: d.trades > 0 ? (d.wins / d.trades) * 100 : 0,
      avgR: d.trades > 0 ? d.totalR / d.trades : 0,
      totalR: d.totalR,
    }));
  }, [realTrades]);

  const metricCards = [
    { label: "Win Rate", value: `${metrics.winRate.toFixed(0)}%`, icon: Target, color: pctColor(metrics.winRate) },
    { label: "Avg R", value: `${metrics.avgR >= 0 ? "+" : ""}${metrics.avgR.toFixed(2)}R`, icon: Award, color: numColor(metrics.avgR) },
    { label: "Total R", value: `${metrics.totalR >= 0 ? "+" : ""}${metrics.totalR.toFixed(1)}R`, icon: TrendingUp, color: numColor(metrics.totalR) },
    { label: "ECR", value: `${metrics.ecr.toFixed(0)}%`, icon: ShieldCheck, color: metrics.ecr >= 75 ? "text-profit" : metrics.ecr >= 60 ? "text-warning" : "text-loss" },
    { label: "Profit Factor", value: metrics.profitFactor, icon: BarChart3, color: metrics.profitFactorNum >= 1 ? "text-profit" : metrics.profitFactorNum > 0 ? "text-loss" : "text-muted-foreground" },
  ];

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground">Track your trading performance</p>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {metricCards.map((m, i) => (
          <motion.div key={m.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="border-border">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <m.icon className="h-4 w-4" />
                  <span className="text-xs font-medium">{m.label}</span>
                </div>
                <p className={cn("mt-2 text-2xl font-bold tabular-nums", m.color)}>{m.value}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-border">
          <CardHeader><CardTitle className="text-base">Equity Curve</CardTitle></CardHeader>
          <CardContent>
            {equityData.length === 0 ? (
              <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">No trade data yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={equityData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 33% 22%)" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(215 16% 55%)" }} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(215 16% 55%)" }} />
                  <Tooltip contentStyle={{ backgroundColor: "hsl(217 33% 17%)", border: "1px solid hsl(217 33% 22%)", borderRadius: "8px", fontSize: 12 }} />
                  <ReferenceLine y={0} stroke="hsl(215 16% 55%)" strokeDasharray="3 3" />
                  <Line type="monotone" dataKey="cumR" stroke="hsl(239 84% 67%)" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader><CardTitle className="text-base">R Distribution</CardTitle></CardHeader>
          <CardContent>
            {realTrades.length === 0 ? (
              <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">No trade data yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={rDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 33% 22%)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: "hsl(215 16% 55%)" }} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(215 16% 55%)" }} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: "hsl(217 33% 17%)", border: "1px solid hsl(217 33% 22%)", borderRadius: "8px", fontSize: 12 }} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {rDistribution.map((entry, index) => (
                      <Cell key={index} fill={entry.label.includes("-") || entry.label.includes("≤") ? "hsl(0 63% 45%)" : entry.label === "BE" ? "hsl(215 16% 55%)" : "hsl(160 84% 39%)"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Session Performance */}
      {sessionPerf.length > 0 && (
        <Card className="border-border">
          <CardHeader><CardTitle className="text-base">Session Performance</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="pb-2 text-left font-medium">Session</th>
                    <th className="pb-2 text-right font-medium">Trades</th>
                    <th className="pb-2 text-right font-medium">Win Rate</th>
                    <th className="pb-2 text-right font-medium">Avg R</th>
                    <th className="pb-2 text-right font-medium">ECR</th>
                  </tr>
                </thead>
                <tbody>
                  {sessionPerf.map((s) => (
                    <tr key={s.session} className="border-b border-border/50">
                      <td className="py-2 font-medium">{s.session}</td>
                      <td className="py-2 text-right tabular-nums">{s.trades}</td>
                      <td className={cn("py-2 text-right tabular-nums", pctColor(s.winRate))}>{s.winRate.toFixed(0)}%</td>
                      <td className={cn("py-2 text-right tabular-nums", numColor(s.avgR))}>{s.avgR.toFixed(2)}R</td>
                      <td className={cn("py-2 text-right tabular-nums", s.ecr >= 75 ? "text-profit" : s.ecr >= 60 ? "text-warning" : "text-loss")}>{s.ecr.toFixed(0)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Setup Performance */}
      {setupPerf.length > 0 && (
        <Card className="border-border">
          <CardHeader><CardTitle className="text-base">Setup Performance</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="pb-2 text-left font-medium">Setup</th>
                    <th className="pb-2 text-right font-medium">Trades</th>
                    <th className="pb-2 text-right font-medium">Win Rate</th>
                    <th className="pb-2 text-right font-medium">Avg R</th>
                    <th className="pb-2 text-right font-medium">Total R</th>
                  </tr>
                </thead>
                <tbody>
                  {setupPerf.map((s) => (
                    <tr key={s.setup} className="border-b border-border/50">
                      <td className="py-2 font-medium">{s.setup}</td>
                      <td className="py-2 text-right tabular-nums">{s.trades}</td>
                      <td className={cn("py-2 text-right tabular-nums", pctColor(s.winRate))}>{s.winRate.toFixed(0)}%</td>
                      <td className={cn("py-2 text-right tabular-nums", numColor(s.avgR))}>{s.avgR.toFixed(2)}R</td>
                      <td className={cn("py-2 text-right tabular-nums", numColor(s.totalR))}>{s.totalR.toFixed(1)}R</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
