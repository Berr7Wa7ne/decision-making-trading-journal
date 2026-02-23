import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { Loader2, Star } from "lucide-react";

const biasOptions = [
  { value: "bullish", label: "Bullish", color: "bg-profit text-profit-foreground" },
  { value: "bearish", label: "Bearish", color: "bg-loss text-loss-foreground" },
  { value: "neutral", label: "Neutral", color: "bg-muted text-foreground" },
];

const htfTimeframes = ["Monthly", "Weekly", "Daily", "4H"];
const purgeTimeOptions = ["London Open", "NY Open", "London Close", "Asian", "Other"];
const rangeOptions = ["Tight", "Normal", "Expanded"];
const manipulationOptions = ["Upward sweep", "Downward sweep", "Uncertain"];

export default function Narrative() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split("T")[0];

  // Daily narrative state
  const [htfBias, setHtfBias] = useState("");
  const [htfNarrative, setHtfNarrative] = useState("");
  const [drawOnLiquidity, setDrawOnLiquidity] = useState("");
  const [timeframesReviewed, setTimeframesReviewed] = useState<string[]>([]);
  const [extLiqAbove, setExtLiqAbove] = useState("");
  const [extLiqBelow, setExtLiqBelow] = useState("");
  const [internalLiquidity, setInternalLiquidity] = useState("");
  const [premiumZone, setPremiumZone] = useState("");
  const [discountZone, setDiscountZone] = useState("");
  const [londonExp, setLondonExp] = useState("");
  const [nyExp, setNyExp] = useState("");
  const [purgeTime, setPurgeTime] = useState("");
  const [crtRange, setCrtRange] = useState("");
  const [crtManipulation, setCrtManipulation] = useState("");
  const [crtNotes, setCrtNotes] = useState("");
  const [confidence, setConfidence] = useState(0);

  // Weekly state
  const [htfStory, setHtfStory] = useState("");
  const [weeklyDraw, setWeeklyDraw] = useState("");
  const [bestTradeNotes, setBestTradeNotes] = useState("");
  const [worstTradeNotes, setWorstTradeNotes] = useState("");
  const [dominantEmotion, setDominantEmotion] = useState("");
  const [emotionsAffected, setEmotionsAffected] = useState("");
  const [emotionsExplanation, setEmotionsExplanation] = useState("");
  const [tiltCount, setTiltCount] = useState("0");
  const [tiltDescription, setTiltDescription] = useState("");
  const [improvement1, setImprovement1] = useState("");
  const [improvement2, setImprovement2] = useState("");
  const [improvement3, setImprovement3] = useState("");
  const [focusRules, setFocusRules] = useState("");

  // Fetch daily narrative
  const { data: dailyNarrative, isLoading: dailyLoading } = useQuery({
    queryKey: ["daily-narrative", user?.id, today],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("daily_narratives")
        .select("*")
        .eq("narrative_date", today)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  // Populate daily fields
  useEffect(() => {
    if (dailyNarrative) {
      setHtfBias(dailyNarrative.htf_bias || "");
      setHtfNarrative(dailyNarrative.htf_narrative || "");
      setDrawOnLiquidity(dailyNarrative.draw_on_liquidity || "");
      setTimeframesReviewed((dailyNarrative.timeframes_reviewed as string[]) || []);
      setExtLiqAbove(dailyNarrative.ext_liq_above?.toString() || "");
      setExtLiqBelow(dailyNarrative.ext_liq_below?.toString() || "");
      setInternalLiquidity(dailyNarrative.internal_liquidity || "");
      setPremiumZone(dailyNarrative.premium_zone?.toString() || "");
      setDiscountZone(dailyNarrative.discount_zone?.toString() || "");
      setLondonExp(dailyNarrative.london_expectations || "");
      setNyExp(dailyNarrative.newyork_expectations || "");
      setPurgeTime(dailyNarrative.likely_purge_time || "");
      setCrtRange(dailyNarrative.crt_range || "");
      setCrtManipulation(dailyNarrative.crt_manipulation_dir || "");
      setCrtNotes(dailyNarrative.crt_expectations || "");
      setConfidence(dailyNarrative.confidence || 0);
    }
  }, [dailyNarrative]);

  // Fetch weekly narrative
  const weekStart = (() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay() + 1);
    return d.toISOString().split("T")[0];
  })();

  const { data: weeklyNarrative } = useQuery({
    queryKey: ["weekly-narrative", user?.id, weekStart],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("weekly_narratives")
        .select("*")
        .eq("week_start", weekStart)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (weeklyNarrative) {
      setHtfStory(weeklyNarrative.htf_story || "");
      setWeeklyDraw(weeklyNarrative.weekly_draw_on_liquidity || "");
      setBestTradeNotes(weeklyNarrative.best_trade_notes || "");
      setWorstTradeNotes(weeklyNarrative.worst_trade_notes || "");
      setDominantEmotion(weeklyNarrative.dominant_emotion || "");
      setEmotionsAffected(weeklyNarrative.emotions_affected === true ? "yes" : weeklyNarrative.emotions_affected === false ? "no" : "");
      setEmotionsExplanation(weeklyNarrative.emotions_explanation || "");
      setTiltCount(weeklyNarrative.tilt_count?.toString() || "0");
      setTiltDescription(weeklyNarrative.tilt_description || "");
      setImprovement1(weeklyNarrative.improvement_1 || "");
      setImprovement2(weeklyNarrative.improvement_2 || "");
      setImprovement3(weeklyNarrative.improvement_3 || "");
      setFocusRules(weeklyNarrative.focus_rules || "");
    }
  }, [weeklyNarrative]);

  const saveDailyMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        user_id: user!.id,
        narrative_date: today,
        htf_bias: htfBias || null,
        htf_narrative: htfNarrative || null,
        draw_on_liquidity: drawOnLiquidity || null,
        timeframes_reviewed: timeframesReviewed,
        ext_liq_above: extLiqAbove ? parseFloat(extLiqAbove) : null,
        ext_liq_below: extLiqBelow ? parseFloat(extLiqBelow) : null,
        internal_liquidity: internalLiquidity || null,
        premium_discount_zones: premiumZone && discountZone ? `${premiumZone} / ${discountZone}` : null,
        premium_zone: premiumZone ? parseFloat(premiumZone) : null,
        discount_zone: discountZone ? parseFloat(discountZone) : null,
        london_expectations: londonExp || null,
        newyork_expectations: nyExp || null,
        likely_purge_time: purgeTime || null,
        crt_range: crtRange || null,
        crt_manipulation_dir: crtManipulation || null,
        crt_expectations: crtNotes || null,
        confidence: confidence || null,
      };
      if (dailyNarrative) {
        const { error } = await supabase.from("daily_narratives").update(payload).eq("id", dailyNarrative.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("daily_narratives").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["daily-narrative"] });
      queryClient.invalidateQueries({ queryKey: ["daily-narrative-today"] });
      toast.success("Daily narrative saved!");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const saveWeeklyMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        user_id: user!.id,
        week_start: weekStart,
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
      if (weeklyNarrative) {
        const { error } = await supabase.from("weekly_narratives").update(payload).eq("id", weeklyNarrative.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("weekly_narratives").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["weekly-narrative"] });
      toast.success("Weekly review saved!");
    },
    onError: (err: any) => toast.error(err.message),
  });

  function PillSelect({ options, value, onChange, colorMap }: { options: string[]; value: string; onChange: (v: string) => void; colorMap?: Record<string, string> }) {
    return (
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
              value === opt
                ? colorMap?.[opt] || "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-accent"
            )}
          >
            {opt}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Narrative</h1>
        <p className="text-sm text-muted-foreground">Build your daily and weekly market narrative</p>
      </div>

      <Tabs defaultValue="daily">
        <TabsList className="w-full">
          <TabsTrigger value="daily" className="flex-1">Daily</TabsTrigger>
          <TabsTrigger value="weekly" className="flex-1">Weekly</TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="mt-4 space-y-4">
          {dailyLoading ? (
            <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : (
            <>
              {/* HTF Narrative */}
              <Card className="border-border">
                <CardHeader className="pb-3"><CardTitle className="text-base">HTF Narrative</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Directional Bias</Label>
                    <div className="flex gap-2">
                      {biasOptions.map((b) => (
                        <button
                          key={b.value}
                          type="button"
                          onClick={() => setHtfBias(b.value)}
                          className={cn(
                            "flex-1 rounded-lg py-2.5 text-sm font-semibold transition-all",
                            htfBias === b.value ? b.color : "bg-muted text-muted-foreground hover:bg-accent"
                          )}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Where is price drawing to today?</Label>
                    <Textarea value={htfNarrative} onChange={e => setHtfNarrative(e.target.value)} rows={3} />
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
                          <Checkbox
                            checked={timeframesReviewed.includes(tf)}
                            onCheckedChange={(checked) =>
                              setTimeframesReviewed(
                                checked ? [...timeframesReviewed, tf] : timeframesReviewed.filter((t) => t !== tf)
                              )
                            }
                          />
                          {tf}
                        </label>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Key Levels */}
              <Card className="border-border">
                <CardHeader className="pb-3"><CardTitle className="text-base">Key Levels</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs">External Liq. Above</Label>
                      <Input type="number" value={extLiqAbove} onChange={e => setExtLiqAbove(e.target.value)} placeholder="Price" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">External Liq. Below</Label>
                      <Input type="number" value={extLiqBelow} onChange={e => setExtLiqBelow(e.target.value)} placeholder="Price" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Internal Liquidity / FVGs</Label>
                    <Input value={internalLiquidity} onChange={e => setInternalLiquidity(e.target.value)} placeholder="e.g. FVG at 1.0880" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Premium Zone</Label>
                      <Input type="number" value={premiumZone} onChange={e => setPremiumZone(e.target.value)} placeholder="Upper bound" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Discount Zone</Label>
                      <Input type="number" value={discountZone} onChange={e => setDiscountZone(e.target.value)} placeholder="Lower bound" />
                    </div>
                  </div>
                  {premiumZone && discountZone && (
                    <div className="rounded-lg bg-muted p-2 text-center text-xs text-muted-foreground">
                      Equilibrium: {((parseFloat(premiumZone) + parseFloat(discountZone)) / 2).toFixed(4)}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Session Expectations */}
              <Card className="border-border">
                <CardHeader className="pb-3"><CardTitle className="text-base">Session Expectations</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">London</Label>
                    <Textarea value={londonExp} onChange={e => setLondonExp(e.target.value)} placeholder="What do you expect London to do?" rows={2} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">New York</Label>
                    <Textarea value={nyExp} onChange={e => setNyExp(e.target.value)} placeholder="What do you expect NY to do?" rows={2} />
                  </div>
                </CardContent>
              </Card>

              {/* CRT Expectations */}
              <Card className="border-border">
                <CardHeader className="pb-3"><CardTitle className="text-base">CRT Expectations</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Likely Purge Time</Label>
                    <PillSelect options={purgeTimeOptions} value={purgeTime} onChange={setPurgeTime} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Expected Range</Label>
                    <PillSelect options={rangeOptions} value={crtRange} onChange={setCrtRange} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Likely Manipulation Direction</Label>
                    <PillSelect options={manipulationOptions} value={crtManipulation} onChange={setCrtManipulation} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">CRT Notes</Label>
                    <Textarea value={crtNotes} onChange={e => setCrtNotes(e.target.value)} rows={2} />
                  </div>
                </CardContent>
              </Card>

              {/* Confidence */}
              <Card className="border-border">
                <CardHeader className="pb-3"><CardTitle className="text-base">Confidence Rating</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setConfidence(star)}
                        className="p-1 transition-transform hover:scale-110"
                      >
                        <Star
                          className={cn("h-7 w-7", star <= confidence ? "fill-warning text-warning" : "text-muted-foreground")}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-sm text-muted-foreground">{confidence > 0 ? `${confidence}/5` : ""}</span>
                  </div>
                </CardContent>
              </Card>

              <Button
                className="w-full h-12"
                onClick={() => saveDailyMutation.mutate()}
                disabled={saveDailyMutation.isPending}
              >
                {saveDailyMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Daily Narrative
              </Button>
            </>
          )}
        </TabsContent>

        <TabsContent value="weekly" className="mt-4 space-y-4">
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">HTF Weekly Story</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Textarea value={htfStory} onChange={e => setHtfStory(e.target.value)} placeholder="What is the HTF narrative this week?" rows={3} />
              <div className="space-y-1.5">
                <Label className="text-xs">Weekly Draw on Liquidity</Label>
                <Input value={weeklyDraw} onChange={e => setWeeklyDraw(e.target.value)} placeholder="Directional target" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Best Trade This Week</CardTitle></CardHeader>
            <CardContent>
              <Textarea value={bestTradeNotes} onChange={e => setBestTradeNotes(e.target.value)} placeholder="What made it your best?" rows={3} />
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Worst Trade / Biggest Mistake</CardTitle></CardHeader>
            <CardContent>
              <Textarea value={worstTradeNotes} onChange={e => setWorstTradeNotes(e.target.value)} placeholder="What pattern did this mistake reveal?" rows={3} />
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Psychological Review</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Dominant Emotion This Week</Label>
                <Input value={dominantEmotion} onChange={e => setDominantEmotion(e.target.value)} placeholder="e.g. Calm, Anxious, Focused" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Did Emotions Affect Decisions?</Label>
                <div className="flex gap-2">
                  {[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setEmotionsAffected(opt.value)}
                      className={cn(
                        "flex-1 rounded-lg py-2 text-sm font-semibold transition-all",
                        emotionsAffected === opt.value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              {emotionsAffected === "yes" && (
                <Textarea value={emotionsExplanation} onChange={e => setEmotionsExplanation(e.target.value)} placeholder="Explain how..." rows={2} />
              )}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Tilt Events</Label>
                  <Input type="number" value={tiltCount} onChange={e => setTiltCount(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Tilt Description</Label>
                  <Input value={tiltDescription} onChange={e => setTiltDescription(e.target.value)} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Action Plan for Next Week</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Improvement 1</Label>
                <Input value={improvement1} onChange={e => setImprovement1(e.target.value)} placeholder="I will specifically improve..." />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Improvement 2</Label>
                <Input value={improvement2} onChange={e => setImprovement2(e.target.value)} placeholder="I will specifically improve..." />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Improvement 3</Label>
                <Input value={improvement3} onChange={e => setImprovement3(e.target.value)} placeholder="I will specifically improve..." />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Rules to Focus On</Label>
                <Textarea value={focusRules} onChange={e => setFocusRules(e.target.value)} placeholder="Rules to follow next week..." rows={2} />
              </div>
            </CardContent>
          </Card>

          <Button
            className="w-full h-12"
            onClick={() => saveWeeklyMutation.mutate()}
            disabled={saveWeeklyMutation.isPending}
          >
            {saveWeeklyMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Weekly Review
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}
