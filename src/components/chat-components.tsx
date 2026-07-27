// Rich AI Chat Components — charts, metrics, diagrams, transaction lists
//
// Renders structured AIResponse data into interactive visual components
// that appear inline inside the assistant chat messages.

import { type ReactNode, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  CreditCard,
  Landmark,
  Calendar,
  Sparkles,
  Percent,
  DollarSign,
  Shield,
  AlertTriangle,
  Repeat,
  FileText,
  Sun,
  Briefcase,
  Building2,
  LayoutDashboard,
  type LucideIcon,
} from "lucide-react";
import { AnimatedNumber } from "@/components/finos-ui";
import { currency, riskLevel, categoryColor, type Category } from "@/lib/finos-data";
import type { AIResponse, ChartSpec, MetricSpec, TableSpec, ActionSpec } from "@/lib/chat-engine";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Icon resolver
// ---------------------------------------------------------------------------

const ICON_MAP: Record<string, LucideIcon> = {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  CreditCard,
  Landmark,
  Calendar,
  Sparkles,
  Percent,
  DollarSign,
  Shield,
  AlertTriangle,
  Repeat,
  FileText,
  Sun,
  Briefcase,
  Building2,
};

function resolveIcon(name?: string): LucideIcon | null {
  if (!name) return null;
  return ICON_MAP[name] ?? null;
}

// ---------------------------------------------------------------------------
// MetricCard — animated counter with label and optional change indicator
// ---------------------------------------------------------------------------

