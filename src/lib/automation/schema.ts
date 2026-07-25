// The automation catalog — one source of truth for every dropdown, every chat
// tool argument, and the evaluation engine.
//
// Rules and workflows used to be free text ("amount > 200"), so the UI had to
// re-parse its own sentences and nothing could actually run. Everything is now
// a typed structure: a field, an operator, a value of a known kind, and an
// action with declared parameters. Add an entry here and the builder dropdown,
// the AI tool schema and the engine all pick it up.

// ---------------------------------------------------------------------------
// Value kinds — tell the UI which input to render and the engine how to coerce
// ---------------------------------------------------------------------------

export type ValueKind =
  | "money"      // currency input, stored as a number
  | "number"
  | "percent"
  | "text"
  | "category"   // select, options come from live data
  | "merchant"
  | "account"
  | "goal"
  | "dayOfWeek"
  | "dayOfMonth"
  | "severity"
  | "none";      // operator takes no value (isTrue / isFalse)

export type ParamSpec = {
  key: string;
  label: string;
  kind: ValueKind;
  required?: boolean;
  min?: number;
  max?: number;
  default?: string | number;
  options?: string[];
  hint?: string;
};

export const DAYS_OF_WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const SEVERITIES = ["info", "warning", "critical"];

// ---------------------------------------------------------------------------
// Condition fields and operators
// ---------------------------------------------------------------------------

export type FieldKey =
  | "amount" | "merchant" | "category" | "risk" | "account"
  | "dayOfWeek" | "hour" | "isSubscription" | "isIncome";

export type OperatorKey =
  | "gt" | "gte" | "lt" | "lte" | "eq" | "neq"
  | "contains" | "startsWith" | "between" | "isTrue" | "isFalse";

export const OPERATORS: Record<OperatorKey, { label: string; arity: 0 | 1 | 2 }> = {
  gt: { label: "is more than", arity: 1 },
  gte: { label: "is at least", arity: 1 },
  lt: { label: "is less than", arity: 1 },
  lte: { label: "is at most", arity: 1 },
  eq: { label: "is", arity: 1 },
  neq: { label: "is not", arity: 1 },
  contains: { label: "contains", arity: 1 },
  startsWith: { label: "starts with", arity: 1 },
  between: { label: "is between", arity: 2 },
  isTrue: { label: "is true", arity: 0 },
  isFalse: { label: "is false", arity: 0 },
};

export type FieldSpec = {
  key: FieldKey;
  label: string;
  kind: ValueKind;
  operators: OperatorKey[];
  /** Where the dropdown gets its choices, when they come from the user's data. */
  optionSource?: "category" | "merchant" | "account";
  hint?: string;
};

export const FIELDS: FieldSpec[] = [
  { key: "amount", label: "Amount", kind: "money", operators: ["gt", "gte", "lt", "lte", "between", "eq"], hint: "Absolute value, so 120 matches a $120 charge or deposit" },
  { key: "merchant", label: "Merchant", kind: "merchant", operators: ["contains", "eq", "neq", "startsWith"], optionSource: "merchant" },
  { key: "category", label: "Category", kind: "category", operators: ["eq", "neq", "contains"], optionSource: "category" },
  { key: "risk", label: "Risk score", kind: "number", operators: ["gt", "gte", "lt", "lte", "between"], hint: "0-100 from the fraud engine" },
  { key: "account", label: "Account", kind: "account", operators: ["eq", "neq", "contains"], optionSource: "account" },
  { key: "dayOfWeek", label: "Day of week", kind: "dayOfWeek", operators: ["eq", "neq"] },
  { key: "hour", label: "Hour of day", kind: "number", operators: ["gt", "gte", "lt", "lte", "between"], hint: "0-23, local time" },
  { key: "isSubscription", label: "Is a subscription", kind: "none", operators: ["isTrue", "isFalse"] },
  { key: "isIncome", label: "Is money coming in", kind: "none", operators: ["isTrue", "isFalse"] },
];

export type Condition = {
  field: FieldKey;
  op: OperatorKey;
  value?: string | number;
  value2?: string | number;
};

export type Logic = "and" | "or";

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export type ActionKey =
  | "categorize" | "tag" | "alert" | "flagForReview" | "requireApproval" | "block"
  | "roundUpToGoal" | "transferToGoal" | "transferPercentToGoal"
  | "setBudget" | "adjustBudget" | "notify";

export type ActionSpec = {
  key: ActionKey;
  label: string;
  description: string;
  /** Whether running it changes data (vs. only labelling or alerting). */
  mutates: boolean;
  params: ParamSpec[];
  group: "categorization" | "alerts" | "controls" | "automation";
};

