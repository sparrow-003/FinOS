// The automation engine — evaluates the structured configs from schema.ts
// against real data.
//
// Everything here is pure: it takes a config plus a snapshot and returns what
// *would* happen. The caller decides whether to show that as a preview or hand
// the effects to the applier. That's what lets the rule builder, the AI chat
// and the real run all agree on the outcome — one evaluator, three callers.

import {
  DAYS_OF_WEEK,
  describeAction,
  describeConditions,
  describeTrigger,
  OPERATORS,
  fieldSpec,
  type Action,
  type Condition,
  type Logic,
  type RuleConfig,
  type WorkflowConfig,
} from "./schema";

export type AutomationTx = {
  id?: string;
  date: string;
  merchant: string;
  amount: number;
  category: string;
  risk?: number;
  accountId?: string;
  accountName?: string;
  isSubscription?: boolean;
};

export type AutomationContext = {
  transactions: AutomationTx[];
  accounts?: { id?: string; name: string; type: string; balance: number }[];
  budgets?: { category: string; monthly: number }[];
  goals?: { id: string; name: string; saved: number; target: number }[];
  /** Injected so evaluation is deterministic and testable. */
  now?: Date;
};

// ---------------------------------------------------------------------------
// Condition evaluation
// ---------------------------------------------------------------------------

function fieldValue(field: Condition["field"], tx: AutomationTx): string | number | boolean {
  switch (field) {
    case "amount": return Math.abs(tx.amount);
    case "merchant": return tx.merchant ?? "";
    case "category": return tx.category ?? "";
    case "risk": return tx.risk ?? 0;
    case "account": return tx.accountName ?? tx.accountId ?? "";
    case "dayOfWeek": return DAYS_OF_WEEK[new Date(tx.date).getDay()] ?? "";
    case "hour": return new Date(tx.date).getHours();
    case "isSubscription": return !!tx.isSubscription;
    case "isIncome": return tx.amount > 0;
    default: return "";
  }
}

function asNumber(v: unknown): number {
  const n = typeof v === "number" ? v : Number(String(v ?? "").replace(/[$,]/g, ""));
  return Number.isFinite(n) ? n : NaN;
}

function asText(v: unknown): string {
  return String(v ?? "").trim().toLowerCase();
}

export function matchCondition(c: Condition, tx: AutomationTx): boolean {
  const actual = fieldValue(c.field, tx);
  const spec = fieldSpec(c.field);
  const numeric = typeof actual === "number" || spec?.kind === "money" || spec?.kind === "number";

  switch (c.op) {
    case "isTrue": return actual === true;
    case "isFalse": return actual === false;
    case "contains": return asText(actual).includes(asText(c.value));
    case "startsWith": return asText(actual).startsWith(asText(c.value));
    case "between": {
      const n = asNumber(actual), lo = asNumber(c.value), hi = asNumber(c.value2);
      if ([n, lo, hi].some(Number.isNaN)) return false;
      // Tolerate the bounds being given the wrong way round.
      return n >= Math.min(lo, hi) && n <= Math.max(lo, hi);
    }
    case "eq": return numeric ? asNumber(actual) === asNumber(c.value) : asText(actual) === asText(c.value);
    case "neq": return numeric ? asNumber(actual) !== asNumber(c.value) : asText(actual) !== asText(c.value);
    case "gt": return asNumber(actual) > asNumber(c.value);
    case "gte": return asNumber(actual) >= asNumber(c.value);
    case "lt": return asNumber(actual) < asNumber(c.value);
    case "lte": return asNumber(actual) <= asNumber(c.value);
    default: return false;
  }
}

/** No conditions means "everything matches" — the trigger alone decides. */
export function matchesConditions(conditions: Condition[], logic: Logic, tx: AutomationTx): boolean {
  if (!conditions || conditions.length === 0) return true;
  return logic === "or"
    ? conditions.some((c) => matchCondition(c, tx))
    : conditions.every((c) => matchCondition(c, tx));
}

