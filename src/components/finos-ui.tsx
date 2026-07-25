import { useEffect, useRef, useState, type ReactNode } from "react";
import { riskLevel } from "@/lib/finos-data";

// Smoothly animates a numeric value from previous → next.
export function AnimatedNumber({
  value,
  format = (n) => n.toLocaleString(),
  duration = 700,
  className,
}: {
  value: number;
  format?: (n: number) => string;
  duration?: number;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);
  const from = useRef(value);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    const start = performance.now();
    const startVal = from.current;
    const delta = value - startVal;
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(startVal + delta * eased);
      if (p < 1) raf.current = requestAnimationFrame(step);
      else from.current = value;
    };
    raf.current = requestAnimationFrame(step);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [value, duration]);

  return <span className={className}>{format(display)}</span>;
}

export function RiskBadge({ risk }: { risk: number }) {
  const level = riskLevel(risk);
  const map: Record<string, string> = {
    high:   "bg-destructive/10 text-destructive ring-destructive/20",
    medium: "bg-accent/15 text-accent-foreground ring-accent/25",
    low:    "bg-primary/10 text-primary ring-primary/20",
    safe:   "bg-muted text-muted-foreground ring-border",
  };
  const label = {
    high: "High Risk", medium: "Anomalous", low: "Review", safe: "Verified",
  }[level] ?? "Verified";
  return (
    <span
      className={
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-semibold ring-1 " +
        map[level]
      }
    >
      {level === "high" && <span className="size-1.5 rounded-full bg-destructive animate-pulse" />}
      {label}
    </span>
  );
}

export function StatCard({
  label,
  value,
  sub,
  icon,
  tone = "primary",
  bar,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
  tone?: "primary" | "accent" | "success" | "muted";
  bar?: number;
}) {
  const toneMap = {
    primary: "from-primary/10 to-primary/5 text-primary",
    accent:  "from-accent/15 to-accent/5 text-accent-foreground",
    success: "from-success/15 to-success/5 text-success",
    muted:   "from-muted to-muted/50 text-muted-foreground",
  };
  return (
    <div className="p-5 bg-card border border-border rounded-xl shadow-card hover-lift">
      <div className="flex items-start justify-between mb-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {label}
        </p>
        {icon && (
          <div className={`size-9 rounded-lg bg-gradient-to-br ${toneMap[tone]} grid place-items-center`}>
            {icon}
          </div>
        )}
      </div>
      <p className="text-2xl font-bold font-display tabular-nums leading-none">{value}</p>
      {typeof bar === "number" && (
        <div className="mt-4 h-1 w-full bg-muted rounded-full overflow-hidden">
          <div
            className="h-full gradient-primary rounded-full transition-all duration-700"
            style={{ width: `${Math.max(3, Math.min(100, bar * 100))}%` }}
          />
        </div>
      )}
      {sub && <p className="mt-2 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  right,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-6 mb-6">
      <div>
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-widest text-primary mb-2">
            {eyebrow}
          </p>
        )}
        <h1 className="text-3xl font-bold font-display tracking-tight text-balance">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-sm text-muted-foreground max-w-2xl text-pretty">
            {description}
          </p>
        )}
      </div>
      {right}
    </div>
  );
}