export const ACTIONS: ActionSpec[] = [
  {
    key: "categorize", label: "Set the category", group: "categorization", mutates: false,
    description: "Re-file every matching transaction under a category you choose",
    params: [{ key: "category", label: "Category", kind: "category", required: true }],
  },
  {
    key: "tag", label: "Add a tag", group: "categorization", mutates: false,
    description: "Label matching transactions so you can filter on them later",
    params: [{ key: "tag", label: "Tag", kind: "text", required: true }],
  },
  {
    key: "alert", label: "Send an alert", group: "alerts", mutates: true,
    description: "Raise a notification the moment a transaction matches",
    params: [
      { key: "message", label: "Message", kind: "text", required: true, hint: "Use {merchant} and {amount} to drop in the real values" },
      { key: "severity", label: "Severity", kind: "severity", default: "warning", options: SEVERITIES },
    ],
  },
  {
    key: "flagForReview", label: "Flag for review", group: "alerts", mutates: false,
    description: "Mark it for you to check without blocking anything",
    params: [],
  },
  {
    key: "requireApproval", label: "Require approval", group: "controls", mutates: false,
    description: "Hold the payment until you confirm it",
    params: [],
  },
  {
    key: "block", label: "Block it", group: "controls", mutates: false,
    description: "Refuse the transaction outright",
    params: [],
  },
  {
    key: "roundUpToGoal", label: "Round up into a goal", group: "automation", mutates: true,
    description: "Round each matching purchase up to the next dollar and save the difference",
    params: [
      { key: "goal", label: "Savings goal", kind: "goal", required: true },
      { key: "multiplier", label: "Multiplier", kind: "number", default: 1, min: 1, max: 10, hint: "2 saves double the round-up" },
    ],
  },
  {
    key: "transferToGoal", label: "Move a fixed amount to a goal", group: "automation", mutates: true,
    description: "Contribute a set amount whenever this fires",
    params: [
      { key: "goal", label: "Savings goal", kind: "goal", required: true },
      { key: "amount", label: "Amount", kind: "money", required: true, min: 0.01, max: 25000 },
    ],
  },
  {
    key: "transferPercentToGoal", label: "Move a percentage to a goal", group: "automation", mutates: true,
    description: "Contribute a share of the matched amount — good for payday saving",
    params: [
      { key: "goal", label: "Savings goal", kind: "goal", required: true },
      { key: "percent", label: "Percent", kind: "percent", required: true, min: 1, max: 100, default: 10 },
    ],
  },
  {
    key: "setBudget", label: "Set a budget", group: "automation", mutates: true,
    description: "Write a monthly limit for a category",
    params: [
      { key: "category", label: "Category", kind: "category", required: true },
      { key: "monthly", label: "Monthly limit", kind: "money", required: true, min: 0, max: 1000000 },
    ],
  },
  {
    key: "adjustBudget", label: "Adjust a budget by a percentage", group: "automation", mutates: true,
    description: "Raise or lower an existing limit — use a negative percent to cut it",
    params: [
      { key: "category", label: "Category", kind: "category", required: true },
      { key: "percent", label: "Change", kind: "percent", required: true, min: -90, max: 200, default: -10 },
    ],
  },
  {
    key: "notify", label: "Send a digest notification", group: "alerts", mutates: true,
    description: "Summarise everything that matched in one message",
    params: [{ key: "message", label: "Message", kind: "text", required: true }],
  },
];

export type Action = { type: ActionKey; params: Record<string, string | number> };

// ---------------------------------------------------------------------------
// Workflow triggers — when the whole thing should fire
// ---------------------------------------------------------------------------

export type TriggerKey =
  | "everyTransaction" | "transactionOver" | "categorySpendOver" | "budgetExceeded"
  | "lowBalance" | "riskOver" | "incomeReceived" | "monthlyOn" | "weeklyOn" | "manual";

export type TriggerSpec = {
  key: TriggerKey;
  label: string;
  description: string;
  kind: "event" | "schedule" | "manual";
  params: ParamSpec[];
};

