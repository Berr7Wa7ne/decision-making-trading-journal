import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const pairs = ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD", "USD/CAD", "NZD/USD", "EUR/GBP", "GBP/JPY", "XAU/USD", "NAS100", "US30", "SPX500"];
const sessions = ["London", "New York", "Asian", "London Close"];
const strategies = ["CRT", "Breakout", "Reversal", "Pullback", "Custom"];
const entryTypes = ["CRT + OB", "CRT + FVG", "CRT only", "Other"];
const narrativeStrengths = ["Strong", "Moderate", "Weak"];
const emotionsBefore = ["Calm", "Fearful", "Greedy", "Revenge", "Overconfident"];
const emotionsDuring = ["Calm", "Anxious", "Impatient"];

export default function NewTrade() {
  const navigate = useNavigate();
  const [accountSize, setAccountSize] = useState("10000");
  const [riskPercent, setRiskPercent] = useState("1");
  const [stopLoss, setStopLoss] = useState("");
  
  const dollarRisk = (parseFloat(accountSize || "0") * parseFloat(riskPercent || "0")) / 100;
  const positionSize = stopLoss ? (dollarRisk / parseFloat(stopLoss)).toFixed(2) : "—";

  const handleSave = () => {
    toast.success("Trade saved successfully!");
    navigate("/journal");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-4 md:p-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/journal")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">New Trade</h1>
          <p className="text-sm text-muted-foreground">Log your trade in under 30 seconds</p>
        </div>
      </div>

      {/* Section 1: Market Data */}
      <Card className="border-border">
        <CardHeader className="pb-3"><CardTitle className="text-base">Market Data</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Pair</Label>
            <Select><SelectTrigger><SelectValue placeholder="Select pair" /></SelectTrigger>
              <SelectContent>{pairs.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Session</Label>
            <Select><SelectTrigger><SelectValue placeholder="Session" /></SelectTrigger>
              <SelectContent>{sessions.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Date</Label>
            <Input type="date" defaultValue={new Date().toISOString().split("T")[0]} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Time</Label>
            <Input type="time" />
          </div>
        </CardContent>
      </Card>

      {/* Section 2: Setup */}
      <Card className="border-border">
        <CardHeader className="pb-3"><CardTitle className="text-base">Setup</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Direction</Label>
            <Select><SelectTrigger><SelectValue placeholder="Direction" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="buy">Buy</SelectItem>
                <SelectItem value="sell">Sell</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Strategy</Label>
            <Select><SelectTrigger><SelectValue placeholder="Strategy" /></SelectTrigger>
              <SelectContent>{strategies.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Entry Type</Label>
            <Select><SelectTrigger><SelectValue placeholder="Entry type" /></SelectTrigger>
              <SelectContent>{entryTypes.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Narrative Strength</Label>
            <Select><SelectTrigger><SelectValue placeholder="Strength" /></SelectTrigger>
              <SelectContent>{narrativeStrengths.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="col-span-2 space-y-1.5">
            <Label className="text-xs">HTF Bias Respected?</Label>
            <Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Section 3: Risk */}
      <Card className="border-border">
        <CardHeader className="pb-3"><CardTitle className="text-base">Risk</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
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
            <Input type="number" value={stopLoss} onChange={e => setStopLoss(e.target.value)} placeholder="e.g. 15" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Position Size</Label>
            <div className="flex h-10 items-center rounded-md border border-input bg-muted px-3 text-sm font-medium tabular-nums">{positionSize}</div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Result (R)</Label>
            <Input type="number" placeholder="e.g. 2.5 or -1" step="0.1" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">PnL ($)</Label>
            <Input type="number" placeholder="e.g. 250" />
          </div>
        </CardContent>
      </Card>

      {/* Section 4: Execution Quality */}
      <Card className="border-border">
        <CardHeader className="pb-3"><CardTitle className="text-base">Execution Quality</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Valid Setup?</Label>
            <Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Followed Plan?</Label>
            <Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Section 5: Psychology */}
      <Card className="border-border">
        <CardHeader className="pb-3"><CardTitle className="text-base">Psychology</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Emotion Before</Label>
              <Select><SelectTrigger><SelectValue placeholder="Before" /></SelectTrigger>
                <SelectContent>{emotionsBefore.map(e => <SelectItem key={e} value={e.toLowerCase()}>{e}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Emotion During</Label>
              <Select><SelectTrigger><SelectValue placeholder="During" /></SelectTrigger>
                <SelectContent>{emotionsDuring.map(e => <SelectItem key={e} value={e.toLowerCase()}>{e}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Notes</Label>
            <Textarea placeholder="Trade notes, observations, lessons learned..." rows={3} />
          </div>
        </CardContent>
      </Card>

      <Button className="w-full h-12 text-base font-semibold" onClick={handleSave}>
        Save Trade
      </Button>
    </div>
  );
}
