import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const MISSED_DRAFT_KEY = "dq_missed_trade_draft";

const pairs = ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD", "USD/CAD", "NZD/USD", "EUR/GBP", "GBP/JPY", "XAU/USD", "NAS100", "US30", "SPX500"];
const sessions = ["London", "New York", "Asian", "Other"];
const strategies = ["CRT", "SMC", "Supply & Demand", "Breakout", "Reversal", "Pullback", "Custom"];
const skipReasons = ["Fear", "Not at screen", "Rule-based skip", "Indecision", "Overleveraged", "Setup not confirmed", "Other"];
const outcomes = ["Setup won", "Setup lost", "No move", "Still playing out", "Unsure"];

function PillSelector({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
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
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-accent"
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

export default function MissedTrade() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);

  // Restore draft from localStorage on mount
  const savedDraft = (() => {
    try {
      const raw = localStorage.getItem(MISSED_DRAFT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const [pair, setPair] = useState(savedDraft?.pair || "");
  const [session, setSession] = useState(savedDraft?.session || "");
  const [strategy, setStrategy] = useState(savedDraft?.strategy || "");
  const [missedReason, setMissedReason] = useState(savedDraft?.missedReason || "");
  const [missedOutcome, setMissedOutcome] = useState(savedDraft?.missedOutcome || "");
  const [notes, setNotes] = useState(savedDraft?.notes || "");
  const [missedReasonNotes, setMissedReasonNotes] = useState(savedDraft?.missedReasonNotes || "");

  // Save draft to localStorage whenever any field changes
  useEffect(() => {
    const draft = { pair, session, strategy, missedReason, missedOutcome, notes, missedReasonNotes };
    localStorage.setItem(MISSED_DRAFT_KEY, JSON.stringify(draft));
  }, [pair, session, strategy, missedReason, missedOutcome, notes, missedReasonNotes]);

  const handleSave = async () => {
    if (!pair || !session || !strategy) {
      toast.error("Please fill in pair, session, and setup type.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("trades").insert({
      user_id: user!.id,
      pair,
      session,
      direction: "buy", // placeholder — not relevant for missed
      strategy,
      is_missed: true,
      missed_reason: missedReason || null,
      missed_outcome: missedOutcome || null,
      notes: [notes, missedReasonNotes ? `Skip reason: ${missedReasonNotes}` : ""].filter(Boolean).join("\n") || null,
      trade_date: new Date().toISOString().split("T")[0],
    });
    setSaving(false);
    if (error) {
      console.error("[MissedTrade] save error:", error);
      toast.error("Failed to save. Please try again.");
    } else {
      // Clear draft on successful save
      localStorage.removeItem(MISSED_DRAFT_KEY);
      toast.success("Missed trade logged.");
      navigate("/journal");
    }
  };

  const hasDraft = pair || session || strategy || missedReason || missedOutcome || notes || missedReasonNotes;

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-4 md:p-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">Missed Trade</h1>
          <p className="text-sm text-muted-foreground">Log a setup you didn't take</p>
        </div>
        {hasDraft && (
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem(MISSED_DRAFT_KEY);
              setPair("");
              setSession("");
              setStrategy("");
              setMissedReason("");
              setMissedOutcome("");
              setNotes("");
              setMissedReasonNotes("");
            }}
            className="text-xs text-muted-foreground hover:text-destructive transition-colors"
          >
            Clear draft
          </button>
        )}
      </div>

      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Setup Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Pair</Label>
            <PillSelector options={pairs} value={pair} onChange={setPair} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Session</Label>
            <PillSelector options={sessions} value={session} onChange={setSession} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Setup Type</Label>
            <PillSelector options={strategies} value={strategy} onChange={setStrategy} />
          </div>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Reflection</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Why did you skip it?</Label>
            <PillSelector options={skipReasons} value={missedReason} onChange={setMissedReason} />
          </div>
          {missedReason === "other" && (
            <div className="space-y-1.5">
              <Textarea
                value={missedReasonNotes}
                onChange={(e) => setMissedReasonNotes(e.target.value)}
                placeholder="Describe why you skipped this setup..."
                rows={3}
                className="min-h-0"
              />
            </div>
          )}
          <div className="space-y-1.5">
            <Label className="text-xs">What happened after?</Label>
            <PillSelector options={outcomes} value={missedOutcome} onChange={setMissedOutcome} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Notes (optional)</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. I saw the setup forming on GBPUSD during London open — clean CRT with a sweep of Asian lows — but hesitated because I had already taken two trades earlier. In hindsight the setup was valid and would have hit TP. Next time I need to trust the structure if it meets my criteria regardless of earlier results."
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      <Button className="w-full h-12 text-base font-semibold" onClick={handleSave} disabled={saving}>
        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Save Missed Trade
      </Button>
    </div>
  );
}