export function MetricCard({ label, value, change, format, icon }: MetricSpec) {
  const Icon = resolveIcon(icon);
  const numericValue = typeof value === "string" ? parseFloat(value.replace(/[$,]/g, "")) : value;
  const isNumber = typeof value === "number" || !isNaN(numericValue);

  return (
    <div className="p-4 bg-card border border-border rounded-xl shadow-card min-w-[140px] flex-1">
      <div className="flex items-center gap-2 mb-2">
        {Icon && (
          <div className="size-7 rounded-lg bg-primary/10 grid place-items-center shrink-0">
            <Icon className="size-3.5 text-primary" />
          </div>
        )}
        <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground truncate">
          {label}
        </span>
      </div>
      <div className="text-xl font-bold font-display tabular-nums leading-none">
        {isNumber ? (
          <AnimatedNumber
            value={typeof value === "string" ? numericValue : value}
            format={(n) => {
              if (format === "currency") return currency(n, { compact: true });
              if (format === "percent") return `${Math.round(n)}%`;
              if (format === "number") return n.toLocaleString();
              return typeof value === "string" ? value : n.toLocaleString();
            }}
          />
        ) : (
          <span>{value}</span>
        )}
      </div>
      {typeof change === "number" && change !== 0 && (
        <div
          className={cn(
            "mt-1.5 flex items-center gap-1 text-[11px] font-medium",
            change > 0 ? "text-success" : "text-destructive",
          )}
        >
          {change > 0 ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
          {format === "currency"
            ? currency(Math.abs(change), { compact: true })
            : `${Math.abs(change)}${format === "percent" ? "%" : ""}`}
          <span className="text-muted-foreground font-normal">vs last month</span>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ChartRenderer — renders a ChartSpec into the correct Recharts component
// ---------------------------------------------------------------------------

function ChartTooltipContent({
  active,
  payload,
  label,
  formatter,
}: {
  active?: boolean;
  payload?: { name?: string; dataKey?: string; value: number; color: string }[];
  label?: string;
  formatter?: (v: number) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border/50 bg-background px-3 py-2 text-xs shadow-lg">
      <p className="font-medium mb-1">{label}</p>
      {payload.map((entry, i: number) => (
        <div key={i} className="flex items-center gap-2">
          <span className="size-2 rounded-full" style={{ background: entry.color }} />
          <span className="text-muted-foreground">{entry.name || entry.dataKey}:</span>
          <span className="font-semibold tabular-nums">
            {formatter
              ? formatter(entry.value)
              : typeof entry.value === "number"
                ? currency(entry.value)
                : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function ChartRenderer({ spec }: { spec: ChartSpec }) {
  const { type, title, data, xKey, yKey, dataKey, nameKey, valueKey, colors } = spec;

  switch (type) {
    case "area":
      return (
        <div className="w-full">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient
                    id={`grad-${title.replace(/\s/g, "")}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor={colors?.[0] ?? "hsl(var(--primary))"}
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="100%"
                      stopColor={colors?.[0] ?? "hsl(var(--primary))"}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey={xKey ?? "month"}
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(n: number) => `$${(n / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  content={
                    <ChartTooltipContent
                      formatter={(v: number) => currency(v, { compact: true })}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey={dataKey ?? "value"}
                  stroke={colors?.[0] ?? "hsl(var(--primary))"}
                  strokeWidth={2}
                  fill={`url(#grad-${title.replace(/\s/g, "")})`}
                />
                {data[0]?.Projected !== undefined && (
                  <Area
                    type="monotone"
                    dataKey="Projected"
                    stroke={colors?.[1] ?? "hsl(var(--accent))"}
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    fill="none"
                  />
                )}
                {data[0]?.income !== undefined && data[0]?.expense !== undefined && (
                  <>
                    <Area
                      type="monotone"
                      dataKey="income"
                      stroke="hsl(var(--success))"
                      strokeWidth={2}
                      fill="none"
                    />
                    <Area
                      type="monotone"
                      dataKey="expense"
                      stroke="hsl(var(--destructive))"
                      strokeWidth={2}
                      fill="none"
                    />
                  </>
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      );

    case "bar":
      return (
        <div className="w-full">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis
                  dataKey={xKey ?? "category"}
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(n: number) => `$${(n / 1000).toFixed(1)}k`}
                />
                <Tooltip content={<ChartTooltipContent formatter={(v: number) => currency(v)} />} />
                {data[0]?.budget !== undefined && data[0]?.spent !== undefined ? (
                  <>
                    <Bar
                      dataKey="budget"
                      fill="hsl(var(--primary))"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={32}
                      name="Budget"
                    />
                    <Bar
                      dataKey="spent"
                      fill="hsl(var(--accent))"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={32}
                      name="Spent"
                    />
                  </>
                ) : data[0]?.income !== undefined ? (
                  <>
                    <Bar
                      dataKey="income"
                      fill="hsl(var(--success))"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={32}
                      name="Income"
                    />
                    <Bar
                      dataKey="expense"
                      fill="hsl(var(--destructive))"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={32}
                      name="Expense"
                    />
                  </>
                ) : data[0]?.score !== undefined ? (
                  <Bar
                    dataKey="score"
                    fill="hsl(var(--primary))"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={48}
                    label={{
                      position: "top",
                      fontSize: 11,
                      formatter: (v: number) => `${Math.round(v)}`,
                    }}
                  />
                ) : (
                  <Bar
                    dataKey={yKey ?? "amount"}
                    fill="hsl(var(--primary))"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  >
                    {data.map((entry, index) => (
                      <Cell
                        key={index}
                        fill={colors?.[index % (colors?.length ?? 1)] ?? "hsl(var(--primary))"}
                      />
                    ))}
                  </Bar>
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      );

    case "pie":
      return (
        <div className="w-full flex justify-center">
          <div className="h-56 w-full max-w-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  nameKey={nameKey ?? "name"}
                  dataKey={valueKey ?? "value"}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={85}
                  paddingAngle={2}
                  strokeWidth={0}
                  animationBegin={200}
                >
                  {data.map((entry, index: number) => {
                    const e = entry as Record<string, unknown>;
                    return (
                      <Cell
                        key={index}
                        fill={
                          colors?.[index % (colors?.length ?? 1)] ??
                          (e.color as string) ??
                          `hsl(${index * 45}, 70%, 50%)`
                        }
                      />
                    );
                  })}
                </Pie>
                <Tooltip content={<ChartTooltipContent formatter={(v: number) => currency(v)} />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col justify-center gap-1.5 text-xs ml-2">
            {data.map((entry, i: number) => {
              const e = entry as Record<string, unknown>;
              return (
                <div key={i} className="flex items-center gap-2">
                  <span
                    className="size-2.5 rounded-sm shrink-0"
                    style={{
                      background: colors?.[i % (colors?.length ?? 1)] ?? (e.color as string),
                    }}
                  />
                  <span className="text-muted-foreground truncate max-w-[100px]">
                    {e[nameKey ?? "name"] as string}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );

    case "line":
      return (
        <div className="w-full">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey={xKey ?? "month"}
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(n: number) => `$${(n / 1000).toFixed(0)}k`}
                />
                <Tooltip content={<ChartTooltipContent formatter={(v: number) => currency(v)} />} />
                <Line
                  type="monotone"
                  dataKey={dataKey ?? "value"}
                  stroke={colors?.[0] ?? "hsl(var(--primary))"}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: colors?.[0] ?? "hsl(var(--primary))", strokeWidth: 0 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      );

    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// ChartCard — wraps a ChartSpec in a styled card with title
// ---------------------------------------------------------------------------

export function ChartCard({ spec }: { spec: ChartSpec }) {
  return (
    <div className="w-full p-4 bg-card/50 border border-border rounded-xl mt-3">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
        {spec.title}
      </p>
      <ChartRenderer spec={spec} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// MetricRow — horizontal row of MetricCards for dashboards
// ---------------------------------------------------------------------------

export function MetricRow({ metrics }: { metrics: MetricSpec[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
      {metrics.map((m, i) => (
        <MetricCard key={i} {...m} />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// TransactionList — compact transaction list with risk indicators
// ---------------------------------------------------------------------------

export function TransactionList({
  transactions,
}: {
  transactions: NonNullable<AIResponse["transactions"]>;
}) {
  return (
    <div className="w-full mt-3 border border-border rounded-xl overflow-hidden">
      <div className="divide-y divide-border max-h-64 overflow-y-auto">
        {transactions.map((t) => (
          <div
            key={t.id}
            className="px-4 py-2.5 flex items-center gap-3 hover:bg-muted/30 transition-colors"
          >
            <div
              className="size-8 rounded-lg grid place-items-center text-xs font-bold shrink-0"
              style={{
                background: `${categoryColor(t.category)}20`,
                color: categoryColor(t.category),
              }}
            >
              {t.merchant.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate flex items-center gap-2">
                {t.merchant}
                {t.risk && t.risk >= 40 && (
                  <span
                    className={cn(
                      "text-[9px] px-1.5 py-0.5 rounded-full font-semibold",
                      t.risk >= 70
                        ? "bg-destructive/10 text-destructive"
                        : "bg-accent/15 text-accent-foreground",
                    )}
                  >
                    {t.risk >= 70 ? "HIGH" : "MED"}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-muted-foreground capitalize">
                {t.category} · {new Date(t.date).toLocaleDateString()}
              </div>
            </div>
            <div
              className={cn(
                "text-sm font-semibold tabular-nums shrink-0",
                t.amount > 0 ? "text-success" : "",
              )}
            >
              {currency(t.amount)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// DiagramRenderer — SVG-based flow/comparison diagrams
// ---------------------------------------------------------------------------

function FlowDiagram({
  nodes,
  edges,
}: {
  nodes: { id: string; label: string; value?: string; color?: string }[];
  edges?: { from: string; to: string; label?: string }[];
}) {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const cols = 4;
  const rows = Math.ceil(nodes.length / cols);

  return (
    <div className="relative">
      <div className="grid grid-cols-4 gap-3">
        {nodes.map((node, i) => {
          const col = i % cols;
          const row = Math.floor(i / cols);
          return (
            <div
              key={node.id}
              className="relative p-3 rounded-xl border bg-card/80 text-center transition-all hover:shadow-md"
              style={{ borderColor: node.color ?? "hsl(var(--border))" }}
            >
              <div
                className="w-full h-1 rounded-full mb-2"
                style={{ background: node.color ?? "hsl(var(--primary))" }}
              />
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                {node.label}
              </p>
              {node.value && (
                <p className="text-sm font-bold font-display tabular-nums mt-1">{node.value}</p>
              )}
              {/* Arrow indicator */}
              {col < cols - 1 && (
                <div className="hidden sm:block absolute -right-[7px] top-1/2 -translate-y-1/2 z-10">
                  <svg width="14" height="14" viewBox="0 0 14 14" className="text-muted-foreground">
                    <path d="M14 7L8 1v4H0v4h8v4l6-6z" fill="currentColor" />
                  </svg>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {edges && edges.length > 0 && (
        <div className="mt-3 pt-3 border-t border-border">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">
            Flows
          </p>
          <div className="flex flex-wrap gap-2">
            {edges.map((e, i) => {
              const fromNode = nodeMap.get(e.from);
              const toNode = nodeMap.get(e.to);
              return (
                <div
                  key={i}
                  className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg bg-muted/50"
                >
                  <span className="font-medium">{fromNode?.label ?? e.from}</span>
                  <svg className="size-3 text-muted-foreground" viewBox="0 0 12 12">
                    <path d="M12 6L7 2v3H0v2h7v3l5-4z" fill="currentColor" />
                  </svg>
                  <span className="font-medium">{toNode?.label ?? e.to}</span>
                  {e.label && <span className="text-muted-foreground ml-1">({e.label})</span>}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function DiagramView({ diagram }: { diagram: NonNullable<AIResponse["diagram"]> }) {
  return (
    <div className="w-full mt-3 p-4 bg-card/50 border border-border rounded-xl">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
        {diagram.title}
      </p>
      {diagram.type === "flow" ? (
        <FlowDiagram nodes={diagram.nodes} edges={diagram.edges} />
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {diagram.nodes.map((node) => (
            <div
              key={node.id}
              className="p-3 rounded-xl border bg-card/80 text-center"
              style={{ borderColor: node.color ?? "hsl(var(--border))" }}
            >
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                {node.label}
              </p>
              {node.value && (
                <p className="text-lg font-bold font-display tabular-nums mt-1">{node.value}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// FinancialInsight — styled insight card with icon
// ---------------------------------------------------------------------------

export function FinancialInsight({ insight }: { insight: NonNullable<AIResponse["insight"]> }) {
  const config = {
    tip: {
      icon: Sparkles,
      gradient: "from-primary/10 via-accent/5 to-transparent",
      border: "border-primary/20",
      iconBg: "gradient-primary",
      iconColor: "text-primary-foreground",
    },
    warning: {
      icon: AlertTriangle,
      gradient: "from-destructive/10 via-accent/5 to-transparent",
      border: "border-destructive/20",
      iconBg: "bg-destructive/15",
      iconColor: "text-destructive",
    },
    achievement: {
      icon: Sparkles,
      gradient: "from-success/10 via-primary/5 to-transparent",
      border: "border-success/20",
      iconBg: "bg-success/15",
      iconColor: "text-success",
    },
  };

  const c = config[insight.type];
  const Icon = c.icon;

  return (
    <div
      className={`w-full mt-3 p-4 rounded-xl bg-gradient-to-br ${c.gradient} border ${c.border}`}
    >
      <div className="flex items-start gap-3">
        <div className={`size-9 rounded-xl ${c.iconBg} grid place-items-center shrink-0`}>
          <Icon className={`size-4 ${c.iconColor}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold mb-1">{insight.title}</p>
          <p className="text-xs text-muted-foreground">{insight.body}</p>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Full response renderer — renders an entire AIResponse inline
// ---------------------------------------------------------------------------

export function AIResponseRenderer({ response }: { response: AIResponse }) {
  return (
    <div className="space-y-1">
      {/* Text content with basic markdown */}
      <div className="prose-custom text-sm leading-relaxed">
        {response.text.split("\n").map((line, i) => {
          if (!line.trim()) return <br key={i} />;

          // Headers
          if (line.startsWith("### ")) {
            return (
              <h3 key={i} className="text-sm font-bold font-display mt-3 mb-1.5">
                {line.slice(4)}
              </h3>
            );
          }
          if (line.startsWith("## ")) {
            return (
              <h2 key={i} className="text-base font-bold font-display mt-3 mb-1.5">
                {line.slice(3)}
              </h2>
            );
          }
          if (line.startsWith("# ")) {
            return (
              <h1 key={i} className="text-lg font-bold font-display mt-3 mb-2">
                {line.slice(2)}
              </h1>
            );
          }

          // Table rows
          if (line.startsWith("| ") && line.endsWith(" |")) {
            const cells = line
              .split("|")
              .filter(Boolean)
              .map((c) => c.trim());
            const isHeader = line.includes("---");
            if (isHeader) return null;
            return (
              <div
                key={i}
                className="flex gap-4 py-1 text-xs border-b border-border/50 last:border-0"
              >
                {cells.map((cell, ci) => (
                  <span
                    key={ci}
                    className={ci === 0 ? "font-semibold min-w-[120px]" : "text-muted-foreground"}
                  >
                    {cell
                      .replace(/\*\*/g, "")
                      .replace(/✅|⚠️|📊/g, "")
                      .trim()}
                  </span>
                ))}
              </div>
            );
          }

          // Unordered list items
          if (line.match(/^[\d]+\.\s/)) {
            return (
              <div key={i} className="flex items-start gap-2 py-0.5 text-sm">
                <span className="text-muted-foreground shrink-0 mt-0.5">•</span>
                <span>{renderInline(line.replace(/^\d+\.\s/, ""))}</span>
              </div>
            );
          }
          if (line.match(/^[-*]\s/)) {
            return (
              <div key={i} className="flex items-start gap-2 py-0.5 text-sm">
                <span className="text-muted-foreground shrink-0 mt-0.5">•</span>
                <span>{renderInline(line.slice(2))}</span>
              </div>
            );
          }

          // Normal paragraph
          return (
            <p key={i} className="py-0.5 text-sm">
              {renderInline(line)}
            </p>
          );
        })}
      </div>

      {/* Metrics grid */}
      {response.metrics && response.metrics.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
          {response.metrics.map((m, i) => (
            <MetricCard key={i} {...m} />
          ))}
        </div>
      )}

      {/* Charts */}
      {response.charts && response.charts.length > 0 && (
        <>
          {response.charts.length > 1 && (
            <div className="flex items-center gap-2 text-xs text-slate-400 border-b border-slate-700 pb-1 mb-1">
              <LayoutDashboard className="w-3.5 h-3.5" />
              Dashboard ({response.charts.length} charts)
            </div>
          )}
          <div className={response.charts.length > 1 ? "grid grid-cols-1 md:grid-cols-2 gap-4 mt-2" : undefined}>
            {response.charts.map((spec, i) => (
              <ChartCard key={i} spec={spec} />
            ))}
          </div>
        </>
      )}

      {/* Transactions table */}
      {response.transactions && <TransactionList transactions={response.transactions} />}

      {/* Rich tables */}
      {response.tables && response.tables.length > 0 && (
        <div className="space-y-3 mt-2">
          {response.tables.map((t, i) => <TableCard key={i} spec={t} />)}
        </div>
      )}

      {/* Diagram */}
      {response.diagram && <DiagramView diagram={response.diagram} />}

      {/* Insight card */}
      {response.insight && <FinancialInsight insight={response.insight} />}

      {/* Action buttons */}
      {response.actions && response.actions.length > 0 && (
        <ActionRow actions={response.actions} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Table + Action renderers
// ---------------------------------------------------------------------------

function formatCell(value: unknown, format?: string): string {
  if (value == null || value === "") return "—";
  if (format === "currency" && typeof value === "number") return currency(value);
  if (format === "percent" && typeof value === "number") return `${(value * (Math.abs(value) <= 1 ? 100 : 1)).toFixed(1)}%`;
  if (format === "number" && typeof value === "number") return value.toLocaleString();
  if (format === "date") {
    const d = new Date(String(value));
    return isNaN(d.getTime()) ? String(value) : d.toLocaleDateString();
  }
  return String(value);
}

export function TableCard({ spec }: { spec: TableSpec }) {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden shadow-card">
      {spec.title && (
        <div className="px-3 py-2 border-b border-border text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
          {spec.title}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-muted/40">
              {spec.columns.map((c) => (
                <th
                  key={c.key}
                  className={cn(
                    "px-3 py-2 font-semibold text-muted-foreground whitespace-nowrap",
                    c.align === "right" ? "text-right" : c.align === "center" ? "text-center" : "text-left",
                  )}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {spec.rows.map((row, ri) => (
              <tr key={ri} className="border-t border-border/60 hover:bg-muted/20 transition-colors">
                {spec.columns.map((c) => (
                  <td
                    key={c.key}
                    className={cn(
                      "px-3 py-2 whitespace-nowrap",
                      c.align === "right" ? "text-right tabular-nums" : c.align === "center" ? "text-center" : "text-left",
                    )}
                  >
                    {formatCell(row[c.key], c.format)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {spec.footer && (
            <tfoot>
              <tr className="border-t-2 border-border bg-muted/30 font-semibold">
                {spec.columns.map((c) => (
                  <td
                    key={c.key}
                    className={cn(
                      "px-3 py-2 whitespace-nowrap",
                      c.align === "right" ? "text-right tabular-nums" : c.align === "center" ? "text-center" : "text-left",
                    )}
                  >
                    {formatCell(spec.footer?.[c.key], c.format)}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}

export function ActionRow({ actions }: { actions: ActionSpec[] }) {
  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {actions.map((a, i) => {
        const cls = a.variant === "danger"
          ? "bg-destructive/10 text-destructive border-destructive/30 hover:bg-destructive hover:text-destructive-foreground"
          : a.variant === "secondary"
          ? "bg-muted text-foreground border-border hover:bg-muted/70"
          : "bg-primary text-primary-foreground border-primary hover:opacity-90";
        const base = "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all";
        if (a.href) {
          return <a key={i} href={a.href} className={cn(base, cls)}>{a.label}</a>;
        }
        return (
          <button
            key={i}
            className={cn(base, cls)}
            onClick={() => {
              const evt = new CustomEvent("finos:chat:ask", { detail: a.ask ?? a.label });
              window.dispatchEvent(evt);
            }}
          >
            {a.label}
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Inline markdown renderer (bold, italic, code)
// ---------------------------------------------------------------------------

function renderInline(text: string): ReactNode {
  // Check for markdown patterns
  const parts: ReactNode[] = [];
  const remaining = text;
  let idx = 0;

  const regex = /(\*\*[^*]+\*\*)|(\*[^*]+\*)|(`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(remaining)) !== null) {
    // Add text before match
    if (match.index > lastIndex) {
      parts.push(remaining.slice(lastIndex, match.index));
    }

    if (match[1]) {
      // Bold **text**
      parts.push(
        <strong key={idx++} className="font-semibold">
          {match[1].slice(2, -2)}
        </strong>,
      );
    } else if (match[2]) {
      // Italic *text*
      parts.push(<em key={idx++}>{match[2].slice(1, -1)}</em>);
    } else if (match[3]) {
      // Code `text`
      parts.push(
        <code key={idx++} className="px-1.5 py-0.5 rounded bg-muted text-[11px] font-mono">
          {match[3].slice(1, -1)}
        </code>,
      );
    }

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < remaining.length) {
    parts.push(remaining.slice(lastIndex));
  }

  return parts.length > 0 ? parts : text;
}

export function ChatMarkdown({ children }: { children: string }) {
  return (
    <div className="prose prose-invert prose-sm max-w-none [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-border [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:bg-muted [&_th]:font-semibold [&_td]:border [&_td]:border-border [&_td]:px-3 [&_td]:py-2 [&_h1]:text-lg [&_h1]:font-bold [&_h1]:font-display [&_h1]:tracking-tight [&_h2]:text-base [&_h2]:font-bold [&_h2]:font-display [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:mt-3 [&_h3]:mb-1 [&_ul]:list-disc [&_ul]:ml-5 [&_ol]:list-decimal [&_ol]:ml-5 [&_li]:mb-0.5 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-muted [&_code]:text-[11px] [&_code]:font-mono [&_pre]:bg-muted [&_pre]:p-3 [&_pre]:rounded-xl [&_pre]:overflow-x-auto [&_pre]:text-xs [&_p]:leading-relaxed [&_hr]:border-border [&_blockquote]:border-l-2 [&_blockquote]:border-primary/50 [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground [&_blockquote]:italic]">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
