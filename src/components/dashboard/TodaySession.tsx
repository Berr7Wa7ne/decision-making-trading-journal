import { useState, useRef, useCallback, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface TodaySessionProps {
  trades: any[];
  pairsInFocus: string[];
  onTradeUpdated: () => void;
}

function InlineField({
  value,
  tradeId,
  field,
  onSaved,
}: {
  value: string | number | null;
  tradeId: string;
  field: string;
  onSaved: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(String(value ?? ""));
  const [saved, setSaved] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { setText(String(value ?? "")); }, [value]);

  const save = useCallback(async (val: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      const isNumeric = field === "result_r" || field === "pnl";
      const updateVal = isNumeric ? (val ? parseFloat(val) : null) : (val || null);
      await supabase.from("trades").update({ [field]: updateVal }).eq("id", tradeId);
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
      onSaved();
    }, 800);
  }, [field, tradeId, onSaved]);

  if (!editing) {
    return (
      <span
        onClick={() => setEditing(true)}
        className="cursor-pointer border-b border-transparent transition-all hover:border-muted-foreground/30"
      >
        {value ?? "—"}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1">
      <Input
        value={text}
        autoFocus
        onChange={(e) => { setText(e.target.value); save(e.target.value); }}
        onBlur={() => setEditing(false)}
        className="h-6 w-16 text-xs"
      />
      <AnimatePresence>
        {saved && (
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="text-[10px] text-profit flex items-center gap-0.5">
            <Check className="h-2.5 w-2.5" />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

export function TodaySession({ trades, pairsInFocus, onTradeUpdated }: TodaySessionProps) {
  const navigate = useNavigate();
  const displayTrades = trades.slice(0, 5);
  const hasMore = trades.length > 5;
  const focusSet = new Set(pairsInFocus.map((p) => p.toLowerCase()));

  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Today's Session</h2>
      {trades.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-10 text-center">
          <p className="text-sm text-muted-foreground">Log your first trade today</p>
        </div>
      ) : (
        <div className="space-y-2">
          {displayTrades.map((trade: any, i: number) => {
            const aligned = focusSet.has(trade.pair?.toLowerCase());
            return (
              <motion.div
                key={trade.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="border-border">
                  <CardContent className="flex items-center justify-between p-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm">{trade.pair}</span>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">{trade.session}</Badge>
                      <Badge
                        className={cn(
                          "text-[10px] px-1.5 py-0",
                          trade.direction === "buy" ? "bg-profit text-profit-foreground" : "bg-loss text-loss-foreground"
                        )}
                      >
                        {trade.direction?.toUpperCase()}
                      </Badge>
                      {trade.valid_setup !== null && (
                        <Badge variant={trade.valid_setup ? "default" : "outline"} className="text-[10px] px-1.5 py-0">
                          {trade.valid_setup ? "Valid" : "Invalid"}
                        </Badge>
                      )}
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px] px-1.5 py-0",
                          aligned ? "border-profit text-profit" : "border-warning text-warning"
                        )}
                      >
                        {aligned ? "Aligned ✓" : "Outside narrative"}
                      </Badge>
                    </div>
                    <div className="text-right">
                      {trade.result_r !== null ? (
                        <span className={cn("text-lg font-bold tabular-nums", trade.result_r >= 0 ? "text-profit" : "text-loss")}>
                          <InlineField value={`${trade.result_r > 0 ? "+" : ""}${trade.result_r}`} tradeId={trade.id} field="result_r" onSaved={onTradeUpdated} />
                          <span className="text-sm">R</span>
                        </span>
                      ) : (
                        <span className="text-muted-foreground text-sm">—</span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
          {hasMore && (
            <button
              onClick={() => navigate("/journal")}
              className="w-full text-center text-xs text-primary hover:underline py-2"
            >
              View all today's trades →
            </button>
          )}
        </div>
      )}
    </div>
  );
}