export function matchTransactions(conditions: Condition[], logic: Logic, txs: AutomationTx[]): AutomationTx[] {
  return txs.filter((t) => matchesConditions(conditions, logic, t));
}

// ---------------------------------------------------------------------------
// Effects — what an action would do to the matched set
// ---------------------------------------------------------------------------

export type Effect = {
  action: Action["type"];
  /** Sentence shown in the preview and the run report. */
  summary: string;
  /** Dollars moved or affected, when the action involves money. */
  amount?: number;
  /** Goal name, category or tag the action targets. */
  target?: string;
  /** How many transactions this effect covers. */
  count: number;
  /** True when applying it writes to the database. */
  mutates: boolean;
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Round-up on a single charge: $4.30 → $0.70 saved. */
function roundUpOf(amount: number): number {
  const abs = Math.abs(amount);
  const up = Math.ceil(abs) - abs;
  // A whole-dollar charge contributes nothing, which is what the real
  // round-up products do too.
  return round2(up);
}

export function planActions(actions: Action[], matched: AutomationTx[]): Effect[] {
  const effects: Effect[] = [];
  const total = matched.reduce((s, t) => s + Math.abs(t.amount), 0);
  const count = matched.length;

  for (const a of actions) {
    const p = a.params ?? {};
    switch (a.type) {
      case "roundUpToGoal": {
        const mult = Math.max(1, asNumber(p.multiplier) || 1);
        const sum = round2(matched.reduce((s, t) => s + roundUpOf(t.amount), 0) * mult);
        effects.push({ action: a.type, summary: `Round up ${count} transaction(s) into "${p.goal}"`, amount: sum, target: String(p.goal ?? ""), count, mutates: true });
        break;
      }
      case "transferToGoal": {
        const each = asNumber(p.amount) || 0;
        effects.push({ action: a.type, summary: `Move ${each} into "${p.goal}" on each of ${count} trigger(s)`, amount: round2(each * Math.max(1, count)), target: String(p.goal ?? ""), count, mutates: true });
        break;
      }
      case "transferPercentToGoal": {
        const pct = asNumber(p.percent) || 0;
        effects.push({ action: a.type, summary: `Move ${pct}% of ${round2(total)} into "${p.goal}"`, amount: round2((total * pct) / 100), target: String(p.goal ?? ""), count, mutates: true });
        break;
      }
      case "setBudget": {
        effects.push({ action: a.type, summary: `Set the ${p.category} budget to ${p.monthly}/month`, amount: asNumber(p.monthly), target: String(p.category ?? ""), count, mutates: true });
        break;
      }
      case "adjustBudget": {
        effects.push({ action: a.type, summary: `Change the ${p.category} budget by ${p.percent}%`, target: String(p.category ?? ""), count, mutates: true });
        break;
      }
      case "categorize": {
        effects.push({ action: a.type, summary: `Re-file ${count} transaction(s) as ${p.category}`, target: String(p.category ?? ""), count, mutates: false });
        break;
      }
      case "tag": {
        effects.push({ action: a.type, summary: `Tag ${count} transaction(s) "${p.tag}"`, target: String(p.tag ?? ""), count, mutates: false });
        break;
      }
      case "alert":
      case "notify": {
        effects.push({ action: a.type, summary: `${count} notification(s): ${renderMessage(String(p.message ?? ""), matched)}`, count, mutates: true });
        break;
      }
      default: {
        effects.push({ action: a.type, summary: `${describeAction(a)} for ${count} transaction(s)`, count, mutates: false });
      }
    }
  }
  return effects;
}

/** Fills {merchant} / {amount} / {category} / {count} from the first match. */
export function renderMessage(template: string, matched: AutomationTx[]): string {
  const first = matched[0];
  return template
    .replace(/\{merchant\}/gi, first?.merchant ?? "a merchant")
    .replace(/\{amount\}/gi, first ? String(round2(Math.abs(first.amount))) : "0")
    .replace(/\{category\}/gi, first?.category ?? "uncategorised")
    .replace(/\{count\}/gi, String(matched.length));
}

// ---------------------------------------------------------------------------
// Rules — evaluated per transaction
// ---------------------------------------------------------------------------

export type RulePlan = {
  matched: AutomationTx[];
  matchCount: number;
  totalAmount: number;
  effects: Effect[];
  summary: string;
};

export function planRule(config: RuleConfig, txs: AutomationTx[]): RulePlan {
  const matched = matchTransactions(config.conditions, config.logic, txs);
  const totalAmount = round2(matched.reduce((s, t) => s + Math.abs(t.amount), 0));
  const effects = planActions(config.actions, matched);
  return {
    matched,
    matchCount: matched.length,
    totalAmount,
    effects,
    summary: matched.length
      ? `Matches ${matched.length} of ${txs.length} transactions (${totalAmount} total)`
      : `No current transactions match — the rule still applies to new ones`,
  };
}

// ---------------------------------------------------------------------------
// Workflows — a trigger gates the whole thing, then conditions narrow it
// ---------------------------------------------------------------------------

export type WorkflowPlan = {
  fired: boolean;
  reason: string;
  matched: AutomationTx[];
  matchCount: number;
  totalAmount: number;
  effects: Effect[];
};

function monthKey(d: Date): string {
  return d.toISOString().slice(0, 7);
}

/**
 * Decides whether the trigger is live right now and which transactions it hands
 * on. A schedule trigger passes everything from the current period; an event
 * trigger passes only the transactions that caused it.
 */
function applyTrigger(config: WorkflowConfig, ctx: AutomationContext): { fired: boolean; reason: string; candidates: AutomationTx[] } {
  const now = ctx.now ?? new Date();
  const txs = ctx.transactions ?? [];
  const t = config.trigger;
  const p = t.params ?? {};

  switch (t.type) {
    case "everyTransaction":
      return { fired: txs.length > 0, reason: `${txs.length} transaction(s) available`, candidates: txs };

    case "transactionOver": {
      const threshold = asNumber(p.amount) || 0;
      const hits = txs.filter((x) => Math.abs(x.amount) > threshold);
      return { fired: hits.length > 0, reason: hits.length ? `${hits.length} transaction(s) over ${threshold}` : `nothing over ${threshold}`, candidates: hits };
    }

    case "riskOver": {
      const score = asNumber(p.score) || 0;
      const hits = txs.filter((x) => (x.risk ?? 0) > score);
      return { fired: hits.length > 0, reason: hits.length ? `${hits.length} transaction(s) scored above ${score}` : `nothing above risk ${score}`, candidates: hits };
    }

    case "incomeReceived": {
      const hits = txs.filter((x) => x.amount > 0 && /salary|payroll|income|deposit/i.test(x.category ?? ""));
      return { fired: hits.length > 0, reason: hits.length ? `${hits.length} incoming payment(s)` : `no income yet`, candidates: hits };
    }

    case "categorySpendOver": {
      const cat = asText(p.category);
      const limit = asNumber(p.amount) || 0;
      const thisMonth = txs.filter((x) => monthKey(new Date(x.date)) === monthKey(now));
      const inCat = thisMonth.filter((x) => asText(x.category) === cat && x.amount < 0);
      const spent = round2(inCat.reduce((s, x) => s + Math.abs(x.amount), 0));
      return { fired: spent > limit, reason: `${cat} spend this month is ${spent} against a limit of ${limit}`, candidates: inCat };
    }

    case "budgetExceeded": {
      const only = asText(p.category);
      const budgets = ctx.budgets ?? [];
      const thisMonth = txs.filter((x) => monthKey(new Date(x.date)) === monthKey(now) && x.amount < 0);
      const over: string[] = [];
      let candidates: AutomationTx[] = [];
      for (const b of budgets) {
        if (only && asText(b.category) !== only) continue;
        const inCat = thisMonth.filter((x) => asText(x.category) === asText(b.category));
        const spent = inCat.reduce((s, x) => s + Math.abs(x.amount), 0);
        if (spent > b.monthly) { over.push(`${b.category} (${round2(spent)} of ${b.monthly})`); candidates = candidates.concat(inCat); }
      }
      return { fired: over.length > 0, reason: over.length ? `over budget: ${over.join(", ")}` : `every budget is within its limit`, candidates };
    }

    case "lowBalance": {
      const floor = asNumber(p.amount) || 0;
      const liquid = (ctx.accounts ?? [])
        .filter((a) => a.type === "checking" || a.type === "savings")
        .reduce((s, a) => s + a.balance, 0);
      return { fired: liquid < floor, reason: `liquid balance is ${round2(liquid)} against a floor of ${floor}`, candidates: txs };
    }

    case "monthlyOn": {
      const day = asNumber(p.day) || 1;
      const fired = now.getDate() === day;
      const candidates = txs.filter((x) => monthKey(new Date(x.date)) === monthKey(now));
      return { fired, reason: fired ? `today is the ${day}` : `runs on the ${day} of the month, today is the ${now.getDate()}`, candidates };
    }

    case "weeklyOn": {
      const want = asText(p.day);
      const today = asText(DAYS_OF_WEEK[now.getDay()]);
      const fired = today === want;
      const weekAgo = new Date(now.getTime() - 7 * 86_400_000);
      const candidates = txs.filter((x) => new Date(x.date) >= weekAgo);
      return { fired, reason: fired ? `today is ${DAYS_OF_WEEK[now.getDay()]}` : `runs on ${p.day}, today is ${DAYS_OF_WEEK[now.getDay()]}`, candidates };
    }

    case "manual":
      return { fired: true, reason: `run by hand`, candidates: txs };

    default:
      return { fired: false, reason: `unknown trigger`, candidates: [] };
  }
}

export function planWorkflow(config: WorkflowConfig, ctx: AutomationContext): WorkflowPlan {
  const { fired, reason, candidates } = applyTrigger(config, ctx);
  const matched = fired ? matchTransactions(config.conditions, config.logic, candidates) : [];
  const totalAmount = round2(matched.reduce((s, t) => s + Math.abs(t.amount), 0));
  return {
    fired: fired && (config.conditions.length === 0 || matched.length > 0),
    reason,
    matched,
    matchCount: matched.length,
    totalAmount,
    effects: fired ? planActions(config.actions, matched) : [],
  };
}

/**
 * Same as planWorkflow but ignores whether the schedule is due today, so the
 * builder can answer "what would this do?" without the user waiting a month.
 */
export function previewWorkflow(config: WorkflowConfig, ctx: AutomationContext): WorkflowPlan {
  const scheduled = config.trigger.type === "monthlyOn" || config.trigger.type === "weeklyOn";
  if (!scheduled) return planWorkflow(config, ctx);
  const relaxed: WorkflowConfig = { ...config, trigger: { type: "manual", params: {} } };
  const plan = planWorkflow(relaxed, ctx);
  return { ...plan, reason: `${describeTrigger(config.trigger)} — previewing against current data` };
}

/** One-line human summary used in run reports and chat replies. */
export function summarisePlan(config: WorkflowConfig, plan: WorkflowPlan): string {
  const head = plan.fired
    ? `Fired: ${plan.reason}.`
    : `Did not fire: ${plan.reason}.`;
  const cond = config.conditions.length ? ` Conditions (${describeConditions(config.conditions, config.logic)}) matched ${plan.matchCount}.` : "";
  const eff = plan.effects.length ? ` Effects: ${plan.effects.map((e) => e.summary).join("; ")}.` : "";
  return `${head}${cond}${eff}`;
}
