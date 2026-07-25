import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { LineChart, Plus, X } from "lucide-react";
import {
  SCENARIOS, currency, forecast, healthScore, runwayMonths, totalLiquidity,
} from "@/lib/finos-data";
import { AnimatedNumber, SectionHeading, StatCard } from "@/components/finos-ui";

export const Route = createFileRoute("/twin")({
  component: TwinPage,
  head: () => ({
    meta: [
      { title: "Financial Twin · SOICA finOS" },
      { name: "description", content: "What-if scenario simulator: hire, delay, raise pricing — see runway impact live." },
      { property: "og:title", content: "Financial Twin · SOICA finOS" },
      { property: "og:description", content: "Model every big financial decision before you make it." },
    ],
  }),
});

function TwinPage() {
  const [active, setActive] = useState<Set<string>>(new Set(["delay-q3"]));

  const combinedDelta = useMemo(() => {
    return SCENARIOS.filter((s) => active.has(s.id)).reduce((sum, s) => sum + s.monthlyDelta, 0);
  }, [active]);

  const chartData = useMemo(() => forecast(combinedDelta), [combinedDelta]);
  const rw = runwayMonths(combinedDelta);
  const baselineRw = runwayMonths(0);
  const rwDelta = rw - baselineRw;

  const toggle = (id: string) =>
    setActive((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });

  return (
    <div className="max-w-7xl mx-auto px-8 py-10">
      <SectionHeading
        eyebrow="Financial Twin"
        title="Simulate every decision before you make it."
        description="Stack scenarios to see combined impact. Every number recomputes deterministically."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <StatCard
          label="Projected Runway"
          tone="primary"
          value={<><AnimatedNumber value={rw} format={(n) => n.toFixed(1)} /> <span className="text-base text-muted-foreground font-medium">mo</span></>}
          sub={
            <span className={rwDelta >= 0 ? "text-success font-semibold" : "text-destructive font-semibold"}>
              {rwDelta >= 0 ? "+" : ""}{rwDelta.toFixed(1)} mo vs baseline
            </span>
          }
          bar={Math.min(1, rw / 24)}
          icon={<LineChart className="size-4" />}
        />
        <StatCard
          label="Monthly Cash Impact"
          tone={combinedDelta >= 0 ? "success" : "accent"}
          value={<AnimatedNumber value={combinedDelta} format={(n) => currency(n, { sign: true })} />}
          sub={`${active.size} scenarios active`}
        />
        <StatCard
          label="Health Score"
          tone="primary"
          value={<AnimatedNumber value={healthScore()} format={(n) => Math.round(n).toString()} />}
          sub={`Liquidity ${currency(totalLiquidity(), { compact: true })}`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scenario builder */}
        <div className="lg:col-span-1 bg-card border border-border rounded-2xl shadow-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold font-display flex items-center gap-2">
              <Plus className="size-4 text-primary" /> Scenarios
            </h3>
            <button
              onClick={() => setActive(new Set())}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Clear all
            </button>
          </div>
          <div className="space-y-2">
            {SCENARIOS.map((s) => {
              const on = active.has(s.id);
              return (
                <button
                  key={s.id}
                  onClick={() => toggle(s.id)}
                  className={
                    "w-full text-left p-4 rounded-xl border transition-all duration-200 " +
                    (on
                      ? "border-primary bg-primary/5 shadow-glow"
                      : "border-border hover:border-primary/40 hover:-translate-y-0.5")
                  }
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">{s.label}</p>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{s.description}</p>
                    </div>
                    <div className="shrink-0">
                      <span
                        className={
                          "px-2 py-1 rounded-md text-[10px] font-mono font-bold tabular-nums " +
                          (s.monthlyDelta >= 0
                            ? "bg-success/15 text-success"
                            : "bg-destructive/10 text-destructive")
                        }
                      >
                        {s.monthlyDelta >= 0 ? "+" : "−"}${Math.abs(s.monthlyDelta / 1000).toFixed(1)}k/mo
                      </span>
                    </div>
                  </div>
                  {on && (
                    <div className="mt-3 pt-3 border-t border-primary/15 flex items-center justify-between text-xs">
                      <span className="text-primary font-semibold">Applied</span>
                      <X className="size-3 text-muted-foreground" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Chart */}
        <div className="lg:col-span-2 bg-card border border-border rounded-2xl shadow-card overflow-hidden">
          <div className="p-6 pb-2">
            <h3 className="font-semibold font-display">Runway Projection</h3>
            <p className="text-xs text-muted-foreground mt-1">Solid = actual · Dashed = projected under selected scenarios</p>
          </div>
          <div className="h-96 px-2 pb-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 20, right: 20, bottom: 8, left: 0 }}>
                <defs>
                  <linearGradient id="twinActual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(199 100% 40%)" stopOpacity={0.32} />
                    <stop offset="100%" stopColor="hsl(199 100% 40%)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="twinProj" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(36 100% 57%)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(36 100% 57%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="hsl(240 6% 90% / 0.6)" vertical={false} />
                <XAxis dataKey="m" axisLine={false} tickLine={false} tick={{ fill: "hsl(240 5% 46%)", fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "hsl(240 5% 46%)", fontSize: 11 }} tickFormatter={(v) => `$${v}k`} width={56} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(0 0% 100%)",
                    border: "1px solid hsl(240 6% 90%)",
                    borderRadius: 10, fontSize: 12,
                  }}
                  formatter={(v) => [v == null ? "—" : `$${v}k`, ""]}
                />
                <Area type="monotone" dataKey="actual" stroke="hsl(199 100% 40%)" strokeWidth={2.5} fill="url(#twinActual)" connectNulls={false} />
                <Area type="monotone" dataKey="projected" stroke="hsl(36 100% 57%)" strokeWidth={2.5} strokeDasharray="6 4" fill="url(#twinProj)" connectNulls={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
