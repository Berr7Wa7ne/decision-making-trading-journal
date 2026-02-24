import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

export function QuickActions() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close desktop dropdown on outside click
  useEffect(() => {
    if (!open || isMobile) return;
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open, isMobile]);

  const handlePrimaryClick = () => {
    navigate("/journal/new");
  };

  const handleChevronClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpen(!open);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="flex">
        <Button size="lg" className="h-14 flex-1 gap-2 rounded-r-none" onClick={handlePrimaryClick}>
          <Plus className="h-5 w-5" />
          Log New Trade
        </Button>
        <Button size="lg" className="h-14 w-12 rounded-l-none border-l border-primary-foreground/20 px-0" onClick={handleChevronClick}>
          <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
        </Button>
      </div>

      {/* Desktop dropdown */}
      {!isMobile && (
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full z-50 mt-1 w-56 rounded-lg border border-border bg-card p-1 shadow-lg"
            >
              <button
                onClick={() => { setOpen(false); navigate("/journal/new"); }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent transition-colors"
              >
                Log Taken Trade
              </button>
              <button
                onClick={() => { setOpen(false); navigate("/journal/missed"); }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent transition-colors"
              >
                Log Missed Trade
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Mobile drawer */}
      {isMobile && (
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Log Trade</DrawerTitle>
            </DrawerHeader>
            <div className="space-y-1 p-4 pt-0">
              <button
                onClick={() => { setOpen(false); navigate("/journal/new"); }}
                className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium hover:bg-accent transition-colors"
              >
                Log Taken Trade
              </button>
              <button
                onClick={() => { setOpen(false); navigate("/journal/missed"); }}
                className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium hover:bg-accent transition-colors"
              >
                Log Missed Trade
              </button>
            </div>
          </DrawerContent>
        </Drawer>
      )}
    </div>
  );
}
