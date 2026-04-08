import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Loader2, AlertTriangle, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const pairs = ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD", "USD/CAD", "NZD/USD", "EUR/GBP", "GBP/JPY", "XAU/USD", "NAS100", "US30", "SPX500"];
const sessions = ["London", "New York", "Asian", "Other"];
const strategies = ["CRT", "SMC", "Supply & Demand", "Breakout", "Reversal", "Pullback", "Custom"];
const entryTypes = ["CRT + OB", "CRT + FVG", "CRT Only", "BOS + OB", "CHoCH + FVG", "MSS Entry", "FVG Only", "OB Only", "Fresh Zone", "RBR / DBD", "Custom"];
const narrativeStrengths = [
  { value: "strong", label: "Strong", color: "bg-profit text-profit-foreground" },
  { value: "moderate", label: "Moderate", color: "bg-warning text-warning-foreground" },
  { value: "weak", label: "Weak", color: "bg-loss text-loss-foreground" },
];
const emotionsBefore = ["Calm", "Focused", "Confident", "Anxious", "Fearful", "Hesitant", "Frustrated", "Greedy", "Overconfident", "Euphoric", "Bored"];
const emotionsDuring = ["Calm", "Anxious", "Impatient", "Confident", "Hopeful"];
const entryQualities = ["Precise", "Acceptable", "Poor"];
const exitQualities = ["At target", "Early", "Late", "Stopped out"];
const resultOptions = ["Win", "Loss", "Breakeven"];

const TRADE_DRAFT_KEY = "dq_new_trade_draft";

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

export const STEPS = ["Market", "Setup", "Risk & Result", "Execution", "Psychology"];

export interface TradeFormData {
  pair: string;
  session: string;
  linkedToNarrative: string;
  tradeDate: string;
  tradeTime: string;
  direction: string;
  strategy: string;
  entryType: string;
  narrativeStrength: string;
  htfBias: string;
  accountSize: string;
  riskPercent: string;
  stopLoss: string;
  result: string;
  resultR: string;
  pnl: string;
  validSetup: string;
  followedPlan: string;
  entryQuality: string;
  entryQualityNotes: string;
  exitQuality: string;
  exitQualityNotes: string;
  emotionBefore: string;
  emotionDuring: string;
  keyObservations: string;
  notes: string;
}

