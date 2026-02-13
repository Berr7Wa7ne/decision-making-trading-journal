import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RiskCalculator() {
  const [accountSize, setAccountSize] = useState("10000");
  const [riskPercent, setRiskPercent] = useState("1");
  const [stopLoss, setStopLoss] = useState("15");

  const account = parseFloat(accountSize || "0");
  const risk = parseFloat(riskPercent || "0");
  const sl = parseFloat(stopLoss || "0");

  const dollarRisk = (account * risk) / 100;
  const positionSize = sl > 0 ? dollarRisk / sl : 0;

  return (
    <div className="mx-auto max-w-md space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Risk Calculator</h1>
        <p className="text-sm text-muted-foreground">Calculate your position size</p>
      </div>

      <Card className="border-border">
        <CardHeader className="pb-3"><CardTitle className="text-base">Inputs</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Account Size ($)</Label>
            <Input type="number" value={accountSize} onChange={e => setAccountSize(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Risk %</Label>
            <Input type="number" value={riskPercent} onChange={e => setRiskPercent(e.target.value)} step="0.1" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Stop Loss (pips)</Label>
            <Input type="number" value={stopLoss} onChange={e => setStopLoss(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader className="pb-3"><CardTitle className="text-base">Results</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-lg bg-muted p-3">
            <span className="text-sm text-muted-foreground">Dollar Risk</span>
            <span className="text-lg font-bold tabular-nums">${dollarRisk.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-muted p-3">
            <span className="text-sm text-muted-foreground">Position Size</span>
            <span className="text-lg font-bold tabular-nums">{positionSize.toFixed(2)} lots</span>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">R Multiples</p>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 5].map((r) => (
                <div key={r} className="rounded-lg bg-muted p-2 text-center">
                  <p className="text-xs text-muted-foreground">{r}R</p>
                  <p className="text-sm font-bold tabular-nums text-profit">${(dollarRisk * r).toFixed(0)}</p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