export const TRIGGERS: TriggerSpec[] = [
  { key: "everyTransaction", label: "Every transaction", kind: "event", description: "Fires on all activity — pair it with conditions", params: [] },
  {
    key: "transactionOver", label: "A transaction over an amount", kind: "event",
    description: "Fires when a single transaction exceeds your threshold, money in or out. Add the condition \"money coming in is false\" to watch spending only",
    params: [{ key: "amount", label: "Amount", kind: "money", required: true, default: 200, min: 0 }],
  },
  {
    key: "categorySpendOver", label: "Category spend passes a limit", kind: "event",
    description: "Fires once this month's total for a category crosses the line",
    params: [
      { key: "category", label: "Category", kind: "category", required: true },
      { key: "amount", label: "Limit", kind: "money", required: true, min: 0 },
    ],
  },
  {
    key: "budgetExceeded", label: "A budget is exceeded", kind: "event",
    description: "Fires when spending passes a budget you already set",
    params: [{ key: "category", label: "Category", kind: "category", hint: "Leave empty to watch every budget" }],
  },
  {
    key: "lowBalance", label: "Balance drops below", kind: "event",
    description: "Fires when liquid cash falls under your floor",
    params: [{ key: "amount", label: "Floor", kind: "money", required: true, default: 500, min: 0 }],
  },
  {
    key: "riskOver", label: "Fraud risk above", kind: "event",
    description: "Fires on transactions the fraud engine scores highly",
    params: [{ key: "score", label: "Risk score", kind: "number", required: true, default: 70, min: 0, max: 100 }],
  },
  { key: "incomeReceived", label: "Income lands", kind: "event", description: "Fires on payday — any incoming salary", params: [] },
  {
    key: "monthlyOn", label: "Monthly on a day", kind: "schedule",
    description: "Runs once a month on the date you pick",
    params: [{ key: "day", label: "Day of month", kind: "dayOfMonth", required: true, default: 1, min: 1, max: 28 }],
  },
  {
    key: "weeklyOn", label: "Weekly on a day", kind: "schedule",
    description: "Runs once a week",
    params: [{ key: "day", label: "Day", kind: "dayOfWeek", required: true, default: "Monday", options: DAYS_OF_WEEK }],
  },
  { key: "manual", label: "Only when I run it", kind: "manual", description: "Never fires on its own", params: [] },
];

export type Trigger = { type: TriggerKey; params: Record<string, string | number> };

// ---------------------------------------------------------------------------
// The stored shapes
// ---------------------------------------------------------------------------

export type RuleConfig = {
  conditions: Condition[];
  logic: Logic;
  actions: Action[];
};

export type WorkflowConfig = {
  trigger: Trigger;
  conditions: Condition[];
  logic: Logic;
  actions: Action[];
};

export const CONFIG_VERSION = 1;

// ---------------------------------------------------------------------------
// Lookup helpers
// ---------------------------------------------------------------------------

export function fieldSpec(key: FieldKey): FieldSpec | undefined {
  return FIELDS.find((f) => f.key === key);
}

export function actionSpec(key: ActionKey): ActionSpec | undefined {
  return ACTIONS.find((a) => a.key === key);
}

export function triggerSpec(key: TriggerKey): TriggerSpec | undefined {
  return TRIGGERS.find((t) => t.key === key);
}

/** Operators valid for a field — drives the second dropdown. */
export function operatorsFor(key: FieldKey): { key: OperatorKey; label: string; arity: 0 | 1 | 2 }[] {
  const spec = fieldSpec(key);
  if (!spec) return [];
  return spec.operators.map((op) => ({ key: op, ...OPERATORS[op] }));
}

// ---------------------------------------------------------------------------
// Human-readable summaries — used in list rows, chat replies and audit text
// ---------------------------------------------------------------------------

function money(v: unknown): string {
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v ?? "");
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n % 1 === 0 ? 0 : 2 }).format(n);
}

export function describeCondition(c: Condition): string {
  const f = fieldSpec(c.field);
  const label = f?.label ?? c.field;
  const op = OPERATORS[c.op];
  if (!op) return label;
  const fmt = (v: unknown) => (f?.kind === "money" ? money(v) : String(v ?? ""));
  if (op.arity === 0) return `${label} ${op.label}`;
  if (op.arity === 2) return `${label} ${op.label} ${fmt(c.value)} and ${fmt(c.value2)}`;
  return `${label} ${op.label} ${fmt(c.value)}`;
}

export function describeAction(a: Action): string {
  const spec = actionSpec(a.type);
  if (!spec) return a.type;
  const p = a.params ?? {};
  switch (a.type) {
    case "categorize": return `set the category to ${p.category}`;
    case "tag": return `tag it "${p.tag}"`;
    case "alert": return `send a ${p.severity ?? "warning"} alert`;
    case "roundUpToGoal": return `round up${Number(p.multiplier) > 1 ? ` ×${p.multiplier}` : ""} into ${p.goal}`;
    case "transferToGoal": return `move ${money(p.amount)} into ${p.goal}`;
    case "transferPercentToGoal": return `move ${p.percent}% into ${p.goal}`;
    case "setBudget": return `set the ${p.category} budget to ${money(p.monthly)}/month`;
    case "adjustBudget": return `change the ${p.category} budget by ${p.percent}%`;
    case "notify": return `send a digest notification`;
    default: return spec.label.toLowerCase();
  }
}

