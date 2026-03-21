import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Plus, Loader2, EyeOff, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { TradeEditModal } from "@/components/journal/TradeEditModal";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

const PAGE_SIZE = 20;
const TRADE_DRAFT_KEY = "dq_new_trade_draft";
const MISSED_DRAFT_KEY = "dq_missed_trade_draft";

function DeleteTradeDialog({ open, onOpenChange, onConfirm, trade }: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onConfirm: () => void;
  trade: any;
}) {
  const [input, setInput] = useState("");
  const [deleting, setDeleting] = useState(false);

  const handleConfirm = async () => {
    if (input !== "DELETE") return;
    setDeleting(true);
    await onConfirm();
    setDeleting(false);
    setInput("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); setInput(""); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete this trade?</DialogTitle>
          <DialogDescription>
            This action cannot be undone. Deleting a trade will affect your analytics, win rate, PnL, and ECR calculations. Only delete if this entry is genuinely incorrect or a duplicate.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 pt-2">
          {trade && (
            <div className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
              {trade.pair?.toUpperCase()} · {trade.direction?.toUpperCase()} · {trade.trade_date}
              {trade.result_r !== null && ` · ${trade.result_r}R`}
            </div>
          )}
          <p className="text-sm text-muted-foreground">
            Type <span className="font-semibold text-foreground">DELETE</span> to confirm.
          </p>
          <Input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="DELETE"
            className={cn(input === "DELETE" ? "border-destructive" : "")}
          />
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => { onOpenChange(false); setInput(""); }}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              disabled={input !== "DELETE" || deleting}
              onClick={handleConfirm}
            >
              {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Journal() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showMissedOnly, setShowMissedOnly] = useState(false);
  const [editingTrade, setEditingTrade] = useState<any>(null);
  const [deletingTrade, setDeletingTrade] = useState<any>(null);
  const [allLimit, setAllLimit] = useState(PAGE_SIZE);
  const [missedLimit, setMissedLimit] = useState(PAGE_SIZE);

  // If there's an in-progress New Trade draft, send the user back to the New Trade form
  useEffect(() => {
    try {
      const raw = localStorage.getItem(TRADE_DRAFT_KEY);
      if (raw) {
        navigate("/journal/new", { replace: true });
        return;
      }
    } catch {
      // ignore localStorage access issues
    }
  }, [navigate]);

  // If there's an in-progress Missed Trade draft, send the user back to the Missed Trade form
  useEffect(() => {
    try {
      const raw = localStorage.getItem(MISSED_DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw);
        const hasMeaningfulContent = draft.pair || draft.session || draft.strategy;
        if (hasMeaningfulContent) {
          navigate("/journal/missed", { replace: true });
          return;
        }
      }
    } catch {
      // ignore localStorage access issues
    }
  }, [navigate]);

  const { data: allCount } = useQuery({
    queryKey: ["trades-count-all", user?.id],
    queryFn: async () => {
      const { count, error } = await supabase.from("trades").select("*", { count: "exact", head: true });
      if (error) throw error;
      return count || 0;
    },
    enabled: !!user,
  });

  const { data: missedCount } = useQuery({
    queryKey: ["trades-count-missed", user?.id],
    queryFn: async () => {
      const { count, error } = await supabase.from("trades").select("*", { count: "exact", head: true }).eq("is_missed", true);
      if (error) throw error;
      return count || 0;
    },
    enabled: !!user,
  });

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

  const handleDeleteTrade = async () => {
    if (!deletingTrade) return;
    const { error } = await supabase
      .from("trades")
      .delete()
      .eq("id", deletingTrade.id);
    if (error) {
      toast.error("Failed to delete trade. Please try again.");
      return;
    }
    toast.success("Trade deleted.");
    queryClient.invalidateQueries({ queryKey: ["trades", user?.id] });
    queryClient.invalidateQueries({ queryKey: ["trades-count-all", user?.id] });
    queryClient.invalidateQueries({ queryKey: ["trades-count-missed", user?.id] });
  };

  const allTrades = trades || [];
  const missedTrades = allTrades.filter((t: any) => t.is_missed);
  const displayedAll = allTrades.slice(0, allLimit);
  const displayedMissed = missedTrades.slice(0, missedLimit);

  const currentTrades = showMissedOnly ? displayedMissed : displayedAll;
  const currentTotal = showMissedOnly ? (missedCount || missedTrades.length) : (allCount || allTrades.length);
  const currentShowing = showMissedOnly ? displayedMissed.length : displayedAll.length;
  const hasMore = currentShowing < (showMissedOnly ? missedTrades.length : allTrades.length);

  const narrativeStrengthDot = (strength: string | null) => {
    if (!strength) return null;
    const color = strength === "strong" ? "bg-profit" : strength === "moderate" ? "bg-warning" : "bg-loss";
    return <span className={cn("inline-block h-2 w-2 rounded-full", color)} title={`Narrative: ${strength}`} />;
  };

  const handleCardClick = (trade: any, e: React.MouseEvent) => {
    // Don't open edit modal if delete button was clicked
    const target = e.target as HTMLElement;
    if (target.closest("[data-delete-btn]")) return;

    if (trade.is_missed) {
      navigate("/journal/missed/edit", { state: { trade } });
    } else {
      setEditingTrade(trade);
    }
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
      ) : currentTrades.length === 0 && currentTotal === 0 ? (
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
        <div className="space-y-3">
          {currentTotal > 0 && (
            <p className="text-xs text-muted-foreground">
              Showing {currentShowing} of {currentTotal} {showMissedOnly ? "missed trades" : "trades"}
            </p>
          )}

          <div className="space-y-2">
            {currentTrades.map((trade: any, i: number) => (
              <motion.div
                key={trade.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.03, 0.3), duration: 0.2 }}
              >
                <Card
                  className={cn(
                    "border-border transition-all hover:scale-[1.005] cursor-pointer",
                    trade.is_missed && "opacity-60"
                  )}
                  onClick={(e) => handleCardClick(trade, e)}
                >
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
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
                    <div className="flex items-center gap-3 ml-3">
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
                      {/* Delete button */}
                      <button
                        data-delete-btn
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletingTrade(trade);
                        }}
                        className="shrink-0 rounded-md p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        title="Delete trade"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {hasMore ? (
            <div className="flex justify-center pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => showMissedOnly ? setMissedLimit(l => l + PAGE_SIZE) : setAllLimit(l => l + PAGE_SIZE)}
              >
                Load More
              </Button>
            </div>
          ) : currentTotal > PAGE_SIZE ? (
            <p className="text-center text-xs text-muted-foreground pt-2">You've reached the beginning</p>
          ) : null}
        </div>
      )}

      <Button
        size="icon"
        className="fixed bottom-20 right-4 z-40 h-14 w-14 rounded-full shadow-lg glow-primary md:bottom-6"
        onClick={() => navigate(showMissedOnly ? "/journal/missed" : "/journal/new")}
      >
        <Plus className="h-6 w-6" />
      </Button>

      {/* Trade Edit Modal */}
      <TradeEditModal
        trade={editingTrade}
        open={!!editingTrade}
        onOpenChange={(open) => !open && setEditingTrade(null)}
        onSaved={() => {
          queryClient.invalidateQueries({ queryKey: ["trades", user?.id] });
          setEditingTrade(null);
        }}
      />

      {/* Delete Trade Dialog */}
      <DeleteTradeDialog
        open={!!deletingTrade}
        onOpenChange={(v) => !v && setDeletingTrade(null)}
        onConfirm={handleDeleteTrade}
        trade={deletingTrade}
      />
    </div>
  );
}