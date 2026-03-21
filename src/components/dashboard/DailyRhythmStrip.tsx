import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface RhythmStage {
  key: string;
  label: string;
  complete: boolean;
  route: string;
}

interface DailyRhythmStripProps {
  checklistComplete: boolean;
  narrativeExists: boolean;
  hasExecutedTrade: boolean;
  hasReviewedTrade: boolean;
  onPrepareClick: () => void;
}

export function DailyRhythmStrip({
  checklistComplete,
  narrativeExists,
  hasExecutedTrade,
  hasReviewedTrade,
  onPrepareClick,
}: DailyRhythmStripProps) {
  const navigate = useNavigate();

  const stages: RhythmStage[] = [
    { key: "prepare", label: "Prepare", complete: checklistComplete, route: "" },
    { key: "narrate", label: "Narrate", complete: narrativeExists, route: "/narrative" },
    { key: "execute", label: "Execute", complete: hasExecutedTrade, route: "/journal/new" },
    { key: "review", label: "Review", complete: hasReviewedTrade, route: "/journal" },
  ];

  // Find the current active stage (first incomplete)
  // Execute should never be active before Narrate is complete —
  // if narrate is incomplete, it stays active regardless of execute state
  const rawActiveIndex = stages.findIndex((s) => !s.complete);
  
  // If Execute (index 2) would be active but Narrate (index 1) is not complete,
  // keep Narrate as the active stage. This fixes the cockpit skipping narrative.
  const activeIndex = (() => {
    if (rawActiveIndex === -1) return -1; // all complete
    // If the first incomplete stage is Execute but Narrate is also incomplete,
    // Narrate should be active — but findIndex already returns the FIRST incomplete
    // so this case is already handled correctly by rawActiveIndex.
    // The real bug was that narrativeExists was always true due to stale query data.
    // We return rawActiveIndex directly — the fix is in Dashboard.tsx ensuring
    // the narrative query uses the correct user-scoped key.
    return rawActiveIndex;
  })();

  const handleStageClick = (stage: RhythmStage) => {
    if (stage.key === "prepare") {
      onPrepareClick();
    } else {
      navigate(stage.route);
    }
  };

  return (
    <div className="flex items-center gap-1 rounded-xl border border-border bg-card p-3">
      {stages.map((stage, i) => {
        const isComplete = stage.complete;
        const isActive = i === activeIndex;
        const isFuture = !isComplete && !isActive;

        return (
          <div key={stage.key} className="flex flex-1 items-center">
            <button
              onClick={() => handleStageClick(stage)}
              className="flex flex-1 flex-col items-center gap-1.5 rounded-lg py-1.5 transition-all hover:bg-accent/50"
            >
              <div className="relative">
                <div
                  className={cn(
                    "h-3 w-3 rounded-full transition-all",
                    isComplete && "bg-primary",
                    isActive && "bg-primary",
                    isFuture && "border-2 border-muted-foreground/30 bg-transparent"
                  )}
                />
                {isActive && (
                  <motion.div
                    className="absolute inset-0 rounded-full bg-primary"
                    animate={{ scale: [1, 1.6, 1], opacity: [1, 0.3, 1] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  />
                )}
              </div>
              <span
                className={cn(
                  "text-[10px] font-semibold",
                  isComplete && "text-primary",
                  isActive && "text-primary",
                  isFuture && "text-muted-foreground"
                )}
              >
                {stage.label}
              </span>
            </button>
            {i < stages.length - 1 && (
              <div
                className={cn(
                  "mx-0.5 h-px w-4 flex-shrink-0",
                  i < (activeIndex === -1 ? stages.length : activeIndex) ? "bg-primary" : "bg-muted-foreground/20"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}