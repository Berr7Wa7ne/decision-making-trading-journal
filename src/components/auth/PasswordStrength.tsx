import { cn } from "@/lib/utils";
import { Check, Minus } from "lucide-react";

const checks = [
  { label: "Minimum 8 characters", test: (p: string) => p.length >= 8 },
  { label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { label: "One number", test: (p: string) => /\d/.test(p) },
  { label: "One special character", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

export function getPasswordStrength(password: string): number {
  return checks.filter((c) => c.test(password)).length;
}

const strengthLabels = ["", "Weak", "Fair", "Strong", "Very Strong"];
const strengthColors = ["", "bg-loss", "bg-warning", "bg-profit", "bg-primary"];

export function PasswordStrengthBar({ password }: { password: string }) {
  const score = getPasswordStrength(password);
  if (!password) return null;

  return (
    <div className="space-y-1.5">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-all",
              i <= score ? strengthColors[score] : "bg-muted"
            )}
          />
        ))}
      </div>
      <p className={cn("text-xs", score <= 1 ? "text-loss" : score === 2 ? "text-warning" : score === 3 ? "text-profit" : "text-primary")}>
        {strengthLabels[score]}
      </p>
    </div>
  );
}

export function PasswordChecklist({ password }: { password: string }) {
  if (!password) return null;
  return (
    <ul className="space-y-1">
      {checks.map((c) => {
        const met = c.test(password);
        return (
          <li key={c.label} className="flex items-center gap-2 text-xs">
            {met ? (
              <Check className="h-3.5 w-3.5 text-profit" />
            ) : (
              <Minus className="h-3.5 w-3.5 text-muted-foreground" />
            )}
            <span className={met ? "text-profit" : "text-muted-foreground"}>{c.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
