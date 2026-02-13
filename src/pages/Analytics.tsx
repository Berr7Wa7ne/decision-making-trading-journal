import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Target, Award, TrendingUp, ShieldCheck, BarChart3 } from "lucide-react";

const metrics = [
  { label: "Win Rate", value: "0%", icon: Target },
  { label: "Average R", value: "0R", icon: Award },
  { label: "Total R", value: "0R", icon: TrendingUp },
  { label: "ECR", value: "0%", icon: ShieldCheck },
  { label: "Profit Factor", value: "—", icon: BarChart3 },
];

export default function Analytics() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground">Track your trading performance</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {metrics.map((m) => (
          <Card key={m.label} className="border-border">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <m.icon className="h-4 w-4" />
                <span className="text-xs font-medium">{m.label}</span>
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums">{m.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-border">
          <CardHeader><CardTitle className="text-base">Equity Curve</CardTitle></CardHeader>
          <CardContent>
            <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
              No trade data yet. Charts will appear after logging trades.
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader><CardTitle className="text-base">R Distribution</CardTitle></CardHeader>
          <CardContent>
            <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
              No trade data yet.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
