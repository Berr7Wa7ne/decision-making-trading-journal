import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export default function Journal() {
  const navigate = useNavigate();
  const { user } = useAuth();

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

  return (
    <div className="relative mx-auto max-w-4xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Journal</h1>
        <p className="text-sm text-muted-foreground">Your trade log</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : !trades || trades.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-16 text-center">
          <p className="text-muted-foreground">No trades recorded yet.</p>
          <p className="mt-1 text-sm text-muted-foreground">Start logging your trades to build your journal.</p>
          <Button className="mt-4 gap-2" onClick={() => navigate("/journal/new")}>
            <Plus className="h-4 w-4" />
            Add First Trade
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {trades.map((trade) => (
            <Card key={trade.id} className="border-border">
              <CardContent className="flex items-center justify-between p-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{trade.pair}</span>
                    <Badge variant={trade.direction === "buy" ? "default" : "destructive"} className="text-xs">
                      {trade.direction?.toUpperCase()}
                    </Badge>
                    {trade.valid_setup !== null && (
                      <Badge variant={trade.valid_setup ? "default" : "outline"} className="text-xs">
                        {trade.valid_setup ? "Valid" : "Invalid"}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{trade.session}</span>
                    <span>·</span>
                    <span>{trade.trade_date}</span>
                    {trade.emotion_before && (
                      <>
                        <span>·</span>
                        <span className="capitalize">{trade.emotion_before}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  {trade.result_r !== null && (
                    <span className={`text-lg font-bold tabular-nums ${trade.result_r >= 0 ? "text-profit" : "text-loss"}`}>
                      {trade.result_r > 0 ? "+" : ""}{trade.result_r}R
                    </span>
                  )}
                  {trade.pnl !== null && (
                    <p className={`text-xs tabular-nums ${trade.pnl >= 0 ? "text-profit" : "text-loss"}`}>
                      {trade.pnl >= 0 ? "+" : ""}${trade.pnl}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Button
        size="icon"
        className="fixed bottom-20 right-4 z-40 h-14 w-14 rounded-full shadow-lg md:bottom-6"
        onClick={() => navigate("/journal/new")}
      >
        <Plus className="h-6 w-6" />
      </Button>
    </div>
  );
}
