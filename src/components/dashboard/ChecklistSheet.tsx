import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const DEFAULT_ITEMS = [
  "I have reviewed the HTF chart (Daily / 4H)",
  "I have identified the current draw on liquidity",
  "I know today's premium and discount zones",
  "I have noted key external and internal liquidity levels",
  "I have built my session expectations (London / NY)",
  "I am in the correct emotional state to trade",
  "My risk is pre-defined and I will not deviate",
];

interface ChecklistSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  checklist: any | null;
  onSaved: () => void;
}

function ChecklistContent({ checklist, onSaved, onClose }: { checklist: any | null; onSaved: () => void; onClose: () => void }) {
  const { user } = useAuth();
  const [items, setItems] = useState<{ label: string; checked: boolean }[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (checklist?.items && Array.isArray(checklist.items)) {
      setItems(checklist.items as { label: string; checked: boolean }[]);
    } else {
      setItems(DEFAULT_ITEMS.map((label) => ({ label, checked: false })));
    }
  }, [checklist]);

  const checkedCount = items.filter((i) => i.checked).length;
  const allChecked = items.length > 0 && checkedCount === items.length;
  const progress = items.length > 0 ? (checkedCount / items.length) * 100 : 0;

  const toggleItem = (index: number) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, checked: !item.checked } : item)));
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const today = new Date().toISOString().split("T")[0];
    const allDone = items.every((i) => i.checked);
    const status = allDone ? "completed" : items.some((i) => i.checked) ? "in_progress" : "not_started";
    const payload = {
      user_id: user.id,
      checklist_date: today,
      items: items as any,
      status,
      completed_at: allDone ? new Date().toISOString() : null,
    };
    if (checklist) {
      await supabase.from("checklists").update(payload).eq("id", checklist.id);
    } else {
      await supabase.from("checklists").insert(payload);
    }
    setSaving(false);
    toast.success("Checklist saved");
    onSaved();
    if (allDone) onClose();
  };

  return (
    <div className="space-y-4 p-4">
      {/* Progress bar */}
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all", allChecked ? "bg-profit" : "bg-primary")}
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground">{checkedCount} of {items.length} completed</p>

      <div className="space-y-3">
        {items.map((item, i) => (
          <label key={i} className="flex items-start gap-3 cursor-pointer">
            <Checkbox
              checked={item.checked}
              onCheckedChange={() => toggleItem(i)}
              className="mt-0.5"
            />
            <span className={cn("text-sm", item.checked && "line-through text-muted-foreground")}>{item.label}</span>
          </label>
        ))}
      </div>

      <Button className="w-full h-11" onClick={handleSave} disabled={saving}>
        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {allChecked ? "Complete Checklist ✓" : "Save Progress"}
      </Button>
    </div>
  );
}

export function ChecklistSheet({ open, onOpenChange, checklist, onSaved }: ChecklistSheetProps) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Pre-Trade Checklist</DrawerTitle>
          </DrawerHeader>
          <ChecklistContent checklist={checklist} onSaved={onSaved} onClose={() => onOpenChange(false)} />
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Pre-Trade Checklist</DialogTitle>
        </DialogHeader>
        <ChecklistContent checklist={checklist} onSaved={onSaved} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
