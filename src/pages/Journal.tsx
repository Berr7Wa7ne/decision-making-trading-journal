import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Journal() {
  const navigate = useNavigate();

  return (
    <div className="relative mx-auto max-w-4xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Journal</h1>
        <p className="text-sm text-muted-foreground">Your trade log</p>
      </div>

      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-16 text-center">
        <p className="text-muted-foreground">No trades recorded yet.</p>
        <p className="mt-1 text-sm text-muted-foreground">Start logging your trades to build your journal.</p>
        <Button className="mt-4 gap-2" onClick={() => navigate("/journal/new")}>
          <Plus className="h-4 w-4" />
          Add First Trade
        </Button>
      </div>

      {/* Floating action button on mobile */}
      <Button
        size="icon"
        className="fixed bottom-20 right-4 z-40 h-14 w-14 rounded-full shadow-lg md:bottom-6"
        onClick={() => navigate("/journal/new")}
      >
        <Plus className="h-6 w-6" />
      </Button>
    </div>
  );
}
