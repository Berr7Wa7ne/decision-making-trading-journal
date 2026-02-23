import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const pairs = ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD", "USD/CAD", "NZD/USD", "EUR/GBP", "GBP/JPY", "XAU/USD", "NAS100", "US30", "SPX500"];
const sessions = ["London", "New York", "Asian", "Other"];
const strategies = ["CRT", "SMC", "Supply & Demand", "Breakout", "Reversal", "Pullback", "Custom"];
const entryTypes = ["CRT + OB", "CRT + FVG", "CRT Only", "FVG Only", "OB Only", "Custom"];
const narrativeStrengths = [
  { value: "strong", label: "Strong", color: "bg-profit text-profit-foreground" },
  { value: "moderate", label: "Moderate", color: "bg-warning text-warning-foreground" },
  { value: "weak", label: "Weak", color: "bg-loss text-loss-foreground" },
];
const emotionsBefore = ["Calm", "Focused", "Fearful", "Greedy", "Revenge", "Overconfident", "Bored"];
const emotionsDuring = ["Calm", "Anxious", "Impatient", "Confident", "Hopeful"];
const entryQualities = ["Precise", "Acceptable", "Poor"];
const exitQualities = ["At target", "Early", "Late", "Stopped out"];
const resultOptions = ["Win", "Loss", "Breakeven"];

