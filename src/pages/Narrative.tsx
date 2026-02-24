import { useState, useEffect } from "react";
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
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { Loader2, Star, Plus, ChevronDown, ChevronUp } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const biasOptions = [
  { value: "bullish", label: "Bullish", color: "bg-profit text-profit-foreground" },
  { value: "bearish", label: "Bearish", color: "bg-loss text-loss-foreground" },
  { value: "neutral", label: "Neutral", color: "bg-muted text-foreground" },
];
const htfTimeframes = ["Monthly", "Weekly", "Daily", "4H"];
const purgeTimeOptions = ["London Open", "NY Open", "London Close", "Asian", "Other"];
const rangeOptions = ["Tight", "Normal", "Expanded"];
const manipulationOptions = ["Upward sweep", "Downward sweep", "Uncertain"];

function PillSelect({ options, value, onChange, colorMap }: { options: string[]; value: string; onChange: (v: string) => void; colorMap?: Record<string, string> }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button key={opt} type="button" onClick={() => onChange(opt)}
          className={cn("rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
            value === opt ? colorMap?.[opt] || "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"
          )}>
          {opt}
        </button>
      ))}
    </div>
  );
}

// ─── Daily Narrative Form (used inside modal) ───
function DailyNarrativeForm({ narrative, onSaved, onClose }: { narrative: any | null; onSaved: () => void; onClose: () => void }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split("T")[0];

  const [htfBias, setHtfBias] = useState(narrative?.htf_bias || "");
  const [htfNarrative, setHtfNarrative] = useState(narrative?.htf_narrative || "");
  const [drawOnLiquidity, setDrawOnLiquidity] = useState(narrative?.draw_on_liquidity || "");
  const [timeframesReviewed, setTimeframesReviewed] = useState<string[]>((narrative?.timeframes_reviewed as string[]) || []);
  const [extLiqAbove, setExtLiqAbove] = useState(narrative?.ext_liq_above?.toString() || "");
  const [extLiqBelow, setExtLiqBelow] = useState(narrative?.ext_liq_below?.toString() || "");
  const [internalLiquidity, setInternalLiquidity] = useState(narrative?.internal_liquidity || "");
  const [premiumZone, setPremiumZone] = useState(narrative?.premium_zone?.toString() || "");
  const [discountZone, setDiscountZone] = useState(narrative?.discount_zone?.toString() || "");
  const [londonExp, setLondonExp] = useState(narrative?.london_expectations || "");
  const [nyExp, setNyExp] = useState(narrative?.newyork_expectations || "");
  const [purgeTime, setPurgeTime] = useState(narrative?.likely_purge_time || "");
  const [crtRange, setCrtRange] = useState(narrative?.crt_range || "");
  const [crtManipulation, setCrtManipulation] = useState(narrative?.crt_manipulation_dir || "");
  const [crtNotes, setCrtNotes] = useState(narrative?.crt_expectations || "");
  const [confidence, setConfidence] = useState(narrative?.confidence || 0);
  const [pairsInFocus, setPairsInFocus] = useState<string>((narrative?.pairs_in_focus as string[] || []).join(", "));
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const pairsArr = pairsInFocus.split(",").map((p) => p.trim()).filter(Boolean);
    const payload: any = {
      user_id: user!.id,
      narrative_date: narrative?.narrative_date || today,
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
      pairs_in_focus: pairsArr,
    };
    if (narrative) {
      const { error } = await supabase.from("daily_narratives").update(payload).eq("id", narrative.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
    } else {
      const { error } = await supabase.from("daily_narratives").insert(payload);
      if (error) { toast.error(error.message); setSaving(false); return; }
    }
    setSaving(false);
    toast.success("Daily narrative saved!");
    queryClient.invalidateQueries({ queryKey: ["daily-narratives"] });
    queryClient.invalidateQueries({ queryKey: ["daily-narrative-today"] });
    queryClient.invalidateQueries({ queryKey: ["narrative-count"] });
    onSaved();
    onClose();
  };

  return (
    <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
      {/* HTF */}
      <div className="space-y-3">
        <Label className="text-xs font-semibold">Directional Bias</Label>
        <div className="flex gap-2">
          {biasOptions.map((b) => (
            <button key={b.value} type="button" onClick={() => setHtfBias(b.value)}
              className={cn("flex-1 rounded-lg py-2.5 text-sm font-semibold transition-all", htfBias === b.value ? b.color : "bg-muted text-muted-foreground hover:bg-accent")}>
              {b.label}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Where is price drawing to?</Label>
        <Textarea value={htfNarrative} onChange={e => setHtfNarrative(e.target.value)} rows={2} />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Draw on Liquidity</Label>
        <Input value={drawOnLiquidity} onChange={e => setDrawOnLiquidity(e.target.value)} placeholder="e.g. Buy-side at 1.0950" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">HTF Timeframes Reviewed</Label>
        <div className="flex flex-wrap gap-3">
          {htfTimeframes.map((tf) => (
            <label key={tf} className="flex items-center gap-1.5 text-xs">
              <Checkbox checked={timeframesReviewed.includes(tf)}
                onCheckedChange={(checked) => setTimeframesReviewed(checked ? [...timeframesReviewed, tf] : timeframesReviewed.filter((t) => t !== tf))} />
              {tf}
            </label>
          ))}
        </div>
      </div>

      {/* Key Levels */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label className="text-xs">Ext. Liq. Above</Label><Input type="number" value={extLiqAbove} onChange={e => setExtLiqAbove(e.target.value)} /></div>
        <div className="space-y-1.5"><Label className="text-xs">Ext. Liq. Below</Label><Input type="number" value={extLiqBelow} onChange={e => setExtLiqBelow(e.target.value)} /></div>
      </div>
      <div className="space-y-1.5"><Label className="text-xs">Internal Liquidity / FVGs</Label><Input value={internalLiquidity} onChange={e => setInternalLiquidity(e.target.value)} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label className="text-xs">Premium Zone</Label><Input type="number" value={premiumZone} onChange={e => setPremiumZone(e.target.value)} /></div>
        <div className="space-y-1.5"><Label className="text-xs">Discount Zone</Label><Input type="number" value={discountZone} onChange={e => setDiscountZone(e.target.value)} /></div>
      </div>

      {/* Session */}
      <div className="space-y-1.5"><Label className="text-xs">London Expectation</Label><Textarea value={londonExp} onChange={e => setLondonExp(e.target.value)} rows={2} /></div>
      <div className="space-y-1.5"><Label className="text-xs">NY Expectation</Label><Textarea value={nyExp} onChange={e => setNyExp(e.target.value)} rows={2} /></div>

      {/* CRT */}
      <div className="space-y-1.5"><Label className="text-xs">Likely Purge Time</Label><PillSelect options={purgeTimeOptions} value={purgeTime} onChange={setPurgeTime} /></div>
      <div className="space-y-1.5"><Label className="text-xs">Expected Range</Label><PillSelect options={rangeOptions} value={crtRange} onChange={setCrtRange} /></div>
      <div className="space-y-1.5"><Label className="text-xs">Manipulation Direction</Label><PillSelect options={manipulationOptions} value={crtManipulation} onChange={setCrtManipulation} /></div>
      <div className="space-y-1.5"><Label className="text-xs">CRT Notes</Label><Textarea value={crtNotes} onChange={e => setCrtNotes(e.target.value)} rows={2} /></div>

      {/* Pairs in Focus */}
      <div className="space-y-1.5">
        <Label className="text-xs">Pairs in Focus Today</Label>
        <Input value={pairsInFocus} onChange={e => setPairsInFocus(e.target.value)} placeholder="EUR/USD, GBP/USD, NAS100" />
        <p className="text-[10px] text-muted-foreground">Comma-separated. Used for narrative alignment on dashboard.</p>
      </div>

      {/* Confidence */}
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
        Save Daily Narrative
      </Button>
    </div>
  );
}

// ─── Weekly Form (used inside modal) ───
function WeeklyReviewForm({ narrative, onSaved, onClose }: { narrative: any | null; onSaved: () => void; onClose: () => void }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const weekStart = (() => { const d = new Date(); d.setDate(d.getDate() - d.getDay() + 1); return d.toISOString().split("T")[0]; })();

  const [htfStory, setHtfStory] = useState(narrative?.htf_story || "");
  const [weeklyDraw, setWeeklyDraw] = useState(narrative?.weekly_draw_on_liquidity || "");
  const [bestTradeNotes, setBestTradeNotes] = useState(narrative?.best_trade_notes || "");
  const [worstTradeNotes, setWorstTradeNotes] = useState(narrative?.worst_trade_notes || "");
  const [dominantEmotion, setDominantEmotion] = useState(narrative?.dominant_emotion || "");
  const [emotionsAffected, setEmotionsAffected] = useState(narrative?.emotions_affected === true ? "yes" : narrative?.emotions_affected === false ? "no" : "");
  const [emotionsExplanation, setEmotionsExplanation] = useState(narrative?.emotions_explanation || "");
  const [tiltCount, setTiltCount] = useState(narrative?.tilt_count?.toString() || "0");
  const [tiltDescription, setTiltDescription] = useState(narrative?.tilt_description || "");
  const [improvement1, setImprovement1] = useState(narrative?.improvement_1 || "");
  const [improvement2, setImprovement2] = useState(narrative?.improvement_2 || "");
  const [improvement3, setImprovement3] = useState(narrative?.improvement_3 || "");
  const [focusRules, setFocusRules] = useState(narrative?.focus_rules || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const payload: any = {
      user_id: user!.id,
      week_start: narrative?.week_start || weekStart,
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
    };
    if (narrative) {
      const { error } = await supabase.from("weekly_narratives").update(payload).eq("id", narrative.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
    } else {
      const { error } = await supabase.from("weekly_narratives").insert(payload);
      if (error) { toast.error(error.message); setSaving(false); return; }
    }
    setSaving(false);
    toast.success("Weekly review saved!");
    queryClient.invalidateQueries({ queryKey: ["weekly-narratives"] });
    queryClient.invalidateQueries({ queryKey: ["weekly-count"] });
    onSaved();
    onClose();
  };

  return (
    <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
      <div className="space-y-1.5"><Label className="text-xs">HTF Weekly Story</Label><Textarea value={htfStory} onChange={e => setHtfStory(e.target.value)} rows={3} /></div>
      <div className="space-y-1.5"><Label className="text-xs">Weekly Draw on Liquidity</Label><Input value={weeklyDraw} onChange={e => setWeeklyDraw(e.target.value)} /></div>
      <div className="space-y-1.5"><Label className="text-xs">Best Trade Notes</Label><Textarea value={bestTradeNotes} onChange={e => setBestTradeNotes(e.target.value)} rows={2} /></div>
      <div className="space-y-1.5"><Label className="text-xs">Worst Trade / Mistake</Label><Textarea value={worstTradeNotes} onChange={e => setWorstTradeNotes(e.target.value)} rows={2} /></div>
      <div className="space-y-1.5"><Label className="text-xs">Dominant Emotion</Label><Input value={dominantEmotion} onChange={e => setDominantEmotion(e.target.value)} /></div>
      <div className="space-y-1.5">
        <Label className="text-xs">Emotions Affected Decisions?</Label>
        <div className="flex gap-2">
          {[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }].map((opt) => (
            <button key={opt.value} type="button" onClick={() => setEmotionsAffected(opt.value)}
              className={cn("flex-1 rounded-lg py-2 text-sm font-semibold transition-all", emotionsAffected === opt.value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      {emotionsAffected === "yes" && <Textarea value={emotionsExplanation} onChange={e => setEmotionsExplanation(e.target.value)} placeholder="Explain..." rows={2} />}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label className="text-xs">Tilt Count</Label><Input type="number" value={tiltCount} onChange={e => setTiltCount(e.target.value)} /></div>
        <div className="space-y-1.5"><Label className="text-xs">Tilt Description</Label><Input value={tiltDescription} onChange={e => setTiltDescription(e.target.value)} /></div>
      </div>
      <div className="space-y-1.5"><Label className="text-xs">Improvement 1</Label><Input value={improvement1} onChange={e => setImprovement1(e.target.value)} placeholder="I will specifically improve..." /></div>
      <div className="space-y-1.5"><Label className="text-xs">Improvement 2</Label><Input value={improvement2} onChange={e => setImprovement2(e.target.value)} placeholder="I will specifically improve..." /></div>
      <div className="space-y-1.5"><Label className="text-xs">Improvement 3</Label><Input value={improvement3} onChange={e => setImprovement3(e.target.value)} placeholder="I will specifically improve..." /></div>
      <div className="space-y-1.5"><Label className="text-xs">Rules to Focus On</Label><Textarea value={focusRules} onChange={e => setFocusRules(e.target.value)} rows={2} /></div>

      <Button className="w-full h-11" onClick={handleSave} disabled={saving}>
        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Save Weekly Review
      </Button>
    </div>
  );
}

// ─── Main Narrative Page ───
export default function Narrative() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get("tab") || "daily";
  const [dailyFormOpen, setDailyFormOpen] = useState(false);
  const [weeklyFormOpen, setWeeklyFormOpen] = useState(false);
  const [editingNarrative, setEditingNarrative] = useState<any>(null);
  const [editingWeekly, setEditingWeekly] = useState<any>(null);
  const [expandedDaily, setExpandedDaily] = useState<string | null>(null);
  const [expandedWeekly, setExpandedWeekly] = useState<string | null>(null);

  // Fetch all daily narratives
  const { data: dailyNarratives, isLoading: dailyLoading, refetch: refetchDaily } = useQuery({
    queryKey: ["daily-narratives", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("daily_narratives")
        .select("*")
        .order("narrative_date", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  // Fetch all weekly narratives
  const { data: weeklyNarratives, isLoading: weeklyLoading, refetch: refetchWeekly } = useQuery({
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

  const openDailyEdit = (n: any) => {
    setEditingNarrative(n);
    setDailyFormOpen(true);
  };

  const openWeeklyEdit = (n: any) => {
    setEditingWeekly(n);
    setWeeklyFormOpen(true);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Narrative</h1>
        <p className="text-sm text-muted-foreground">Daily and weekly narrative history</p>
      </div>

      <Tabs defaultValue={defaultTab}>
        <TabsList className="w-full">
          <TabsTrigger value="daily" className="flex-1">Daily</TabsTrigger>
          <TabsTrigger value="weekly" className="flex-1">Weekly</TabsTrigger>
        </TabsList>

        {/* ─── Daily Tab ─── */}
        <TabsContent value="daily" className="mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-muted-foreground">All Daily Narratives</h2>
            <Button size="sm" variant="outline" className="gap-1" onClick={() => { setEditingNarrative(null); setDailyFormOpen(true); }}>
              <Plus className="h-3.5 w-3.5" /> Add Narrative
            </Button>
          </div>

          {dailyLoading ? (
            <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : !dailyNarratives || dailyNarratives.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-16 text-center">
              <p className="text-muted-foreground">No daily narratives yet.</p>
              <Button className="mt-4 gap-2" onClick={() => { setEditingNarrative(null); setDailyFormOpen(true); }}>
                <Plus className="h-4 w-4" /> Build Your First Narrative
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {dailyNarratives.map((n: any) => (
                <Card key={n.id} className="border-border">
                  <CardContent className="p-3">
                    <button onClick={() => setExpandedDaily(expandedDaily === n.id ? null : n.id)} className="flex w-full items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold tabular-nums">{n.narrative_date}</span>
                        {n.htf_bias && (
                          <Badge className={cn("text-[10px]",
                            n.htf_bias === "bullish" ? "bg-profit text-profit-foreground" : n.htf_bias === "bearish" ? "bg-loss text-loss-foreground" : "bg-muted text-muted-foreground"
                          )}>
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
                        <Button size="sm" variant="outline" className="mt-2" onClick={() => openDailyEdit(n)}>Edit</Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ─── Weekly Tab ─── */}
        <TabsContent value="weekly" className="mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-muted-foreground">All Weekly Reviews</h2>
            <Button size="sm" variant="outline" className="gap-1" onClick={() => { setEditingWeekly(null); setWeeklyFormOpen(true); }}>
              <Plus className="h-3.5 w-3.5" /> Add Review
            </Button>
          </div>

          {weeklyLoading ? (
            <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : !weeklyNarratives || weeklyNarratives.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-16 text-center">
              <p className="text-muted-foreground">No weekly reviews yet.</p>
              <Button className="mt-4 gap-2" onClick={() => { setEditingWeekly(null); setWeeklyFormOpen(true); }}>
                <Plus className="h-4 w-4" /> Create Your First Review
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {weeklyNarratives.map((n: any) => (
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
                        <Button size="sm" variant="outline" className="mt-2" onClick={() => openWeeklyEdit(n)}>Edit</Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Daily Narrative Form Dialog */}
      <Dialog open={dailyFormOpen} onOpenChange={setDailyFormOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingNarrative ? "Edit Daily Narrative" : "Build Daily Narrative"}</DialogTitle>
          </DialogHeader>
          <DailyNarrativeForm narrative={editingNarrative} onSaved={refetchDaily} onClose={() => setDailyFormOpen(false)} />
        </DialogContent>
      </Dialog>

      {/* Weekly Review Form Dialog */}
      <Dialog open={weeklyFormOpen} onOpenChange={setWeeklyFormOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingWeekly ? "Edit Weekly Review" : "New Weekly Review"}</DialogTitle>
          </DialogHeader>
          <WeeklyReviewForm narrative={editingWeekly} onSaved={refetchWeekly} onClose={() => setWeeklyFormOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
