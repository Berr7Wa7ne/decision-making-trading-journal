import { useState, useEffect, useRef } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { Loader2, Star, ChevronDown, ChevronUp, AlertTriangle, Trash2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

const biasOptions = [
  { value: "bullish", label: "Bullish", color: "bg-profit text-profit-foreground" },
  { value: "bearish", label: "Bearish", color: "bg-loss text-loss-foreground" },
  { value: "neutral", label: "Neutral", color: "bg-muted text-foreground" },
];
const htfTimeframes = ["Monthly", "Weekly", "Daily", "4H", "1H"];
const purgeTimeOptions = ["London Open", "NY Open", "London/NY Overlap", "London Close", "Asian", "Other"];
const rangeOptions = ["Tight", "Normal", "Expanded"];
const manipulationOptions = ["Upward sweep", "Downward sweep", "Uncertain"];
const focusPairs = ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD", "USD/CAD", "NZD/USD", "EUR/GBP", "GBP/JPY", "XAU/USD", "NAS100", "US30", "SPX500"];
const pairCurrencyMap: Record<string, string> = {
  "EUR/USD": "USD", "GBP/USD": "USD", "AUD/USD": "USD", "NZD/USD": "USD",
  "USD/JPY": "USD", "USD/CAD": "USD", "USD/CHF": "USD",
  "EUR/GBP": "GBP/EUR", "GBP/JPY": "GBP",
  "XAU/USD": "USD", "NAS100": "USD", "US30": "USD", "SPX500": "USD",
};
const biasAccuracyOptions = ["Accurate", "Partially Accurate", "Off"];
const dominantEmotionOptions = ["Calm", "Confident", "Anxious", "Fearful", "Hesitant", "Frustrated", "Greedy", "Overconfident", "Euphoric", "Bored"];

const PAGE_SIZE = 20;
const DAILY_DRAFT_KEY = "dq_daily_narrative_draft";
const WEEKLY_DRAFT_KEY = "dq_weekly_review_draft";

function PillSelect({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button key={opt} type="button" onClick={() => onChange(opt)}
          className={cn("rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
            value === opt ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"
          )}>
          {opt}
        </button>
      ))}
    </div>
  );
}