function PillSelector({ options, value, onChange, colorMap }: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  colorMap?: Record<string, string>;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt.toLowerCase())}
          className={cn(
            "rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
            value === opt.toLowerCase()
              ? colorMap?.[opt.toLowerCase()] || "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-accent"
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

function ToggleButton({ options, value, onChange, colors }: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
  colors?: Record<string, string>;
}) {
  return (
    <div className="flex gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={cn(
            "flex-1 rounded-lg py-3 text-sm font-semibold transition-all",
            value === opt.value
              ? colors?.[opt.value] || "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-accent"
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

const STEPS = ["Market", "Setup", "Risk & Result", "Execution", "Psychology"];

export default function NewTrade() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(0);

  const [pair, setPair] = useState("");
  const [session, setSession] = useState("");
  const [tradeDate, setTradeDate] = useState(new Date().toISOString().split("T")[0]);
  const [tradeTime, setTradeTime] = useState("");
  const [direction, setDirection] = useState("");
  const [strategy, setStrategy] = useState("");
  const [entryType, setEntryType] = useState("");
  const [narrativeStrength, setNarrativeStrength] = useState("");
  const [htfBias, setHtfBias] = useState("");
  const [accountSize, setAccountSize] = useState("10000");
  const [riskPercent, setRiskPercent] = useState("1");
  const [stopLoss, setStopLoss] = useState("");
  const [result, setResult] = useState("");
  const [resultR, setResultR] = useState("");
  const [pnl, setPnl] = useState("");
  const [validSetup, setValidSetup] = useState("");
  const [followedPlan, setFollowedPlan] = useState("");
  const [entryQuality, setEntryQuality] = useState("");
  const [exitQuality, setExitQuality] = useState("");
  const [emotionBefore, setEmotionBefore] = useState("");
  const [emotionDuring, setEmotionDuring] = useState("");
  const [notes, setNotes] = useState("");

  const dollarRisk = (parseFloat(accountSize || "0") * parseFloat(riskPercent || "0")) / 100;
  const positionSize = stopLoss ? (dollarRisk / parseFloat(stopLoss)).toFixed(2) : "—";
  const computedPnl = resultR ? (parseFloat(resultR) * dollarRisk).toFixed(2) : "";

  const handleSave = async () => {
    if (!pair || !session || !direction || !strategy) {
      toast.error("Please fill in pair, session, direction, and strategy.");
      return;
    }
    setSaving(true);
    const finalPnl = pnl || computedPnl;
    const { error } = await supabase.from("trades").insert({
      user_id: user!.id,
      pair,
      session,
      trade_date: tradeDate,
      trade_time: tradeTime || null,
      direction,
      strategy,
      entry_type: entryType || null,
      narrative_strength: narrativeStrength || null,
      htf_bias_respected: htfBias ? htfBias === "yes" : null,
      account_size: parseFloat(accountSize),
      risk_percent: parseFloat(riskPercent),
      stop_loss_pips: stopLoss ? parseFloat(stopLoss) : null,
      position_size: positionSize !== "—" ? parseFloat(positionSize) : null,
      dollar_risk: dollarRisk || null,
      result: result || null,
      result_r: resultR ? parseFloat(resultR) : null,
      pnl: finalPnl ? parseFloat(finalPnl) : null,
      valid_setup: validSetup ? validSetup === "yes" : null,
      followed_plan: followedPlan ? followedPlan === "yes" : null,
      entry_quality: entryQuality || null,
      exit_quality: exitQuality || null,
      emotion_before: emotionBefore || null,
      emotion_during: emotionDuring || null,
      notes: notes || null,
    });
    setSaving(false);
    if (error) {
      toast.error("Failed to save trade: " + error.message);
    } else {
      toast.success("Trade logged.");
      navigate("/journal");
    }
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

      {/* Step Indicator */}
      <div className="flex items-center gap-1">
        {STEPS.map((s, i) => (
          <button
            key={s}
            onClick={() => setStep(i)}
            className={cn(
              "flex-1 rounded-full py-1 text-[10px] font-medium transition-all",
              i === step
                ? "bg-primary text-primary-foreground"
                : i < step
                ? "bg-profit/20 text-profit"
                : "bg-muted text-muted-foreground"
            )}
          >
            {s}
          </button>
        ))}
      </div>

      <motion.div
        key={step}
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
      >
        {/* Step 0: Market */}
        {step === 0 && (
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Market Context</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Pair</Label>
                <PillSelector options={pairs} value={pair} onChange={setPair} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Session</Label>
                <PillSelector options={sessions} value={session} onChange={setSession} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Date</Label>
                  <Input type="date" value={tradeDate} onChange={e => setTradeDate(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Time</Label>
                  <Input type="time" value={tradeTime} onChange={e => setTradeTime(e.target.value)} />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 1: Setup */}
        {step === 1 && (
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Setup</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Direction</Label>
                <ToggleButton
                  options={[{ value: "buy", label: "BUY" }, { value: "sell", label: "SELL" }]}
                  value={direction}
                  onChange={setDirection}
                  colors={{ buy: "bg-profit text-profit-foreground", sell: "bg-loss text-loss-foreground" }}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Setup Type</Label>
                <PillSelector options={strategies} value={strategy} onChange={setStrategy} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Entry Type</Label>
                <PillSelector options={entryTypes} value={entryType} onChange={setEntryType} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Narrative Strength</Label>
                <div className="flex gap-2">
                  {narrativeStrengths.map((ns) => (
                    <button
                      key={ns.value}
                      type="button"
                      onClick={() => setNarrativeStrength(ns.value)}
                      className={cn(
                        "flex-1 rounded-lg py-2 text-xs font-semibold transition-all",
                        narrativeStrength === ns.value ? ns.color : "bg-muted text-muted-foreground hover:bg-accent"
                      )}
                    >
                      {ns.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">HTF Bias Respected?</Label>
                <ToggleButton
                  options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]}
                  value={htfBias}
                  onChange={setHtfBias}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Risk & Result */}
        {step === 2 && (
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Risk & Result</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Account Size ($)</Label>
                  <Input type="number" value={accountSize} onChange={e => setAccountSize(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Risk %</Label>
                  <Input type="number" value={riskPercent} onChange={e => setRiskPercent(e.target.value)} step="0.1" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Stop Loss (pips)</Label>
                <Input type="number" value={stopLoss} onChange={e => setStopLoss(e.target.value)} placeholder="e.g. 15" />
              </div>
              {/* Live calculations */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-muted p-3">
                  <p className="text-[10px] text-muted-foreground">Position Size</p>
                  <p className="text-lg font-bold tabular-nums">{positionSize}</p>
                </div>
                <div className="rounded-lg bg-muted p-3">
                  <p className="text-[10px] text-muted-foreground">Dollar Risk</p>
                  <p className="text-lg font-bold tabular-nums">${dollarRisk.toFixed(2)}</p>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Result</Label>
                <PillSelector
                  options={resultOptions}
                  value={result}
                  onChange={setResult}
                  colorMap={{
                    win: "bg-profit text-profit-foreground",
                    loss: "bg-loss text-loss-foreground",
                    breakeven: "bg-muted text-foreground",
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">R Multiple</Label>
                  <Input type="number" value={resultR} onChange={e => setResultR(e.target.value)} placeholder="e.g. 2.5" step="0.1" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">PnL ($)</Label>
                  <Input
                    type="number"
                    value={pnl || computedPnl}
                    onChange={e => setPnl(e.target.value)}
                    placeholder="Auto-calculated"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Execution */}
        {step === 3 && (
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Execution Quality</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Valid Setup?</Label>
                <ToggleButton
                  options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]}
                  value={validSetup}
                  onChange={setValidSetup}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Followed Plan?</Label>
                <ToggleButton
                  options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]}
                  value={followedPlan}
                  onChange={setFollowedPlan}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Entry Quality</Label>
                <PillSelector options={entryQualities} value={entryQuality} onChange={setEntryQuality} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Exit Quality</Label>
                <PillSelector options={exitQualities} value={exitQuality} onChange={setExitQuality} />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Psychology */}
        {step === 4 && (
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Psychology</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Emotion Before Trade</Label>
                <PillSelector options={emotionsBefore} value={emotionBefore} onChange={setEmotionBefore} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Emotion During Trade</Label>
                <PillSelector options={emotionsDuring} value={emotionDuring} onChange={setEmotionDuring} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Notes</Label>
                <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Describe your reasoning, what you saw, what you felt..." rows={4} />
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>

      {/* Navigation */}
      <div className="flex gap-3">
        {step > 0 && (
          <Button variant="outline" className="flex-1 h-12" onClick={() => setStep(step - 1)}>
            Back
          </Button>
        )}
        {step < STEPS.length - 1 ? (
          <Button className="flex-1 h-12" onClick={() => setStep(step + 1)}>
            Next
          </Button>
        ) : (
          <Button className="flex-1 h-12 text-base font-semibold" onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Trade
          </Button>
        )}
      </div>
    </div>
  );
}
