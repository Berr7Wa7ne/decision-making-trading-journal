import { useState, useEffect, useCallback, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollText, Star, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface NarrativeCardProps {
  narrative: any | null;
  onUpdate: () => void;
}

function InlineEdit({
  value,
  field,
  narrativeId,
  onSaved,
  placeholder,
}: {
  value: string;
  field: string;
  narrativeId: string;
  onSaved: () => void;
  placeholder?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(value || "");
  const [saved, setSaved] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { setText(value || ""); }, [value]);

  const save = useCallback(async (val: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      await supabase.from("daily_narratives").update({ [field]: val || null }).eq("id", narrativeId);
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
      onSaved();
    }, 800);
  }, [field, narrativeId, onSaved]);

  if (!editing) {
    return (
      <span
        onClick={() => setEditing(true)}
        className="cursor-pointer border-b border-transparent text-sm transition-all hover:border-muted-foreground/30"
      >
        {value || <span className="text-muted-foreground italic">{placeholder || "Click to edit"}</span>}
      </span>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Input
        value={text}
        autoFocus
        onChange={(e) => {
          setText(e.target.value);
          save(e.target.value);
        }}
        onBlur={() => setEditing(false)}
        className="h-7 text-sm"
        placeholder={placeholder}
      />
      <AnimatePresence>
        {saved && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-0.5 text-xs text-profit whitespace-nowrap"
          >
            <Check className="h-3 w-3" /> Saved
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

export function NarrativeCard({ narrative, onUpdate }: NarrativeCardProps) {
  const navigate = useNavigate();

  if (!narrative) {
    return (
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <ScrollText className="h-4 w-4" />
            Daily Narrative
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">No narrative yet</span>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => navigate("/narrative")}>
              Build Narrative
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const stars = narrative.confidence || 0;

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <ScrollText className="h-4 w-4" />
          Daily Narrative
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Bias */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground w-20 shrink-0">Bias</span>
          {narrative.htf_bias && (
            <Badge
              className={cn(
                narrative.htf_bias === "bullish" ? "bg-profit text-profit-foreground"
                  : narrative.htf_bias === "bearish" ? "bg-loss text-loss-foreground"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {narrative.htf_bias.charAt(0).toUpperCase() + narrative.htf_bias.slice(1)}
            </Badge>
          )}
        </div>

        {/* Draw on Liquidity */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground w-20 shrink-0">Draw</span>
          <InlineEdit
            value={narrative.draw_on_liquidity || ""}
            field="draw_on_liquidity"
            narrativeId={narrative.id}
            onSaved={onUpdate}
            placeholder="Draw on liquidity"
          />
        </div>

        {/* London */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground w-20 shrink-0">London</span>
          <InlineEdit
            value={narrative.london_expectations || ""}
            field="london_expectations"
            narrativeId={narrative.id}
            onSaved={onUpdate}
            placeholder="London expectation"
          />
        </div>

        {/* NY */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground w-20 shrink-0">NY</span>
          <InlineEdit
            value={narrative.newyork_expectations || ""}
            field="newyork_expectations"
            narrativeId={narrative.id}
            onSaved={onUpdate}
            placeholder="NY expectation"
          />
        </div>

        {/* Confidence */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground w-20 shrink-0">Confidence</span>
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={cn("h-4 w-4", s <= stars ? "fill-warning text-warning" : "text-muted-foreground/30")}
              />
            ))}
          </div>
        </div>

        {/* Pairs in Focus */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground w-20 shrink-0">Focus</span>
          <div className="flex flex-wrap gap-1">
            {(narrative.pairs_in_focus as string[] || []).length > 0
              ? (narrative.pairs_in_focus as string[]).map((p: string) => (
                  <Badge key={p} variant="outline" className="text-[10px]">{p}</Badge>
                ))
              : <span className="text-xs text-muted-foreground italic">No pairs set</span>
            }
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