export function describeTrigger(t: Trigger): string {
  const spec = triggerSpec(t.type);
  if (!spec) return t.type;
  const p = t.params ?? {};
  switch (t.type) {
    case "transactionOver": return `a transaction over ${money(p.amount)}`;
    case "categorySpendOver": return `${p.category} spending passes ${money(p.amount)}`;
    case "budgetExceeded": return p.category ? `the ${p.category} budget is exceeded` : `any budget is exceeded`;
    case "lowBalance": return `the balance drops below ${money(p.amount)}`;
    case "riskOver": return `fraud risk goes above ${p.score}`;
    case "monthlyOn": return `the ${p.day}${ordinal(Number(p.day))} of each month`;
    case "weeklyOn": return `every ${p.day}`;
    default: return spec.label.toLowerCase();
  }
}

function ordinal(n: number): string {
  if (n % 100 >= 11 && n % 100 <= 13) return "th";
  return ["th", "st", "nd", "rd"][n % 10] ?? "th";
}

export function describeConditions(conditions: Condition[], logic: Logic): string {
  if (conditions.length === 0) return "anything";
  return conditions.map(describeCondition).join(logic === "and" ? " and " : " or ");
}

/** "IF amount is more than $200 and category is dining THEN send a warning alert" */
export function describeRule(config: RuleConfig): { when: string; then: string } {
  return {
    when: describeConditions(config.conditions, config.logic),
    then: config.actions.length ? config.actions.map(describeAction).join(", then ") : "do nothing yet",
  };
}

export function describeWorkflow(config: WorkflowConfig): { trigger: string; action: string } {
  const cond = config.conditions.length ? ` where ${describeConditions(config.conditions, config.logic)}` : "";
  return {
    trigger: `${describeTrigger(config.trigger)}${cond}`,
    action: config.actions.length ? config.actions.map(describeAction).join(", then ") : "do nothing yet",
  };
}

// ---------------------------------------------------------------------------
// Validation — the same checks whether a config came from the builder or the AI
// ---------------------------------------------------------------------------

export function validateConfig(config: Partial<WorkflowConfig> & { conditions?: Condition[]; actions?: Action[] }): string[] {
  const errors: string[] = [];

  for (const c of config.conditions ?? []) {
    const f = fieldSpec(c.field);
    if (!f) { errors.push(`Unknown field "${c.field}"`); continue; }
    if (!f.operators.includes(c.op)) { errors.push(`"${OPERATORS[c.op]?.label ?? c.op}" can't be used with ${f.label}`); continue; }
    const arity = OPERATORS[c.op].arity;
    if (arity >= 1 && (c.value === undefined || c.value === "")) errors.push(`${f.label} needs a value`);
    if (arity === 2 && (c.value2 === undefined || c.value2 === "")) errors.push(`${f.label} needs a second value`);
    if (f.kind === "money" || f.kind === "number") {
      if (arity >= 1 && !Number.isFinite(Number(c.value))) errors.push(`${f.label} must be a number`);
      if (arity === 2 && !Number.isFinite(Number(c.value2))) errors.push(`${f.label} range must be numbers`);
    }
  }

  for (const a of config.actions ?? []) {
    const spec = actionSpec(a.type);
    if (!spec) { errors.push(`Unknown action "${a.type}"`); continue; }
    for (const p of spec.params) {
      const v = a.params?.[p.key];
      if (p.required && (v === undefined || v === "")) { errors.push(`"${spec.label}" needs ${p.label.toLowerCase()}`); continue; }
      if (v === undefined || v === "") continue;
      if (p.kind === "money" || p.kind === "number" || p.kind === "percent") {
        const n = Number(v);
        if (!Number.isFinite(n)) { errors.push(`${p.label} must be a number`); continue; }
        if (p.min !== undefined && n < p.min) errors.push(`${p.label} must be at least ${p.min}`);
        if (p.max !== undefined && n > p.max) errors.push(`${p.label} must be at most ${p.max}`);
      }
    }
  }

  if (config.trigger) {
    const spec = triggerSpec(config.trigger.type);
    if (!spec) errors.push(`Unknown trigger "${config.trigger.type}"`);
    else {
      for (const p of spec.params) {
        const v = config.trigger.params?.[p.key];
        if (p.required && (v === undefined || v === "")) errors.push(`"${spec.label}" needs ${p.label.toLowerCase()}`);
        else if (v !== undefined && v !== "" && (p.kind === "money" || p.kind === "number" || p.kind === "dayOfMonth")) {
          const n = Number(v);
          if (!Number.isFinite(n)) errors.push(`${p.label} must be a number`);
          else if (p.min !== undefined && n < p.min) errors.push(`${p.label} must be at least ${p.min}`);
          else if (p.max !== undefined && n > p.max) errors.push(`${p.label} must be at most ${p.max}`);
        }
      }
    }
  }

  if ((config.actions ?? []).length === 0) errors.push("Pick at least one action");

  return errors;
}
