import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, Target, Award, ShieldCheck, GripVertical, Check, LayoutGrid } from "lucide-react";
import { motion, Reorder } from "framer-motion";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

interface MetricData {
  balance: number;
  weeklyPnl: number;
  weeklyR: number;
  winRate: number;
  avgR: number;
  ecr: number;
}

interface MetricCardsProps {
  metrics: MetricData;
  userId?: string;
  savedOrder?: string[] | null;
}

const METRIC_DEFS: Record<string, { label: string; icon: any }> = {
  balance: { label: "Balance", icon: TrendingUp },
  weeklyPnl: { label: "Weekly PnL", icon: TrendingDown },
  winRate: { label: "Win Rate", icon: Target },
  avgR: { label: "Avg R", icon: Award },
  ecr: { label: "ECR", icon: ShieldCheck },
};

const DEFAULT_ORDER = ["balance", "weeklyPnl", "winRate", "avgR", "ecr"];

function getMetricValue(key: string, m: MetricData) {
  switch (key) {
    case "balance":
      return `$${m.balance.toLocaleString()}`;
    case "weeklyPnl":
      return `${m.weeklyR >= 0 ? "+" : ""}${m.weeklyR.toFixed(1)}R`;
    case "winRate":
      return `${m.winRate.toFixed(0)}%`;
    case "avgR":
      return `${m.avgR >= 0 ? "+" : ""}${m.avgR.toFixed(2)}R`;
    case "ecr":
      return `${m.ecr.toFixed(0)}%`;
    default:
      return "";
  }
}

function getMetricSubtext(key: string, m: MetricData) {
  switch (key) {
    case "balance":
      return `${m.weeklyPnl >= 0 ? "+" : ""}$${m.weeklyPnl.toFixed(0)} this week`;
    case "weeklyPnl":
      return `${m.weeklyPnl >= 0 ? "+" : ""}$${m.weeklyPnl.toFixed(0)}`;
    case "winRate":
      return "Last 20 trades";
    case "avgR":
      return "All trades";
    case "ecr":
      return "Execution score";
    default:
      return null;
  }
}

function getMetricColor(key: string, m: MetricData) {
  switch (key) {
    case "balance":
      return m.weeklyPnl >= 0 ? "text-profit" : "text-loss";
    case "weeklyPnl":
      return m.weeklyPnl >= 0 ? "text-profit" : m.weeklyPnl < 0 ? "text-loss" : "text-muted-foreground";
    case "winRate":
      return m.winRate >= 50 ? "text-profit" : m.winRate > 0 ? "text-loss" : "text-muted-foreground";
    case "avgR":
      return m.avgR >= 0.5 ? "text-profit" : m.avgR >= 0 ? "text-muted-foreground" : "text-loss";
    case "ecr":
      return m.ecr >= 75 ? "text-profit" : m.ecr >= 60 ? "text-warning" : "text-loss";
    default:
      return "text-foreground";
  }
}

export function MetricCards({ metrics, userId, savedOrder }: MetricCardsProps) {
  const [order, setOrder] = useState<string[]>(savedOrder || DEFAULT_ORDER);
  const [customising, setCustomising] = useState(false);

  useEffect(() => {
    if (savedOrder && savedOrder.length === DEFAULT_ORDER.length) {
      setOrder(savedOrder);
    }
  }, [savedOrder]);

  const saveOrder = async (newOrder: string[]) => {
    setOrder(newOrder);
    if (userId) {
      await supabase.from("profiles").update({ metric_card_order: newOrder }).eq("user_id", userId);
    }
  };

  const handleDone = () => {
    setCustomising(false);
    saveOrder(order);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-end">
        {customising ? (
          <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs text-primary" onClick={handleDone}>
            <Check className="h-3 w-3" />
            Done
          </Button>
        ) : (
          <Button
            size="sm"
            variant="ghost"
            className="h-7 gap-1 text-xs text-muted-foreground"
            onClick={() => setCustomising(true)}
          >
            <LayoutGrid className="h-3 w-3" />
          </Button>
        )}
      </div>

      {customising ? (
        <Reorder.Group axis="y" values={order} onReorder={setOrder} className="space-y-2">
          {order.map((key) => {
            const def = METRIC_DEFS[key];
            const Icon = def.icon;
            return (
              <Reorder.Item key={key} value={key}>
                <Card className="cursor-grab border-border active:cursor-grabbing">
                  <CardContent className="flex items-center gap-3 p-3">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{def.label}</span>
                    <span className={cn("ml-auto text-lg font-bold tabular-nums", getMetricColor(key, metrics))}>
                      {getMetricValue(key, metrics)}
                    </span>
                  </CardContent>
                </Card>
              </Reorder.Item>
            );
          })}
        </Reorder.Group>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {order.map((key, i) => {
            const def = METRIC_DEFS[key];
            const Icon = def.icon;
            const subtext = getMetricSubtext(key, metrics);
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
              >
                <Card className="border-border">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Icon className="h-4 w-4" />
                      <span className="text-xs font-medium">{def.label}</span>
                    </div>
                    <p className={cn("mt-2 text-2xl font-bold tabular-nums whitespace-nowrap", getMetricColor(key, metrics))}>
                      {getMetricValue(key, metrics)}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground tabular-nums whitespace-nowrap min-h-[1rem]">
                      {subtext || "\u00A0"}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
