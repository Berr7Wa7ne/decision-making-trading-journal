import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, ScrollText, CalendarDays } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";

interface LogbookSectionProps {
  tradeCount: number;
  narrativeCount: number;
  weeklyCount: number;
}

export function LogbookSection({ tradeCount, narrativeCount, weeklyCount }: LogbookSectionProps) {
  const navigate = useNavigate();

  const items = [
    {
      icon: BookOpen,
      label: "Past Trades",
      count: `${tradeCount} trades`,
      route: "/journal",
    },
    {
      icon: ScrollText,
      label: "Daily Narratives",
      count: `${narrativeCount} narratives`,
      route: "/narrative?tab=daily&scroll=history",
    },
    {
      icon: CalendarDays,
      label: "Weekly Reviews",
      count: `${weeklyCount} reviews`,
      route: "/narrative?tab=weekly&scroll=history",
    },
  ];

  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Logbook</h2>
      <div className="grid grid-cols-3 gap-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Card
              key={item.label}
              className="cursor-pointer border-border transition-all hover:scale-[1.02] hover:border-primary/30"
              onClick={() => navigate(item.route)}
            >
              <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
                <Icon className="h-5 w-5 text-muted-foreground" />
                <span className="text-xs font-semibold">{item.label}</span>
                <Badge variant="secondary" className="text-[10px]">{item.count}</Badge>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
