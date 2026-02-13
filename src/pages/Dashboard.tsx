import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Target, Award, ShieldCheck, ClipboardList, Plus, Calculator } from "lucide-react";
import { useNavigate } from "react-router-dom";

const metrics = [
  { label: "Account Balance", value: "$10,000", icon: TrendingUp, change: null },
  { label: "Weekly PnL", value: "+$0", icon: TrendingDown, change: null },
  { label: "Win Rate", value: "0%", icon: Target, change: null },
  { label: "Average R", value: "0R", icon: Award, change: null },
  { label: "ECR", value: "0%", icon: ShieldCheck, change: null },
];

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Your trading overview at a glance</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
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

      {/* Checklist Status */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <ClipboardList className="h-4 w-4" />
            Today's Pre-Trade Checklist
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Badge variant="secondary" className="text-warning">Not started</Badge>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Button
          size="lg"
          className="h-14 gap-2 bg-primary text-primary-foreground"
          onClick={() => navigate("/narrative")}
        >
          <ClipboardList className="h-5 w-5" />
          Pre-Trade Checklist
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="h-14 gap-2"
          onClick={() => navigate("/journal/new")}
        >
          <Plus className="h-5 w-5" />
          Add New Trade
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="h-14 gap-2"
          onClick={() => navigate("/calculator")}
        >
          <Calculator className="h-5 w-5" />
          Risk Calculator
        </Button>
      </div>
    </div>
  );
}