// ─── Daily Narrative Form ───
function DailyNarrativeForm({ narrative, onSaved, onCancel, isEditing }: {
  narrative: any | null; onSaved: () => void; onCancel?: () => void; isEditing?: boolean;
}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split("T")[0];

  // savedRef prevents draft from being re-written after save
  const savedRef = useRef(false);

  // narrativeRef always holds the latest narrative prop value
  // so handleSave reads the correct value even in async closures
  const narrativeRef = useRef(narrative);
  useEffect(() => {
    narrativeRef.current = narrative;
  }, [narrative]);

  const savedDraft = !isEditing ? (() => {
    try { const raw = localStorage.getItem(DAILY_DRAFT_KEY); return raw ? JSON.parse(raw) : null; } catch { return null; }
  })() : null;

  const [htfBias, setHtfBias] = useState(narrative?.htf_bias || savedDraft?.htfBias || "");
  const [htfNarrative, setHtfNarrative] = useState(narrative?.htf_narrative || savedDraft?.htfNarrative || "");
  const [biasJustification, setBiasJustification] = useState(narrative?.bias_justification || savedDraft?.biasJustification || "");
  const [drawOnLiquidity, setDrawOnLiquidity] = useState(narrative?.draw_on_liquidity || savedDraft?.drawOnLiquidity || "");
  const [timeframesReviewed, setTimeframesReviewed] = useState<string[]>((narrative?.timeframes_reviewed as string[]) || savedDraft?.timeframesReviewed || []);
  const [macroTheme, setMacroTheme] = useState(narrative?.macro_theme || savedDraft?.macroTheme || "");
  const [extLiqAbove, setExtLiqAbove] = useState(narrative?.ext_liq_above?.toString() || savedDraft?.extLiqAbove || "");
  const [extLiqBelow, setExtLiqBelow] = useState(narrative?.ext_liq_below?.toString() || savedDraft?.extLiqBelow || "");
  const [internalLiquidity, setInternalLiquidity] = useState(narrative?.internal_liquidity || savedDraft?.internalLiquidity || "");
  const [premiumZone, setPremiumZone] = useState(narrative?.premium_zone?.toString() || savedDraft?.premiumZone || "");
  const [discountZone, setDiscountZone] = useState(narrative?.discount_zone?.toString() || savedDraft?.discountZone || "");
  const [londonExp, setLondonExp] = useState(narrative?.london_expectations || savedDraft?.londonExp || "");
  const [nyExp, setNyExp] = useState(narrative?.newyork_expectations || savedDraft?.nyExp || "");
  const [purgeTime, setPurgeTime] = useState(narrative?.likely_purge_time || savedDraft?.purgeTime || "");
  const [crtRange, setCrtRange] = useState(narrative?.crt_range || savedDraft?.crtRange || "");
  const [crtManipulation, setCrtManipulation] = useState(narrative?.crt_manipulation_dir || savedDraft?.crtManipulation || "");
  const [crtNotes, setCrtNotes] = useState(narrative?.crt_expectations || savedDraft?.crtNotes || "");
  const [confidence, setConfidence] = useState(narrative?.confidence || savedDraft?.confidence || 0);
  const [pairsInFocus, setPairsInFocus] = useState<string[]>((narrative?.pairs_in_focus as string[]) || savedDraft?.pairsInFocus || []);
  const [showAddPair, setShowAddPair] = useState(false);
  const [newPairInput, setNewPairInput] = useState("");
  const [saving, setSaving] = useState(false);

  const correlationInsight = (() => {
    if (pairsInFocus.length < 2) return null;
    const usdPairs = pairsInFocus.filter((p) => pairCurrencyMap[p] === "USD");
    if (usdPairs.length >= 2) {
      return `${usdPairs.length} of your selected pairs are driven by USD strength or weakness (${usdPairs.join(", ")}). These trades represent the same underlying idea — consider your total exposure across them.`;
    }
    return null;
  })();

  // Sync state when editing a saved entry
  useEffect(() => {
    if (!narrative) return;
    savedRef.current = false;
    setHtfBias(narrative?.htf_bias || "");
    setHtfNarrative(narrative?.htf_narrative || "");
    setDrawOnLiquidity(narrative?.draw_on_liquidity || "");
    setTimeframesReviewed((narrative?.timeframes_reviewed as string[]) || []);
    setMacroTheme(narrative?.macro_theme || "");
    setExtLiqAbove(narrative?.ext_liq_above?.toString() || "");
    setExtLiqBelow(narrative?.ext_liq_below?.toString() || "");
    setInternalLiquidity(narrative?.internal_liquidity || "");
    setPremiumZone(narrative?.premium_zone?.toString() || "");
    setDiscountZone(narrative?.discount_zone?.toString() || "");
    setLondonExp(narrative?.london_expectations || "");
    setNyExp(narrative?.newyork_expectations || "");
    setPurgeTime(narrative?.likely_purge_time || "");
    setCrtRange(narrative?.crt_range || "");
    setCrtManipulation(narrative?.crt_manipulation_dir || "");
    setCrtNotes(narrative?.crt_expectations || "");
    setConfidence(narrative?.confidence || 0);
    setPairsInFocus((narrative?.pairs_in_focus as string[]) || []);
    setBiasJustification(narrative?.bias_justification || "");
  }, [narrative]);

  // Draft persistence — skips write if save just completed
  useEffect(() => {
    if (isEditing) return;
    if (savedRef.current) return;
    const draft = {
      htfBias, htfNarrative, biasJustification, drawOnLiquidity, timeframesReviewed,
      macroTheme, extLiqAbove, extLiqBelow, internalLiquidity, premiumZone, discountZone,
      londonExp, nyExp, purgeTime, crtRange, crtManipulation, crtNotes, confidence, pairsInFocus,
    };
    localStorage.setItem(DAILY_DRAFT_KEY, JSON.stringify(draft));
  }, [
    htfBias, htfNarrative, biasJustification, drawOnLiquidity, timeframesReviewed,
    macroTheme, extLiqAbove, extLiqBelow, internalLiquidity, premiumZone, discountZone,
    londonExp, nyExp, purgeTime, crtRange, crtManipulation, crtNotes, confidence, pairsInFocus, isEditing,
  ]);

  const resetForm = () => {
    setHtfBias(""); setHtfNarrative(""); setBiasJustification(""); setDrawOnLiquidity("");
    setTimeframesReviewed([]); setMacroTheme(""); setExtLiqAbove(""); setExtLiqBelow("");
    setInternalLiquidity(""); setPremiumZone(""); setDiscountZone(""); setLondonExp("");
    setNyExp(""); setPurgeTime(""); setCrtRange(""); setCrtManipulation(""); setCrtNotes("");
    setConfidence(0); setPairsInFocus([]);
  };

  const handleAddPair = () => {
    const formatted = newPairInput.trim().toUpperCase();
    if (formatted && !pairsInFocus.includes(formatted)) setPairsInFocus((prev) => [...prev, formatted]);
    setNewPairInput(""); setShowAddPair(false);
  };

  const handleSave = async () => {
    setSaving(true);
    // Use narrativeRef.current — NOT the narrative prop directly.
    // The prop value is stale inside this async function due to closure behaviour.
    // narrativeRef.current is always the latest value.
    const currentNarrative = narrativeRef.current;

    console.log("[Save] narrativeRef.current:", currentNarrative);
    console.log("[Save] currentNarrative?.id:", currentNarrative?.id);
    console.log("[Save] isEditing prop:", isEditing);
    console.log("[Save] will do:", currentNarrative ? "UPDATE" : "INSERT");

    const payload: any = {
      user_id: user!.id,
      narrative_date: currentNarrative?.narrative_date || today,
      macro_theme: macroTheme || null,
      htf_bias: htfBias || null,
      htf_narrative: htfNarrative || null,
      draw_on_liquidity: drawOnLiquidity || null,
      timeframes_reviewed: timeframesReviewed,
      ext_liq_above: extLiqAbove ? parseFloat(extLiqAbove) : null,
      ext_liq_below: extLiqBelow ? parseFloat(extLiqBelow) : null,
      internal_liquidity: internalLiquidity || null,
      premium_zone: premiumZone ? parseFloat(premiumZone) : null,
      discount_zone: discountZone ? parseFloat(discountZone) : null,
      london_expectations: londonExp || null,
      newyork_expectations: nyExp || null,
      likely_purge_time: purgeTime || null,
      crt_range: crtRange || null,
      crt_manipulation_dir: crtManipulation || null,
      crt_expectations: crtNotes || null,
      confidence: confidence || null,
      pairs_in_focus: pairsInFocus,
      bias_justification: biasJustification || null,
    };

    let saveError = null;
    if (currentNarrative) {
      const { error } = await supabase
        .from("daily_narratives")
        .update(payload)
        .eq("id", currentNarrative.id);
      saveError = error;
    } else {
      const { error } = await supabase
        .from("daily_narratives")
        .insert(payload);
      saveError = error;
    }

    if (saveError) {
      toast.error("Failed to save. Please try again.");
      console.error("[DailyNarrative] save error:", saveError);
      setSaving(false);
      return;
    }

    // Persist any custom pairs added inline to the user's Settings preferred_pairs
    const customPairs = pairsInFocus.filter((p) => !focusPairs.includes(p));
    if (customPairs.length > 0) {
      const { data: profileData } = await supabase
        .from("profiles")
        .select("preferred_pairs")
        .eq("user_id", user!.id)
        .maybeSingle();
      const existing: string[] = (profileData?.preferred_pairs as string[]) || [];
      const merged = Array.from(new Set([...existing, ...customPairs]));
      await supabase.from("profiles").update({ preferred_pairs: merged } as any).eq("user_id", user!.id);
    }

    // Mark as saved BEFORE removing localStorage and resetting state
    // This prevents the draft useEffect from writing back after reset
    savedRef.current = true;
    localStorage.removeItem(DAILY_DRAFT_KEY);

    // Only reset form fields when creating a new entry, not when editing
    resetForm();

    setSaving(false);
    toast.success(currentNarrative ? "Daily narrative updated!" : "Daily narrative saved!");
    queryClient.invalidateQueries({ queryKey: ["daily-narratives", user?.id] });
    queryClient.invalidateQueries({ queryKey: ["daily-narrative-today", user?.id] });
    queryClient.invalidateQueries({ queryKey: ["narrative-count", user?.id] });
    onSaved();

    // Allow draft writing again after a short delay
    setTimeout(() => { savedRef.current = false; }, 500);
  };

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{isEditing ? "Edit Daily Narrative" : "Build Daily Narrative"}</CardTitle>
          {isEditing && onCancel && (
            <button onClick={onCancel} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Editing narrative for {narrative?.narrative_date} · <span className="text-primary underline">Cancel</span>
            </button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold">Today's Macro Theme</Label>
          <Input value={macroTheme} onChange={e => setMacroTheme(e.target.value)}
            placeholder="e.g. USD strength on CPI beat — selling GBP and EUR, buying USD pairs" />
          <p className="text-[10px] text-muted-foreground">Describe the overarching market idea before selecting pairs or bias.</p>
        </div>
        <div className="space-y-3">
          <Label className="text-xs font-semibold">Primary Pair Bias</Label>
          <div className="flex gap-2">
            {biasOptions.map((b) => (
              <button key={b.value} type="button" onClick={() => setHtfBias(b.value)}
                className={cn("flex-1 rounded-lg py-2.5 text-sm font-semibold transition-all", htfBias === b.value ? b.color : "bg-muted text-muted-foreground hover:bg-accent")}>
                {b.label}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-muted-foreground">Select the bias for your main pair in focus today — not a universal market statement.</p>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Where is price drawing to?</Label>
          <Textarea value={htfNarrative} onChange={e => setHtfNarrative(e.target.value)} rows={2}
            placeholder="e.g. Price is drawing to buy-side liquidity above last week's high at 1.0950. Expecting a sweep of equal highs before any reversal." />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Bias Justification</Label>
          <Textarea value={biasJustification} onChange={e => setBiasJustification(e.target.value)} rows={4}
            placeholder={"Answer these before committing to your bias:\n\n1. What is the last significant HTF swing high or low?\n2. Is price currently in premium or discount relative to that range?\n3. What structure event confirmed your bias — displacement, BOS, or liquidity sweep?\n\nIf you cannot answer all three, your bias is not ready."} />
          <p className="text-[10px] text-muted-foreground">If you cannot answer all three questions, your bias is not ready.</p>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Draw on Liquidity</Label>
          <Input value={drawOnLiquidity} onChange={e => setDrawOnLiquidity(e.target.value)} placeholder="e.g. Buy-side at 1.0950 — equal highs from Monday" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">HTF Timeframes Reviewed</Label>
          <div className="flex flex-wrap gap-3">
            {htfTimeframes.map((tf) => (
              <label key={tf} className="flex items-center gap-1.5 text-xs">
                <Checkbox checked={timeframesReviewed.includes(tf)} onCheckedChange={(checked) =>
                  setTimeframesReviewed(checked ? [...timeframesReviewed, tf] : timeframesReviewed.filter((t) => t !== tf))} />
                {tf}
              </label>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5"><Label className="text-xs">Ext. Liq. Above</Label><Input type="number" value={extLiqAbove} onChange={e => setExtLiqAbove(e.target.value)} placeholder="e.g. 1.0950" /></div>
          <div className="space-y-1.5"><Label className="text-xs">Ext. Liq. Below</Label><Input type="number" value={extLiqBelow} onChange={e => setExtLiqBelow(e.target.value)} placeholder="e.g. 1.0780" /></div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Internal Liquidity / FVGs</Label>
          <Input value={internalLiquidity} onChange={e => setInternalLiquidity(e.target.value)} placeholder="e.g. 4H FVG at 1.0870–1.0885, 1H OB at 1.0910" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5"><Label className="text-xs">Premium Zone</Label><Input type="number" value={premiumZone} onChange={e => setPremiumZone(e.target.value)} placeholder="e.g. 1.0920" /></div>
          <div className="space-y-1.5"><Label className="text-xs">Discount Zone</Label><Input type="number" value={discountZone} onChange={e => setDiscountZone(e.target.value)} placeholder="e.g. 1.0810" /></div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">London Expectation</Label>
          <Textarea value={londonExp} onChange={e => setLondonExp(e.target.value)} rows={2}
            placeholder="e.g. Expecting London to sweep Asian session lows around 1.0820 before reversing bullish. Watch for displacement on M15 after 08:00 UTC." />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">NY Expectation</Label>
          <Textarea value={nyExp} onChange={e => setNyExp(e.target.value)} rows={2}
            placeholder="e.g. If London sets the bullish move, NY should continue toward 1.0950. Watch for retracement into London FVG around 1.0860 for continuation entry." />
        </div>
        <div className="space-y-1.5"><Label className="text-xs">Likely Purge Time</Label><PillSelect options={purgeTimeOptions} value={purgeTime} onChange={setPurgeTime} /></div>
        <div className="space-y-1.5"><Label className="text-xs">Expected Range</Label><PillSelect options={rangeOptions} value={crtRange} onChange={setCrtRange} /></div>
        <div className="space-y-1.5"><Label className="text-xs">Manipulation Direction</Label><PillSelect options={manipulationOptions} value={crtManipulation} onChange={setCrtManipulation} /></div>
        <div className="space-y-1.5">
          <Label className="text-xs">CRT Notes</Label>
          <Textarea value={crtNotes} onChange={e => setCrtNotes(e.target.value)} rows={2}
            placeholder="e.g. Asian range forming between 1.0815–1.0840. Expecting London to take the low, then NY to deliver the bullish CRT expansion toward 1.0920." />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Pairs in Focus Today</Label>
          <div className="flex flex-wrap gap-2">
            {focusPairs.map((p) => (
              <button key={p} type="button"
                onClick={() => setPairsInFocus((prev) => prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p])}
                className={cn("rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                  pairsInFocus.includes(p) ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent")}>
                {p}
              </button>
            ))}
            {pairsInFocus.filter((p) => !focusPairs.includes(p)).map((p) => (
              <button key={p} type="button" onClick={() => setPairsInFocus((prev) => prev.filter((x) => x !== p))}
                className="rounded-lg px-3 py-1.5 text-xs font-medium bg-primary text-primary-foreground transition-all">
                {p} ×
              </button>
            ))}
            {showAddPair ? (
              <input autoFocus type="text" value={newPairInput} onChange={(e) => setNewPairInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleAddPair(); if (e.key === "Escape") { setShowAddPair(false); setNewPairInput(""); } }}
                onBlur={handleAddPair} placeholder="e.g. EURGBP"
                className="rounded-lg px-3 py-1.5 text-xs font-medium bg-muted text-foreground border border-border outline-none w-28" />
            ) : (
              <button type="button" onClick={() => setShowAddPair(true)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium bg-muted text-muted-foreground hover:bg-accent border border-dashed border-border transition-all">
                + Add pair
              </button>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground">Used for narrative alignment on dashboard. Tap × to remove a pair.</p>
          {correlationInsight && (
            <div className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 mt-1">
              <span className="text-warning text-xs mt-0.5">⚠</span>
              <p className="text-[11px] text-warning leading-relaxed">{correlationInsight}</p>
            </div>
          )}
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Confidence Rating</Label>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} type="button" onClick={() => setConfidence(star)} className="p-1 transition-transform hover:scale-110">
                <Star className={cn("h-6 w-6", star <= confidence ? "fill-warning text-warning" : "text-muted-foreground")} />
              </button>
            ))}
          </div>
        </div>
        <Button className="w-full h-11" onClick={handleSave} disabled={saving}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isEditing ? "Save Changes" : "Save Daily Narrative"}
        </Button>
      </CardContent>
    </Card>
  );
}

// ─── Weekly Review Form ───
function WeeklyReviewForm({ narrative, onSaved, onCancel, isEditing }: {
  narrative: any | null; onSaved: () => void; onCancel?: () => void; isEditing?: boolean;
}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const weekStart = (() => { const d = new Date(); d.setDate(d.getDate() - d.getDay() + 1); return d.toISOString().split("T")[0]; })();

  // savedRef prevents draft from being re-written after save
  const savedRef = useRef(false);

  // narrativeRef always holds the latest narrative prop value
  // so handleSave reads the correct value even in async closures
  const narrativeRef = useRef(narrative);
  useEffect(() => {
    narrativeRef.current = narrative;
  }, [narrative]);

  const savedWeeklyDraft = !isEditing ? (() => {
    try { const raw = localStorage.getItem(WEEKLY_DRAFT_KEY); return raw ? JSON.parse(raw) : null; } catch { return null; }
  })() : null;

  const [htfStory, setHtfStory] = useState(narrative?.htf_story || savedWeeklyDraft?.htfStory || "");
  const [weeklyDraw, setWeeklyDraw] = useState(narrative?.weekly_draw_on_liquidity || savedWeeklyDraft?.weeklyDraw || "");
  const [bestTradeNotes, setBestTradeNotes] = useState(narrative?.best_trade_notes || savedWeeklyDraft?.bestTradeNotes || "");
  const [worstTradeNotes, setWorstTradeNotes] = useState(narrative?.worst_trade_notes || savedWeeklyDraft?.worstTradeNotes || "");
  const [dominantEmotion, setDominantEmotion] = useState(narrative?.dominant_emotion || savedWeeklyDraft?.dominantEmotion || "");
  const [emotionsAffected, setEmotionsAffected] = useState(
    narrative?.emotions_affected === true ? "yes" : narrative?.emotions_affected === false ? "no" : savedWeeklyDraft?.emotionsAffected || ""
  );
  const [emotionsExplanation, setEmotionsExplanation] = useState(narrative?.emotions_explanation || savedWeeklyDraft?.emotionsExplanation || "");
  const [tiltCount, setTiltCount] = useState(narrative?.tilt_count?.toString() || savedWeeklyDraft?.tiltCount || "0");
  const [tiltDescription, setTiltDescription] = useState(narrative?.tilt_description || savedWeeklyDraft?.tiltDescription || "");
  const [improvement1, setImprovement1] = useState(narrative?.improvement_1 || savedWeeklyDraft?.improvement1 || "");
  const [improvement2, setImprovement2] = useState(narrative?.improvement_2 || savedWeeklyDraft?.improvement2 || "");
  const [improvement3, setImprovement3] = useState(narrative?.improvement_3 || savedWeeklyDraft?.improvement3 || "");
  const [focusRules, setFocusRules] = useState(narrative?.focus_rules || savedWeeklyDraft?.focusRules || "");
  const [biasAccuracy, setBiasAccuracy] = useState(narrative?.bias_accuracy || savedWeeklyDraft?.biasAccuracy || "");
  const [biasBreakdown, setBiasBreakdown] = useState(narrative?.bias_breakdown || savedWeeklyDraft?.biasBreakdown || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!narrative) return;
    savedRef.current = false;
    setHtfStory(narrative?.htf_story || "");
    setWeeklyDraw(narrative?.weekly_draw_on_liquidity || "");
    setBestTradeNotes(narrative?.best_trade_notes || "");
    setWorstTradeNotes(narrative?.worst_trade_notes || "");
    setDominantEmotion(narrative?.dominant_emotion || "");
    setEmotionsAffected(narrative?.emotions_affected === true ? "yes" : narrative?.emotions_affected === false ? "no" : "");
    setEmotionsExplanation(narrative?.emotions_explanation || "");
    setTiltCount(narrative?.tilt_count?.toString() || "0");
    setTiltDescription(narrative?.tilt_description || "");
    setImprovement1(narrative?.improvement_1 || "");
    setImprovement2(narrative?.improvement_2 || "");
    setImprovement3(narrative?.improvement_3 || "");
    setFocusRules(narrative?.focus_rules || "");
    setBiasAccuracy(narrative?.bias_accuracy || "");
    setBiasBreakdown(narrative?.bias_breakdown || "");
  }, [narrative]);

  useEffect(() => {
    if (isEditing) return;
    if (savedRef.current) return;
    const draft = {
      htfStory, weeklyDraw, bestTradeNotes, worstTradeNotes, dominantEmotion,
      emotionsAffected, emotionsExplanation, tiltCount, tiltDescription,
      improvement1, improvement2, improvement3, focusRules, biasAccuracy, biasBreakdown,
    };
    localStorage.setItem(WEEKLY_DRAFT_KEY, JSON.stringify(draft));
  }, [
    htfStory, weeklyDraw, bestTradeNotes, worstTradeNotes, dominantEmotion,
    emotionsAffected, emotionsExplanation, tiltCount, tiltDescription,
    improvement1, improvement2, improvement3, focusRules, biasAccuracy, biasBreakdown, isEditing,
  ]);

  const resetForm = () => {
    setHtfStory(""); setWeeklyDraw(""); setBestTradeNotes(""); setWorstTradeNotes("");
    setDominantEmotion(""); setEmotionsAffected(""); setEmotionsExplanation("");
    setTiltCount("0"); setTiltDescription(""); setImprovement1(""); setImprovement2("");
    setImprovement3(""); setFocusRules(""); setBiasAccuracy(""); setBiasBreakdown("");
  };

  const handleSave = async () => {
    setSaving(true);
    // Use narrativeRef.current — NOT the narrative prop directly.
    // The prop value is stale inside this async function due to closure behaviour.
    // narrativeRef.current is always the latest value.
    const currentNarrative = narrativeRef.current;

    const payload: any = {
      user_id: user!.id,
      week_start: currentNarrative?.week_start || weekStart,
      htf_story: htfStory || null,
      weekly_draw_on_liquidity: weeklyDraw || null,
      best_trade_notes: bestTradeNotes || null,
      worst_trade_notes: worstTradeNotes || null,
      dominant_emotion: dominantEmotion || null,
      emotions_affected: emotionsAffected ? emotionsAffected === "yes" : null,
      emotions_explanation: emotionsExplanation || null,
      tilt_count: parseInt(tiltCount) || 0,
      tilt_description: tiltDescription || null,
      improvement_1: improvement1 || null,
      improvement_2: improvement2 || null,
      improvement_3: improvement3 || null,
      focus_rules: focusRules || null,
      bias_accuracy: biasAccuracy || null,
      bias_breakdown: biasBreakdown || null,
    };

    let saveError = null;
    if (currentNarrative) {
      // Editing an existing entry — update
      const { error } = await supabase
        .from("weekly_narratives")
        .update(payload)
        .eq("id", currentNarrative.id);
      saveError = error;
    } else {
      // Creating a new entry — insert
      const { error } = await supabase
        .from("weekly_narratives")
        .insert(payload);
      saveError = error;
    }

    if (saveError) {
      toast.error("Failed to save. Please try again.");
      console.error("[WeeklyReview] save error:", saveError);
      setSaving(false);
      return;
    }

    savedRef.current = true;
    localStorage.removeItem(WEEKLY_DRAFT_KEY);

    // Only reset form fields when creating a new entry, not when editing
    resetForm();

    setSaving(false);
    toast.success(currentNarrative ? "Weekly review updated!" : "Weekly review saved!");
    queryClient.invalidateQueries({ queryKey: ["weekly-narratives", user?.id] });
    queryClient.invalidateQueries({ queryKey: ["weekly-narratives-count", user?.id] });
    onSaved();
    setTimeout(() => { savedRef.current = false; }, 500);
  };

  console.log("[Render] displayedDaily:", displayedDaily?.map((n: any) => ({ id: n.id, bias: n.htf_bias })));

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{isEditing ? "Edit Weekly Review" : "Weekly Review"}</CardTitle>
          {isEditing && onCancel && (
            <button onClick={onCancel} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Editing review for week of {narrative?.week_start} · <span className="text-primary underline">Cancel</span>
            </button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs">HTF Weekly Story</Label>
          <Textarea value={htfStory} onChange={e => setHtfStory(e.target.value)} rows={3}
            placeholder="e.g. DXY showed strength all week, pushing GBPUSD lower from the weekly supply zone at 1.3450. Price delivered into the weekly demand at 1.3180 by Thursday. Narrative was consistent — USD strength playing out as expected from Monday's analysis." />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">How accurate was your HTF bias this week?</Label>
          <div className="flex gap-2">
            {biasAccuracyOptions.map((opt) => (
              <button key={opt} type="button" onClick={() => setBiasAccuracy(opt)}
                className={cn("flex-1 rounded-lg py-2 text-xs font-semibold transition-all",
                  biasAccuracy === opt
                    ? opt === "Accurate" ? "bg-profit text-profit-foreground"
                      : opt === "Off" ? "bg-loss text-loss-foreground"
                      : "bg-warning text-warning-foreground"
                    : "bg-muted text-muted-foreground hover:bg-accent")}>
                {opt}
              </button>
            ))}
          </div>
        </div>
        {(biasAccuracy === "Off" || biasAccuracy === "Partially Accurate") && (
          <div className="space-y-1.5">
            <Label className="text-xs">Where did your analysis break down?</Label>
            <Textarea value={biasBreakdown} onChange={e => setBiasBreakdown(e.target.value)} rows={3}
              placeholder="e.g. I was looking for bullish continuation but missed the daily structure shift on Monday. The weekly candle had already closed bearish below the previous low — I should have seen the bias had changed before building a bullish narrative." />
          </div>
        )}
        <div className="space-y-1.5">
          <Label className="text-xs">Weekly Draw on Liquidity</Label>
          <Input value={weeklyDraw} onChange={e => setWeeklyDraw(e.target.value)} placeholder="e.g. Sell-side below equal lows at 1.3180 — taken by Thursday" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Best Trade Notes</Label>
          <Textarea value={bestTradeNotes} onChange={e => setBestTradeNotes(e.target.value)} rows={2}
            placeholder="e.g. Wednesday GBPUSD sell from 4H FVG at 1.3380. Waited for M15 CHoCH confirmation, entered clean, held for 120 pips to TP. Followed the plan exactly, no adjustments." />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Worst Trade / Mistake</Label>
          <Textarea value={worstTradeNotes} onChange={e => setWorstTradeNotes(e.target.value)} rows={2}
            placeholder="e.g. Friday EURUSD buy — entered without HTF confirmation, ignored the bearish daily structure. Emotional entry after missing the earlier move. Lost 35 pips. Should not have taken it." />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Dominant Emotion This Week</Label>
          <div className="flex flex-wrap gap-2">
            {dominantEmotionOptions.map((opt) => (
              <button key={opt} type="button" onClick={() => setDominantEmotion(opt)}
                className={cn("rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                  dominantEmotion === opt ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent")}>
                {opt}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Emotions Affected Decisions?</Label>
          <div className="flex gap-2">
            {[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }].map((opt) => (
              <button key={opt.value} type="button" onClick={() => setEmotionsAffected(opt.value)}
                className={cn("flex-1 rounded-lg py-2 text-sm font-semibold transition-all",
                  emotionsAffected === opt.value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        {emotionsAffected === "yes" && (
          <Textarea value={emotionsExplanation} onChange={e => setEmotionsExplanation(e.target.value)} rows={2}
            placeholder="e.g. After two losses on Tuesday I felt frustrated and took a third trade without a proper setup to recover the loss. The emotional state made me ignore my rules." />
        )}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5"><Label className="text-xs">Tilt Count</Label><Input type="number" value={tiltCount} onChange={e => setTiltCount(e.target.value)} /></div>
          <div className="space-y-1.5"><Label className="text-xs">Tilt Description</Label><Input value={tiltDescription} onChange={e => setTiltDescription(e.target.value)} placeholder="e.g. Revenge traded after stop out on Tuesday, doubled size on next trade" /></div>
        </div>
        <div className="space-y-1.5"><Label className="text-xs">Improvement 1</Label><Input value={improvement1} onChange={e => setImprovement1(e.target.value)} placeholder="e.g. I will wait for M15 CHoCH confirmation before every entry, no exceptions" /></div>
        <div className="space-y-1.5"><Label className="text-xs">Improvement 2</Label><Input value={improvement2} onChange={e => setImprovement2(e.target.value)} placeholder="e.g. I will check DXY bias before logging any USD pair trade" /></div>
        <div className="space-y-1.5"><Label className="text-xs">Improvement 3</Label><Input value={improvement3} onChange={e => setImprovement3(e.target.value)} placeholder="e.g. I will stop trading after two consecutive losses in a session" /></div>
        <div className="space-y-1.5">
          <Label className="text-xs">Rules to Focus On</Label>
          <Textarea value={focusRules} onChange={e => setFocusRules(e.target.value)} rows={2}
            placeholder="e.g. No trades without HTF confirmation. Risk maximum 1% per trade. No trading during high-impact news. Always set SL before entry." />
        </div>
        <Button className="w-full h-11" onClick={handleSave} disabled={saving}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isEditing ? "Save Changes" : "Save Weekly Review"}
        </Button>
      </CardContent>
    </Card>
  );
}

// ─── Delete Confirmation Dialog ───
function DeleteConfirmDialog({ open, onOpenChange, onConfirm, label }: {
  open: boolean; onOpenChange: (v: boolean) => void; onConfirm: () => void; label: string;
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
          <DialogTitle>Delete {label}?</DialogTitle>
          <DialogDescription>
            This action cannot be undone. Deleting narrative data may affect your analytics and AI feedback accuracy over time. Only delete if this entry is genuinely incorrect or a duplicate.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 pt-2">
          <p className="text-sm text-muted-foreground">Type <span className="font-semibold text-foreground">DELETE</span> to confirm.</p>
          <Input value={input} onChange={e => setInput(e.target.value)} placeholder="DELETE"
            className={cn(input === "DELETE" ? "border-destructive" : "")} />
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => { onOpenChange(false); setInput(""); }}>Cancel</Button>
            <Button variant="destructive" className="flex-1" disabled={input !== "DELETE" || deleting} onClick={handleConfirm}>
              {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Narrative Page ───
export default function Narrative() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get("tab") || "daily";
  const shouldScrollToHistory = searchParams.get("scroll") === "history";
  const [editingNarrative, setEditingNarrative] = useState<any>(null);
  const [editingWeekly, setEditingWeekly] = useState<any>(null);
  const [expandedDaily, setExpandedDaily] = useState<string | null>(null);
  const [expandedWeekly, setExpandedWeekly] = useState<string | null>(null);
  const [weeklyBannerDismissed, setWeeklyBannerDismissed] = useState(false);
  const [deleteDaily, setDeleteDaily] = useState<any>(null);
  const [deleteWeekly, setDeleteWeekly] = useState<any>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const dailyHistoryRef = useRef<HTMLDivElement>(null);
  const weeklyHistoryRef = useRef<HTMLDivElement>(null);
  const [dailyLimit, setDailyLimit] = useState(PAGE_SIZE);
  const [weeklyLimit, setWeeklyLimit] = useState(PAGE_SIZE);
  const [activeTab, setActiveTab] = useState(defaultTab);

  const { data: dailyNarratives, isLoading: dailyLoading } = useQuery({
    queryKey: ["daily-narratives", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("daily_narratives")
        .select("*")
        .order("narrative_date", { ascending: false });
      if (error) throw error;
      console.log("[Query] refetch returned:", data?.map((n: any) => ({ id: n.id, date: n.narrative_date, bias: n.htf_bias })));
      return data;
    },
    enabled: !!user,
  });

  const { data: dailyCount } = useQuery({
    queryKey: ["daily-narratives-count", user?.id],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("daily_narratives")
        .select("*", { count: "exact", head: true });
      if (error) throw error;
      return count || 0;
    },
    enabled: !!user,
  });

  const { data: weeklyNarratives, isLoading: weeklyLoading } = useQuery({
    queryKey: ["weekly-narratives", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("weekly_narratives")
        .select("*")
        .order("week_start", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: weeklyCount } = useQuery({
    queryKey: ["weekly-narratives-count", user?.id],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("weekly_narratives")
        .select("*", { count: "exact", head: true });
      if (error) throw error;
      return count || 0;
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (shouldScrollToHistory) {
      const timeout = setTimeout(() => {
        if (activeTab === "daily" && dailyHistoryRef.current) dailyHistoryRef.current.scrollIntoView({ behavior: "smooth" });
        else if (activeTab === "weekly" && weeklyHistoryRef.current) weeklyHistoryRef.current.scrollIntoView({ behavior: "smooth" });
      }, 300);
      return () => clearTimeout(timeout);
    }
  }, [shouldScrollToHistory, activeTab]);

  const isMonday = new Date().getDay() === 1;
  const lastWeekStart = (() => { const d = new Date(); d.setDate(d.getDate() - d.getDay() - 6); return d.toISOString().split("T")[0]; })();
  const hasLastWeekReview = weeklyNarratives?.some((n: any) => n.week_start === lastWeekStart);
  const showWeeklyBanner = isMonday && !hasLastWeekReview && !weeklyBannerDismissed && !weeklyLoading;

  const scrollToForm = () => formRef.current?.scrollIntoView({ behavior: "smooth" });
  const handleEditDaily = (n: any) => { setEditingNarrative(n); scrollToForm(); };
  const handleEditWeekly = (n: any) => { setEditingWeekly(n); scrollToForm(); };

  const handleDeleteDaily = async () => {
    if (!deleteDaily) return;
    const { error } = await supabase
      .from("daily_narratives")
      .delete()
      .eq("id", deleteDaily.id);
    if (error) { toast.error("Failed to delete. Please try again."); return; }
    toast.success("Daily narrative deleted.");
    queryClient.invalidateQueries({ queryKey: ["daily-narratives", user?.id] });
    queryClient.invalidateQueries({ queryKey: ["daily-narratives-count", user?.id] });
    setExpandedDaily(null);
    setDeleteDaily(null);
  };

  const handleDeleteWeekly = async () => {
    if (!deleteWeekly) return;
    const { error } = await supabase
      .from("weekly_narratives")
      .delete()
      .eq("id", deleteWeekly.id);
    if (error) { toast.error("Failed to delete. Please try again."); return; }
    toast.success("Weekly review deleted.");
    queryClient.invalidateQueries({ queryKey: ["weekly-narratives", user?.id] });
    queryClient.invalidateQueries({ queryKey: ["weekly-narratives-count", user?.id] });
    setExpandedWeekly(null);
    setDeleteWeekly(null);
  };

  const displayedDaily = (dailyNarratives || []).slice(0, dailyLimit);
  const displayedWeekly = (weeklyNarratives || []).slice(0, weeklyLimit);
  const dailyTotal = dailyCount || (dailyNarratives?.length || 0);
  const weeklyTotal = weeklyCount || (weeklyNarratives?.length || 0);
  const hasDailyMore = displayedDaily.length < (dailyNarratives?.length || 0);
  const hasWeeklyMore = displayedWeekly.length < (weeklyNarratives?.length || 0);

  console.log("[Render] displayedDaily:", displayedDaily?.map((n: any) => ({ id: n.id, bias: n.htf_bias })));

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Narrative</h1>
        <p className="text-sm text-muted-foreground">Build your daily and weekly narratives</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full">
          <TabsTrigger value="daily" className="flex-1">Daily</TabsTrigger>
          <TabsTrigger value="weekly" className="flex-1">Weekly</TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="mt-4 space-y-6">
          {showWeeklyBanner && (
            <div className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/10 p-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 text-warning shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium">You haven't reviewed last week yet.</p>
                <p className="text-xs text-muted-foreground mt-0.5">Consistent weekly reviews improve your analytics accuracy and will power your AI feedback when it launches.</p>
                <div className="flex gap-2 mt-2">
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setActiveTab("weekly")}>Review Last Week</Button>
                  <Button size="sm" variant="ghost" className="h-7 text-xs text-muted-foreground" onClick={() => setWeeklyBannerDismissed(true)}>Skip for Now</Button>
                </div>
              </div>
            </div>
          )}

          <div ref={formRef}>
            <DailyNarrativeForm narrative={editingNarrative} isEditing={!!editingNarrative}
              onSaved={() => setEditingNarrative(null)} onCancel={() => setEditingNarrative(null)} />
          </div>

          <div ref={dailyHistoryRef} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-muted-foreground">All Daily Narratives</h2>
              {dailyTotal > 0 && <p className="text-xs text-muted-foreground">Showing {displayedDaily.length} of {dailyTotal} narratives</p>}
            </div>
            {dailyLoading ? (
              <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : !dailyNarratives || dailyNarratives.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-10 text-center">
                <p className="text-muted-foreground">No daily narratives yet. Use the form above to build your first one.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {displayedDaily.map((n: any) => (
                  <Card key={n.id} className="border-border">
                    <CardContent className="p-3">
                      <button onClick={() => setExpandedDaily(expandedDaily === n.id ? null : n.id)} className="flex w-full items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold tabular-nums">{n.narrative_date}</span>
                          {n.htf_bias && (
                            <Badge className={cn("text-[10px]",
                              n.htf_bias === "bullish" ? "bg-profit text-profit-foreground" : n.htf_bias === "bearish" ? "bg-loss text-loss-foreground" : "bg-muted text-muted-foreground")}>
                              {n.htf_bias.charAt(0).toUpperCase() + n.htf_bias.slice(1)}
                            </Badge>
                          )}
                          {(n.pairs_in_focus as string[] || []).length > 0 && (
                            <div className="hidden sm:flex gap-1">
                              {(n.pairs_in_focus as string[]).slice(0, 3).map((p: string) => (
                                <Badge key={p} variant="outline" className="text-[10px]">{p}</Badge>
                              ))}
                            </div>
                          )}
                          {n.confidence > 0 && (
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star key={s} className={cn("h-3 w-3", s <= n.confidence ? "fill-warning text-warning" : "text-muted-foreground/20")} />
                              ))}
                            </div>
                          )}
                        </div>
                        {expandedDaily === n.id ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                      </button>
                      {expandedDaily === n.id && (
                        <div className="mt-3 space-y-2 border-t border-border pt-3 text-sm">
                          {n.draw_on_liquidity && <p><span className="text-muted-foreground">Draw:</span> {n.draw_on_liquidity}</p>}
                          {n.london_expectations && <p><span className="text-muted-foreground">London:</span> {n.london_expectations}</p>}
                          {n.newyork_expectations && <p><span className="text-muted-foreground">NY:</span> {n.newyork_expectations}</p>}
                          {n.htf_narrative && <p><span className="text-muted-foreground">Narrative:</span> {n.htf_narrative}</p>}
                          <div className="flex gap-2 mt-2">
                            <Button size="sm" variant="outline" onClick={() => handleEditDaily(n)}>Edit</Button>
                            <Button size="sm" variant="ghost"
                              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                              onClick={() => setDeleteDaily(n)}>
                              <Trash2 className="h-3.5 w-3.5 mr-1" />Delete
                            </Button>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
                {hasDailyMore ? (
                  <div className="flex justify-center pt-2">
                    <Button variant="outline" size="sm" onClick={() => setDailyLimit(l => l + PAGE_SIZE)}>Load More</Button>
                  </div>
                ) : dailyTotal > PAGE_SIZE ? (
                  <p className="text-center text-xs text-muted-foreground pt-2">You've reached the beginning</p>
                ) : null}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="weekly" className="mt-4 space-y-6">
          <div ref={formRef}>
            <WeeklyReviewForm narrative={editingWeekly} isEditing={!!editingWeekly}
              onSaved={() => setEditingWeekly(null)} onCancel={() => setEditingWeekly(null)} />
          </div>

          <div ref={weeklyHistoryRef} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-muted-foreground">All Weekly Reviews</h2>
              {weeklyTotal > 0 && <p className="text-xs text-muted-foreground">Showing {displayedWeekly.length} of {weeklyTotal} reviews</p>}
            </div>
            {weeklyLoading ? (
              <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : !weeklyNarratives || weeklyNarratives.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-10 text-center">
                <p className="text-muted-foreground">No weekly reviews yet. Use the form above to create your first one.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {displayedWeekly.map((n: any) => (
                  <Card key={n.id} className="border-border">
                    <CardContent className="p-3">
                      <button onClick={() => setExpandedWeekly(expandedWeekly === n.id ? null : n.id)} className="flex w-full items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold tabular-nums">Week of {n.week_start}</span>
                          {n.dominant_emotion && (
                            <Badge variant="outline" className="text-[10px] capitalize">{n.dominant_emotion}</Badge>
                          )}
                        </div>
                        {expandedWeekly === n.id ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                      </button>
                      {expandedWeekly === n.id && (
                        <div className="mt-3 space-y-2 border-t border-border pt-3 text-sm">
                          {n.htf_story && <p><span className="text-muted-foreground">HTF Story:</span> {n.htf_story}</p>}
                          {n.best_trade_notes && <p><span className="text-muted-foreground">Best:</span> {n.best_trade_notes}</p>}
                          {n.worst_trade_notes && <p><span className="text-muted-foreground">Worst:</span> {n.worst_trade_notes}</p>}
                          {n.improvement_1 && <p><span className="text-muted-foreground">Improvement 1:</span> {n.improvement_1}</p>}
                          <div className="flex gap-2 mt-2">
                            <Button size="sm" variant="outline" onClick={() => handleEditWeekly(n)}>Edit</Button>
                            <Button size="sm" variant="ghost"
                              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                              onClick={() => setDeleteWeekly(n)}>
                              <Trash2 className="h-3.5 w-3.5 mr-1" />Delete
                            </Button>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
                {hasWeeklyMore ? (
                  <div className="flex justify-center pt-2">
                    <Button variant="outline" size="sm" onClick={() => setWeeklyLimit(l => l + PAGE_SIZE)}>Load More</Button>
                  </div>
                ) : weeklyTotal > PAGE_SIZE ? (
                  <p className="text-center text-xs text-muted-foreground pt-2">You've reached the beginning</p>
                ) : null}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <DeleteConfirmDialog
        open={!!deleteDaily}
        onOpenChange={(v) => !v && setDeleteDaily(null)}
        onConfirm={handleDeleteDaily}
        label={`daily narrative for ${deleteDaily?.narrative_date}`}
      />
      <DeleteConfirmDialog
        open={!!deleteWeekly}
        onOpenChange={(v) => !v && setDeleteWeekly(null)}
        onConfirm={handleDeleteWeekly}
        label={`weekly review for week of ${deleteWeekly?.week_start}`}
      />
    </div>
  );
}