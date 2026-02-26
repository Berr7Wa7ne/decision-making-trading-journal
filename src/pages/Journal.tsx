import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Loader2, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { TradeEditModal } from "@/components/journal/TradeEditModal";

export default function Journal() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showMissedOnly, setShowMissedOnly] = useState(false);
  const [editingTrade, setEditingTrade] = useState<any>(null);

  const { data: trades, isLoading } = useQuery({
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

  const filteredTrades = showMissedOnly
    ? (trades || []).filter((t: any) => t.is_missed)
    : trades || [];

  const narrativeStrengthDot = (strength: string | null) => {
    if (!strength) return null;
    const color = strength === "strong" ? "bg-profit" : strength === "moderate" ? "bg-warning" : "bg-loss";
    return <span className={cn("inline-block h-2 w-2 rounded-full", color)} title={`Narrative: ${strength}`} />;
  };

  return (
    <div className="relative mx-auto max-w-4xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Journal</h1>
        <p className="text-sm text-muted-foreground">Your trade log</p>
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setShowMissedOnly(false)}
          className={cn(
            "rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
            !showMissedOnly ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"
          )}
        >
          All Trades
        </button>
        <button
          onClick={() => setShowMissedOnly(true)}
          className={cn(
            "rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
            showMissedOnly ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"
          )}
        >
          Missed Only
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : filteredTrades.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-16 text-center">
          {showMissedOnly ? (
            <>
              <p className="max-w-xs text-sm text-muted-foreground">
                Setups you saw but didn't take live here. Tracking them reveals hesitation patterns over time.
              </p>
              <Button className="mt-4 gap-2" onClick={() => navigate("/journal/missed")}>
                <Plus className="h-4 w-4" />
                Log a Missed Trade
              </Button>
            </>
          ) : (
            <>
              <p className="text-muted-foreground">No trades recorded yet.</p>
              <p className="mt-1 text-sm text-muted-foreground">Start logging your trades to build your journal.</p>
              <Button className="mt-4 gap-2" onClick={() => navigate("/journal/new")}>
                <Plus className="h-4 w-4" />
                Add First Trade
              </Button>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredTrades.map((trade: any, i: number) => (
            <motion.div
              key={trade.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.3), duration: 0.2 }}
            >
              <Card
                className={cn("border-border transition-all hover:scale-[1.005] cursor-pointer", trade.is_missed && "opacity-60")}
                onClick={() => !trade.is_missed && setEditingTrade(trade)}
              >
                <CardContent className="flex items-center justify-between p-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{trade.pair}</span>
                      {trade.is_missed ? (
                        <Badge variant="outline" className="gap-1 text-xs text-muted-foreground">
                          <EyeOff className="h-3 w-3" />
                          Missed
                        </Badge>
                      ) : (
                        <Badge className={cn("text-xs", trade.direction === "buy" ? "bg-profit text-profit-foreground" : "bg-loss text-loss-foreground")}>
                          {trade.direction?.toUpperCase()}
                        </Badge>
                      )}
                      {trade.valid_setup !== null && !trade.is_missed && (
                        <Badge variant={trade.valid_setup ? "default" : "outline"} className="text-xs">
                          {trade.valid_setup ? "Valid" : "Invalid"}
                        </Badge>
                      )}
                      {narrativeStrengthDot(trade.narrative_strength)}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{trade.session}</span>
                      <span>·</span>
                      <span>{trade.strategy}</span>
                      <span>·</span>
                      <span>{trade.trade_date}</span>
                      {trade.is_missed && trade.missed_reason && (
                        <>
                          <span>·</span>
                          <span className="capitalize">{trade.missed_reason}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    {!trade.is_missed && trade.result_r !== null && (
                      <span className={cn("text-lg font-bold tabular-nums", trade.result_r >= 0 ? "text-profit" : "text-loss")}>
                        {trade.result_r > 0 ? "+" : ""}{trade.result_r}R
                      </span>
                    )}
                    {!trade.is_missed && trade.pnl !== null && (
                      <p className={cn("text-xs tabular-nums", trade.pnl >= 0 ? "text-profit" : "text-loss")}>
                        {trade.pnl >= 0 ? "+" : ""}${trade.pnl}
                      </p>
                    )}
                    {trade.is_missed && trade.missed_outcome && (
                      <span className="text-xs text-muted-foreground capitalize">{trade.missed_outcome}</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Button
        size="icon"
        className="fixed bottom-20 right-4 z-40 h-14 w-14 rounded-full shadow-lg glow-primary md:bottom-6"
        onClick={() => navigate("/journal/new")}
      >
        <Plus className="h-6 w-6" />
      </Button>

      {/* Trade Edit Modal */}
      <TradeEditModal
        trade={editingTrade}
        open={!!editingTrade}
        onOpenChange={(open) => !open && setEditingTrade(null)}
        onSaved={() => {
          queryClient.invalidateQueries({ queryKey: ["trades"] });
          setEditingTrade(null);
        }}
      />
    </div>
  );
}
