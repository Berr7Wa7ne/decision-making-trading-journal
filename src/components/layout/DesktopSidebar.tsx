import { LayoutDashboard, BookOpen, ScrollText, BarChart3, Calculator, Settings, TrendingUp } from "lucide-react";
import { NavLink } from "@/components/NavLink";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/journal", icon: BookOpen, label: "Journal" },
  { to: "/narrative", icon: ScrollText, label: "Narrative" },
  { to: "/analytics", icon: BarChart3, label: "Analytics" },
  { to: "/calculator", icon: Calculator, label: "Calculator" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

export function DesktopSidebar() {
  return (
    <aside className="hidden md:flex md:w-60 md:flex-col md:border-r md:border-border md:bg-card">
      <div className="flex items-center gap-2 border-b border-border px-5 py-4">
        <TrendingUp className="h-6 w-6 text-primary" />
        <span className="text-lg font-bold tracking-tight">TradeJournal</span>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            activeClassName="bg-accent text-foreground"
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
