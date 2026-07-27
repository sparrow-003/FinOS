import { type Category } from "@/lib/finos-data";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ChartType = "area" | "bar" | "pie" | "line";

export type ChartSpec = {
  type: ChartType;
  title: string;
  data: Record<string, unknown>[];
  xKey?: string;
  yKey?: string;
  dataKey?: string;
  nameKey?: string;
  valueKey?: string;
  colors?: string[];
};

export type MetricSpec = {
  label: string;
  value: string | number;
  change?: number;
  icon?: string;
  format?: "currency" | "percent" | "number";
};

export type TableSpec = {
  title?: string;
  columns: { key: string; label: string; align?: "left" | "right" | "center"; format?: "currency" | "percent" | "number" | "date" | "text" }[];
  rows: Record<string, unknown>[];
  footer?: Record<string, unknown>;
};

export type ActionSpec = {
  label: string;
  /** Route to open, e.g. "/budget" */
  href?: string;
  /** Message to send back into chat when clicked. */
  ask?: string;
  variant?: "primary" | "secondary" | "danger";
  icon?: string;
};

export type AIResponse = {
  text: string;
  charts?: ChartSpec[];
  metrics?: MetricSpec[];
  tables?: TableSpec[];
  actions?: ActionSpec[];
  transactions?: {
    id: string;
    merchant: string;
    amount: number;
    category: Category;
    date: string;
    risk?: number;
  }[];
  diagram?: {
    type: "flow" | "comparison";
    title: string;
    nodes: { id: string; label: string; value?: string; color?: string }[];
    edges?: { from: string; to: string; label?: string }[];
  };
  insight?: {
    type: "tip" | "warning" | "achievement";
    title: string;
    body: string;
  };
};


// ---------------------------------------------------------------------------
// Color palette
// ---------------------------------------------------------------------------

export const CHART_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "hsl(var(--success))",
  "hsl(var(--destructive))",
  "hsl(268 83% 58%)",
  "hsl(36 100% 57%)",
  "hsl(199 100% 40%)",
  "hsl(48 96% 50%)",
];
