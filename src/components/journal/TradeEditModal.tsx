import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { TradeFormContent, STEPS, type TradeFormData } from "@/pages/NewTrade";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface TradeEditModalProps {
  trade: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}

function formatModalTitle(trade: any): string {
  if (!trade) return "";
  const d = new Date(trade.trade_date + "T00:00:00");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${trade.pair} · ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function tradeToFormData(trade: any): TradeFormData {
  return {
    pair: trade.pair?.toLowerCase() || "",
    session: trade.session?.toLowerCase() || "",
    tradeDate: trade.trade_date || "",
    tradeTime: trade.trade_time || "",
    direction: trade.direction || "",
    strategy: trade.strategy?.toLowerCase() || "",
    entryType: trade.entry_type?.toLowerCase() || "",
    narrativeStrength: trade.narrative_strength || "",
    linkedToNarrative: trade.linked_to_narrative === true ? "yes" : trade.linked_to_narrative === false ? "no" : "",
    htfBias: trade.htf_bias_respected === true ? "yes" : trade.htf_bias_respected === false ? "no" : "",
    accountSize: trade.account_size?.toString() || "10000",
    riskPercent: trade.risk_percent?.toString() || "1",
    stopLoss: trade.stop_loss_pips?.toString() || "",
    result: trade.result?.toLowerCase() || "",
    resultR: trade.result_r?.toString() || "",
    pnl: trade.pnl?.toString() || "",
    validSetup: trade.valid_setup === true ? "yes" : trade.valid_setup === false ? "no" : "",
    followedPlan: trade.followed_plan === true ? "yes" : trade.followed_plan === false ? "no" : "",
    entryQuality: trade.entry_quality?.toLowerCase() || "",
    entryQualityNotes: trade.entry_quality_notes || "",
    exitQuality: trade.exit_quality?.toLowerCase() || "",
    exitQualityNotes: trade.exit_quality_notes || "",
    emotionBefore: trade.emotion_before?.toLowerCase() || "",
    emotionDuring: trade.emotion_during?.toLowerCase() || "",
    notes: trade.notes || "",
  };
}

export function TradeEditModal({ trade, open, onOpenChange, onSaved }: TradeEditModalProps) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<TradeFormData>({} as TradeFormData);
  const [saving, setSaving] = useState(false);

  // Reset form when trade changes or modal opens
  useEffect(() => {
    if (trade && open) {
      setData(tradeToFormData(trade));
      setStep(0);
    }
  }, [trade, open]);

  const handleSave = async () => {
    if (!trade) return;
    setSaving(true);
    const dollarRisk = (parseFloat(data.accountSize || "0") * parseFloat(data.riskPercent || "0")) / 100;
    const positionSize = data.stopLoss ? (dollarRisk / parseFloat(data.stopLoss)).toFixed(2) : null;
    const computedPnl = data.resultR ? (parseFloat(data.resultR) * dollarRisk).toFixed(2) : "";
    const finalPnl = data.pnl || computedPnl;

    const { error } = await supabase.from("trades").update({
      pair: data.pair, session: data.session, trade_date: data.tradeDate, trade_time: data.tradeTime || null,
      direction: data.direction, strategy: data.strategy, entry_type: data.entryType || null,
      narrative_strength: data.narrativeStrength || null,
      htf_bias_respected: data.htfBias ? data.htfBias === "yes" : null,
      linked_to_narrative: data.linkedToNarrative ? data.linkedToNarrative === "yes" : null,
      account_size: parseFloat(data.accountSize), risk_percent: parseFloat(data.riskPercent),
      stop_loss_pips: data.stopLoss ? parseFloat(data.stopLoss) : null,
      position_size: positionSize ? parseFloat(positionSize) : null,
      dollar_risk: dollarRisk || null,
      result: data.result || null, result_r: data.resultR ? parseFloat(data.resultR) : null,
      pnl: finalPnl ? parseFloat(finalPnl) : null,
      valid_setup: data.validSetup ? data.validSetup === "yes" : null,
      followed_plan: data.followedPlan ? data.followedPlan === "yes" : null,
      entry_quality: data.entryQuality || null, entry_quality_notes: data.entryQualityNotes || null,
      exit_quality: data.exitQuality || null, exit_quality_notes: data.exitQualityNotes || null,
      emotion_before: data.emotionBefore || null, emotion_during: data.emotionDuring || null,
      notes: data.notes || null,
    }).eq("id", trade.id);

    setSaving(false);
    if (error) {
      toast.error("Failed to save: " + error.message);
    } else {
      toast.success("Trade updated.");
      onSaved();
    }
  };

  const handleOpenChange = (o: boolean) => {
    if (!o) {
      setData({} as TradeFormData);
      setStep(0);
    }
    onOpenChange(o);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{formatModalTitle(trade)}</DialogTitle>
        </DialogHeader>
        {trade && data.pair && (
          <div className="space-y-4">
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
                  Save Changes
                </Button>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