export function TradeFormContent({
  data,
  setData,
  step,
  setStep,
}: {
  data: TradeFormData;
  setData: (d: TradeFormData | ((prev: TradeFormData) => TradeFormData)) => void;
  step: number;
  setStep: (s: number) => void;
}) {
  const dollarRisk = (parseFloat(data.accountSize || "0") * parseFloat(data.riskPercent || "0")) / 100;
  const positionSize = data.stopLoss ? (dollarRisk / parseFloat(data.stopLoss)).toFixed(2) : "—";
  const computedPnl = data.resultR ? (parseFloat(data.resultR) * dollarRisk).toFixed(2) : "";

  // Functional update prevents stale closure
  const update = (field: keyof TradeFormData, value: string) => {
    setData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <>
      {/* Step Indicator */}
      <div className="flex items-center gap-1">
        {STEPS.map((s, i) => (
          <button
            key={s}
            onClick={() => setStep(i)}
            className={cn(
              "flex-1 rounded-full py-1 text-[10px] font-medium transition-all",
              i === step ? "bg-primary text-primary-foreground"
                : i < step ? "bg-profit/20 text-profit"
                : "bg-muted text-muted-foreground"
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {Object.values(data).some(v => v !== "" && v !== "10000" && v !== "1") && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem(TRADE_DRAFT_KEY);
              setData({
                pair: "", session: "",
                tradeDate: new Date().toISOString().split("T")[0],
                tradeTime: "", direction: "", strategy: "", entryType: "",
                narrativeStrength: "", htfBias: "", linkedToNarrative: "",
                accountSize: "10000", riskPercent: "1", stopLoss: "",
                result: "", resultR: "", pnl: "", validSetup: "",
                followedPlan: "", entryQuality: "", entryQualityNotes: "",
                exitQuality: "", exitQualityNotes: "",
                emotionBefore: "", emotionDuring: "", keyObservations: "", notes: "",
              });
              setStep(0);
            }}
            className="text-xs text-muted-foreground hover:text-destructive transition-colors"
          >
            Clear draft
          </button>
        </div>
      )}

      <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }}>
        {step === 0 && (
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Market Context</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5"><Label className="text-xs">Pair</Label><PillSelector options={pairs} value={data.pair} onChange={(v) => update("pair", v)} /></div>
              <div className="space-y-1.5"><Label className="text-xs">Session</Label><PillSelector options={sessions} value={data.session} onChange={(v) => update("session", v)} /></div>
              <div className="space-y-1.5">
                <Label className="text-xs">Linked to Today's Narrative?</Label>
                <ToggleButton
                  options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]}
                  value={data.linkedToNarrative}
                  onChange={(v) => update("linkedToNarrative", v)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Trade Date</Label>
                  <Input type="date" value={data.tradeDate} onChange={e => update("tradeDate", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Entry Time <span className="text-muted-foreground">(optional)</span></Label>
                  <Input type="time" value={data.tradeTime} onChange={e => update("tradeTime", e.target.value)} />
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground -mt-1">
                Use the date and time you entered the trade, not when you are logging it.
              </p>
            </CardContent>
          </Card>
        )}

        {step === 1 && (
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Setup</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5"><Label className="text-xs">Direction</Label>
                <ToggleButton options={[{ value: "buy", label: "BUY" }, { value: "sell", label: "SELL" }]} value={data.direction} onChange={(v) => update("direction", v)} colors={{ buy: "bg-profit text-profit-foreground", sell: "bg-loss text-loss-foreground" }} />
              </div>
              <div className="space-y-1.5"><Label className="text-xs">Setup Type</Label><PillSelector options={strategies} value={data.strategy} onChange={(v) => update("strategy", v)} /></div>
              <div className="space-y-1.5"><Label className="text-xs">Entry Trigger</Label><PillSelector options={entryTypes} value={data.entryType} onChange={(v) => update("entryType", v)} /></div>
              <div className="space-y-1.5"><Label className="text-xs">Narrative Strength</Label>
                <div className="flex gap-2">
                  {narrativeStrengths.map((ns) => (
                    <button key={ns.value} type="button" onClick={() => update("narrativeStrength", ns.value)}
                      className={cn("flex-1 rounded-lg py-2 text-xs font-semibold transition-all", data.narrativeStrength === ns.value ? ns.color : "bg-muted text-muted-foreground hover:bg-accent")}>
                      {ns.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5"><Label className="text-xs">HTF Bias Respected?</Label>
                <ToggleButton options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]} value={data.htfBias} onChange={(v) => update("htfBias", v)} />
              </div>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Risk & Result</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label className="text-xs">Account Size ($)</Label><Input type="number" value={data.accountSize} onChange={e => update("accountSize", e.target.value)} /></div>
                <div className="space-y-1.5"><Label className="text-xs">Risk %</Label><Input type="number" value={data.riskPercent} onChange={e => update("riskPercent", e.target.value)} step="0.1" /></div>
              </div>
              <div className="space-y-1.5"><Label className="text-xs">Stop Loss (pips)</Label><Input type="number" value={data.stopLoss} onChange={e => update("stopLoss", e.target.value)} placeholder="e.g. 15" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-muted p-3"><p className="text-[10px] text-muted-foreground">Position Size</p><p className="text-lg font-bold tabular-nums">{positionSize}</p></div>
                <div className="rounded-lg bg-muted p-3"><p className="text-[10px] text-muted-foreground">Dollar Risk</p><p className="text-lg font-bold tabular-nums">${dollarRisk.toFixed(2)}</p></div>
              </div>
              <div className="space-y-1.5"><Label className="text-xs">Result</Label>
                <PillSelector options={resultOptions} value={data.result} onChange={(v) => update("result", v)} colorMap={{ win: "bg-profit text-profit-foreground", loss: "bg-loss text-loss-foreground", breakeven: "bg-muted text-foreground" }} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label className="text-xs">R Multiple</Label><Input type="number" value={data.resultR} onChange={e => update("resultR", e.target.value)} placeholder="e.g. 2.5" step="0.1" /></div>
                <div className="space-y-1.5"><Label className="text-xs">PnL ($)</Label><Input type="number" value={data.pnl || computedPnl} onChange={e => update("pnl", e.target.value)} placeholder="Auto-calculated" /></div>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Execution Quality</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Valid Setup?</Label>
                <ToggleButton options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]} value={data.validSetup} onChange={(v) => update("validSetup", v)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Followed Plan?</Label>
                <ToggleButton options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]} value={data.followedPlan} onChange={(v) => update("followedPlan", v)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Entry Quality</Label>
                <PillSelector options={entryQualities} value={data.entryQuality} onChange={(v) => update("entryQuality", v)} />
                <Textarea
                  value={data.entryQualityNotes}
                  onChange={e => update("entryQualityNotes", e.target.value)}
                  placeholder="e.g. Entered slightly early before the confirmation candle closed — should have waited for M15 close"
                  rows={2}
                  className="mt-2 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Exit Quality</Label>
                <PillSelector options={exitQualities} value={data.exitQuality} onChange={(v) => update("exitQuality", v)} />
                <Textarea
                  value={data.exitQualityNotes}
                  onChange={e => update("exitQualityNotes", e.target.value)}
                  placeholder="e.g. Took two positions — first hit TP at 2R, runner came back to breakeven after reversing from supply"
                  rows={2}
                  className="mt-2 text-xs"
                />
              </div>
            </CardContent>
          </Card>
        )}

        {step === 4 && (
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Psychology</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Emotion Before Trade</Label>
                <PillSelector options={emotionsBefore} value={data.emotionBefore} onChange={(v) => update("emotionBefore", v)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Emotion During Trade</Label>
                <PillSelector options={emotionsDuring} value={data.emotionDuring} onChange={(v) => update("emotionDuring", v)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Key Observations</Label>
                <Textarea
                  value={data.keyObservations}
                  onChange={e => update("keyObservations", e.target.value)}
                  placeholder="e.g. Price swept Asian lows exactly as narrative predicted before reversing bullish — structure played out cleanly"
                  rows={3}
                />
                <p className="text-[10px] text-muted-foreground">What did this trade teach you or confirm about your analysis?</p>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Notes</Label>
                <Textarea
                  value={data.notes}
                  onChange={e => update("notes", e.target.value)}
                  placeholder="Any other context — what you saw, how you felt, what you would do differently..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>
    </>
  );
}

export default function NewTrade() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(0);
  const [narrativeDismissed, setNarrativeDismissed] = useState(false);
  const today = new Date().toISOString().split("T")[0];

  // Load profile to get default account size and risk percent
  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("default_account_size, default_risk_percent")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
    staleTime: 30000,
  });

  const defaultAccountSize = (profile as any)?.default_account_size?.toString() || "10000";
  const defaultRiskPercent = (profile as any)?.default_risk_percent?.toString() || "1";

  const [data, setData] = useState<TradeFormData>(() => {
    try {
      const raw = localStorage.getItem(TRADE_DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw);
        const today = new Date().toISOString().split("T")[0];
        if (draft._savedAt && draft._savedAt !== today) {
          localStorage.removeItem(TRADE_DRAFT_KEY);
          throw new Error("stale draft");
        }
        const { _savedAt, ...rest } = draft;
        return {
          entryQualityNotes: "", exitQualityNotes: "", keyObservations: "",
          ...rest,
          tradeDate: today,
        };
      }
    } catch {
      // ignore
    }
    return {
      pair: "", session: "",
      tradeDate: today,
      tradeTime: "", direction: "", strategy: "", entryType: "",
      narrativeStrength: "", htfBias: "", linkedToNarrative: "",
      accountSize: "10000", riskPercent: "1", stopLoss: "",
      result: "", resultR: "", pnl: "", validSetup: "",
      followedPlan: "", entryQuality: "", entryQualityNotes: "",
      exitQuality: "", exitQualityNotes: "",
      emotionBefore: "", emotionDuring: "", keyObservations: "", notes: "",
    };
  });

  // Sync profile defaults into form once profile loads,
  // but only if the draft did not already have a custom account size
  useEffect(() => {
    if (!profile) return;
    setData((prev) => ({
      ...prev,
      accountSize: prev.accountSize === "10000" ? defaultAccountSize : prev.accountSize,
      riskPercent: prev.riskPercent === "1" ? defaultRiskPercent : prev.riskPercent,
    }));
  }, [profile]);

  // Check narrative for the currently selected trade date (not always today)
  const { data: narrativeForDate } = useQuery({
    queryKey: ["daily-narrative-for-date", user?.id, data.tradeDate],
    queryFn: async () => {
      const { data: result, error } = await supabase
        .from("daily_narratives")
        .select("id, narrative_date")
        .eq("narrative_date", data.tradeDate)
        .maybeSingle();
      if (error) throw error;
      return result;
    },
    enabled: !!user && !!data.tradeDate,
  });

  const hasNarrativeForDate = !!narrativeForDate;
  const showNarrativeWarning = !hasNarrativeForDate && !narrativeDismissed;

  // Reset dismissed state when trade date changes
  useEffect(() => {
    setNarrativeDismissed(false);
  }, [data.tradeDate]);

  useEffect(() => {
    const hasMeaningfulData = Object.entries(data).some(([key, value]) => {
      if (key === "accountSize" && value === "10000") return false;
      if (key === "riskPercent" && value === "1") return false;
      if (key === "tradeDate") return false;
      return value !== "";
    });

    if (!hasMeaningfulData) {
      localStorage.removeItem(TRADE_DRAFT_KEY);
    } else {
      localStorage.setItem(TRADE_DRAFT_KEY, JSON.stringify({
        ...data,
        _savedAt: new Date().toISOString().split("T")[0],
      }));
    }
  }, [data]);

  const dollarRisk = (parseFloat(data.accountSize || "0") * parseFloat(data.riskPercent || "0")) / 100;
  const positionSize = data.stopLoss ? (dollarRisk / parseFloat(data.stopLoss)).toFixed(2) : null;
  const computedPnl = data.resultR ? (parseFloat(data.resultR) * dollarRisk).toFixed(2) : "";

  const handleSave = async () => {
    if (!data.pair || !data.session || !data.direction || !data.strategy) {
      toast.error("Please fill in pair, session, direction, and strategy.");
      return;
    }
    setSaving(true);
    const finalPnl = data.pnl || computedPnl;
    const { error } = await supabase.from("trades").insert({
      user_id: user!.id,
      pair: data.pair, session: data.session, trade_date: data.tradeDate,
      trade_time: data.tradeTime || null,
      direction: data.direction, strategy: data.strategy,
      entry_type: data.entryType || null,
      narrative_strength: data.narrativeStrength || null,
      htf_bias_respected: data.htfBias ? data.htfBias === "yes" : null,
      linked_to_narrative: data.linkedToNarrative ? data.linkedToNarrative === "yes" : null,
      account_size: parseFloat(data.accountSize),
      risk_percent: parseFloat(data.riskPercent),
      stop_loss_pips: data.stopLoss ? parseFloat(data.stopLoss) : null,
      position_size: positionSize ? parseFloat(positionSize) : null,
      dollar_risk: dollarRisk || null,
      result: data.result || null,
      result_r: data.resultR ? parseFloat(data.resultR) : null,
      pnl: finalPnl ? parseFloat(finalPnl) : null,
      valid_setup: data.validSetup ? data.validSetup === "yes" : null,
      followed_plan: data.followedPlan ? data.followedPlan === "yes" : null,
      entry_quality: data.entryQuality || null,
      entry_quality_notes: data.entryQualityNotes || null,
      exit_quality: data.exitQuality || null,
      exit_quality_notes: data.exitQualityNotes || null,
      emotion_before: data.emotionBefore || null,
      emotion_during: data.emotionDuring || null,
      key_observations: data.keyObservations || null,
      notes: data.notes || null,
    });
    setSaving(false);
    if (error) {
      console.error("[NewTrade] save error:", error);
      toast.error("Failed to save trade. Please try again.");
    } else {
      if (data.validSetup === "no" || data.followedPlan === "no") {
        toast("Noticed a setup you hesitated on? You can also log missed trades in the Journal.", { duration: 4000 });
      }
      queryClient.invalidateQueries({ queryKey: ["trades", user?.id] });
      toast.success("Trade logged.");
      localStorage.removeItem(TRADE_DRAFT_KEY);
      navigate("/journal");
    }
  };

  // Recent trades for the list beneath the form
  const { data: recentTrades } = useQuery({
    queryKey: ["trades", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("trades")
        .select("*")
        .eq("is_missed", false)
        .order("trade_date", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(10);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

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

      {/* No narrative warning banner — checks selected trade date, not always today */}
      {showNarrativeWarning && (
        <div className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/10 p-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 text-warning shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-warning">No narrative for {data.tradeDate}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Trades logged without a daily narrative won't have full analytics coverage.
            </p>
            <div className="flex gap-2 mt-2">
              <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => navigate("/narrative")}>
                Build Narrative First
              </Button>
              <Button size="sm" variant="ghost" className="h-7 text-xs text-muted-foreground" onClick={() => setNarrativeDismissed(true)}>
                Continue Anyway
              </Button>
            </div>
          </div>
        </div>
      )}

      <TradeFormContent data={data} setData={setData} step={step} setStep={setStep} />

      <div className="flex gap-3">
        {step > 0 && (
          <Button variant="outline" className="flex-1 h-12" onClick={() => setStep(step - 1)}>Back</Button>
        )}
        {step < STEPS.length - 1 ? (
          <Button className="flex-1 h-12" onClick={() => setStep(step + 1)}>Next</Button>
        ) : (
          <Button className="flex-1 h-12 text-base font-semibold" onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Trade
          </Button>
        )}
      </div>

      {/* Recent trades list beneath the form */}
      {recentTrades && recentTrades.length > 0 && (
        <div className="space-y-3 pt-2">
          <h2 className="text-sm font-semibold text-muted-foreground">Recent Trades</h2>
          <div className="space-y-2">
            {recentTrades.map((trade: any) => (
              <div key={trade.id} className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{trade.pair}</span>
                    <Badge className={cn("text-xs", trade.direction === "buy" ? "bg-profit text-profit-foreground" : "bg-loss text-loss-foreground")}>
                      {trade.direction?.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{trade.trade_date} · {trade.strategy}</p>
                </div>
                <div className="text-right">
                  {trade.result_r !== null && (
                    <span className={cn("text-sm font-bold tabular-nums", trade.result_r >= 0 ? "text-profit" : "text-loss")}>
                      {trade.result_r > 0 ? "+" : ""}{trade.result_r}R
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}