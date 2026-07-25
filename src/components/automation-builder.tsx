// Visual builder for rules and workflows.
//
// Every dropdown here is generated from src/lib/automation/schema.ts, so the
// options the user can pick are exactly the ones the engine can execute — no
// hand-maintained lists to drift, and no free text to re-parse later. The value
// input changes shape with the field: money gets a currency box, a category
// gets a picker of the user's real categories, a day gets a day list.

import { useMemo } from "react";
import { Plus, X, ArrowRight, Zap, Filter, Play } from "lucide-react";
import {
  ACTIONS, FIELDS, TRIGGERS, DAYS_OF_WEEK, SEVERITIES,
  actionSpec, fieldSpec, triggerSpec, operatorsFor, OPERATORS,
  type Action, type ActionKey, type Condition, type FieldKey, type Logic,
  type OperatorKey, type ParamSpec, type Trigger, type TriggerKey, type ValueKind,
} from "@/lib/automation/schema";
import { cn } from "@/lib/utils";

export type BuilderOptions = {
  categories?: string[];
  merchants?: string[];
  accounts?: string[];
  goals?: string[];
};

const selectClass =
  "h-10 px-3 rounded-lg bg-muted border border-border text-sm font-medium focus:border-primary focus:outline-none min-w-0";
const inputClass =
  "h-10 px-3 rounded-lg bg-muted border border-border text-sm focus:border-primary focus:outline-none min-w-0 w-full";

function optionsForKind(kind: ValueKind, opts: BuilderOptions): string[] | null {
  switch (kind) {
    case "category": return opts.categories ?? [];
    case "merchant": return opts.merchants ?? [];
    case "account": return opts.accounts ?? [];
    case "goal": return opts.goals ?? [];
    case "dayOfWeek": return DAYS_OF_WEEK;
    case "severity": return SEVERITIES;
    default: return null;
  }
}

/**
 * One value input, shaped by the kind of thing being entered. This is the piece
 * that makes an amount feel like money and a category feel like a choice.
 */
function ValueInput({
  kind, value, onChange, options, placeholder, min, max,
}: {
  kind: ValueKind;
  value: string | number | undefined;
  onChange: (v: string | number) => void;
  options: BuilderOptions;
  placeholder?: string;
  min?: number;
  max?: number;
}) {
  if (kind === "none") return null;

  const list = optionsForKind(kind, options);

  // A known, closed set — a plain dropdown.
  if (list && (kind === "dayOfWeek" || kind === "severity")) {
    return (
      <select className={cn(selectClass, "flex-1")} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose…</option>
        {list.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    );
  }

  // Drawn from live data, but the user may also be setting up something that
  // hasn't appeared in their transactions yet — so it's a combo box.
  if (list) {
    const listId = `opts-${kind}-${list.length}`;
    return (
      <div className="flex-1 min-w-0">
        <input
          className={inputClass}
          list={listId}
          value={String(value ?? "")}
          placeholder={placeholder ?? `Pick or type a ${kind}`}
          onChange={(e) => onChange(e.target.value)}
        />
        <datalist id={listId}>
          {list.map((o) => <option key={o} value={o} />)}
        </datalist>
      </div>
    );
  }

  if (kind === "money" || kind === "percent" || kind === "number" || kind === "dayOfMonth") {
    const prefix = kind === "money" ? "$" : null;
    const suffix = kind === "percent" ? "%" : null;
    return (
      <div className="relative flex-1 min-w-0">
        {prefix && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{prefix}</span>}
        <input
          type="number"
          inputMode="decimal"
          className={cn(inputClass, prefix && "pl-7", suffix && "pr-7")}
          value={value === undefined || value === "" ? "" : String(value)}
          min={min}
          max={max}
          placeholder={placeholder ?? "0"}
          onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        />
        {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{suffix}</span>}
      </div>
    );
  }

  return (
    <input
      className={cn(inputClass, "flex-1")}
      value={String(value ?? "")}
      placeholder={placeholder ?? "Enter a value"}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

// ---------------------------------------------------------------------------
// Conditions
// ---------------------------------------------------------------------------

export function ConditionRows({
  conditions, logic, onChange, onLogicChange, options,
}: {
  conditions: Condition[];
  logic: Logic;
  onChange: (next: Condition[]) => void;
  onLogicChange: (next: Logic) => void;
  options: BuilderOptions;
}) {
  const update = (i: number, patch: Partial<Condition>) => {
    const next = [...conditions];
    next[i] = { ...next[i], ...patch };
    onChange(next);
  };

  const changeField = (i: number, field: FieldKey) => {
    const ops = operatorsFor(field);
    // The old operator may not exist on the new field, so reset the row.
    update(i, { field, op: ops[0]?.key ?? "eq", value: undefined, value2: undefined });
  };

  return (
    <div className="space-y-2">
      {conditions.map((c, i) => {
        const spec = fieldSpec(c.field);
        const ops = operatorsFor(c.field);
        const arity = OPERATORS[c.op]?.arity ?? 1;
        return (
          <div key={i} className="space-y-1.5">
            {i > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onLogicChange(logic === "and" ? "or" : "and")}
                  className="px-2.5 py-1 rounded-md bg-primary/10 text-primary text-[11px] font-bold uppercase tracking-wider hover:bg-primary/20"
                  title="Switch between and / or"
                >
                  {logic}
                </button>
                <span className="text-[11px] text-muted-foreground">
                  {logic === "and" ? "all conditions must match" : "any condition can match"}
                </span>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-card border border-border">
              <select className={selectClass} value={c.field} onChange={(e) => changeField(i, e.target.value as FieldKey)}>
                {FIELDS.map((f) => <option key={f.key} value={f.key}>{f.label}</option>)}
              </select>

              <select className={selectClass} value={c.op} onChange={(e) => update(i, { op: e.target.value as OperatorKey, value2: undefined })}>
                {ops.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
              </select>

              {arity >= 1 && (
                <ValueInput
                  kind={spec?.kind ?? "text"}
                  value={c.value}
                  onChange={(v) => update(i, { value: v })}
                  options={options}
                />
              )}
              {arity === 2 && (
                <>
                  <span className="text-xs text-muted-foreground">and</span>
                  <ValueInput
                    kind={spec?.kind ?? "text"}
                    value={c.value2}
                    onChange={(v) => update(i, { value2: v })}
                    options={options}
                  />
                </>
              )}

              <button
                type="button"
                onClick={() => onChange(conditions.filter((_, x) => x !== i))}
                className="size-8 rounded-lg grid place-items-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
                aria-label="Remove condition"
              >
                <X className="size-3.5" />
              </button>
            </div>
            {spec?.hint && <p className="text-[11px] text-muted-foreground pl-1">{spec.hint}</p>}
          </div>
        );
      })}

      <button
        type="button"
        onClick={() => onChange([...conditions, { field: "amount", op: "gt", value: "" }])}
        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-muted border border-dashed border-border text-xs font-semibold text-muted-foreground hover:border-primary/40 hover:text-foreground"
      >
        <Plus className="size-3.5" /> Add condition
      </button>
      {conditions.length === 0 && (
        <p className="text-[11px] text-muted-foreground">No conditions means every transaction matches.</p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

function ParamInput({ spec, value, onChange, options }: { spec: ParamSpec; value: string | number | undefined; onChange: (v: string | number) => void; options: BuilderOptions }) {
  return (
    <label className="flex flex-col gap-1 min-w-0 flex-1">
      <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
        {spec.label}{spec.required ? " *" : ""}
      </span>
      <div className="flex items-center gap-2">
        <ValueInput
          kind={spec.kind}
          value={value ?? spec.default}
          onChange={onChange}
          options={options}
          min={spec.min}
          max={spec.max}
          placeholder={spec.hint}
        />
      </div>
      {spec.hint && <span className="text-[10px] text-muted-foreground">{spec.hint}</span>}
    </label>
  );
}

export function ActionRows({
  actions, onChange, options,
}: {
  actions: Action[];
  onChange: (next: Action[]) => void;
  options: BuilderOptions;
}) {
  const grouped = useMemo(() => {
    const groups: Record<string, typeof ACTIONS> = {};
    for (const a of ACTIONS) (groups[a.group] ??= []).push(a);
    return groups;
  }, []);

  const setType = (i: number, type: ActionKey) => {
    const spec = actionSpec(type);
    // Seed the declared defaults so the row is usable straight away.
    const params: Record<string, string | number> = {};
    for (const p of spec?.params ?? []) if (p.default !== undefined) params[p.key] = p.default;
    const next = [...actions];
    next[i] = { type, params };
    onChange(next);
  };

  const setParam = (i: number, key: string, v: string | number) => {
    const next = [...actions];
    next[i] = { ...next[i], params: { ...next[i].params, [key]: v } };
    onChange(next);
  };

  return (
    <div className="space-y-2">
      {actions.map((a, i) => {
        const spec = actionSpec(a.type);
        return (
          <div key={i} className="p-3 rounded-xl bg-card border border-border space-y-2.5">
            <div className="flex items-center gap-2">
              <ArrowRight className="size-3.5 text-primary shrink-0" />
              <select className={cn(selectClass, "flex-1")} value={a.type} onChange={(e) => setType(i, e.target.value as ActionKey)}>
                {Object.entries(grouped).map(([group, list]) => (
                  <optgroup key={group} label={group}>
                    {list.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                  </optgroup>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onChange(actions.filter((_, x) => x !== i))}
                className="size-8 rounded-lg grid place-items-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
                aria-label="Remove action"
              >
                <X className="size-3.5" />
              </button>
            </div>

            {spec && <p className="text-[11px] text-muted-foreground">{spec.description}</p>}

            {spec && spec.params.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {spec.params.map((p) => (
                  <ParamInput key={p.key} spec={p} value={a.params?.[p.key]} onChange={(v) => setParam(i, p.key, v)} options={options} />
                ))}
              </div>
            )}

            {spec?.mutates && (
              <p className="text-[10px] text-amber-500 font-medium">This action changes your data when it runs.</p>
            )}
          </div>
        );
      })}

      <button
        type="button"
        onClick={() => setType(actions.length, "alert")}
        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-muted border border-dashed border-border text-xs font-semibold text-muted-foreground hover:border-primary/40 hover:text-foreground"
      >
        <Plus className="size-3.5" /> Add action
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Trigger (workflows only)
// ---------------------------------------------------------------------------

export function TriggerRow({
  trigger, onChange, options,
}: {
  trigger: Trigger;
  onChange: (next: Trigger) => void;
  options: BuilderOptions;
}) {
  const spec = triggerSpec(trigger.type);

  const setType = (type: TriggerKey) => {
    const next = triggerSpec(type);
    const params: Record<string, string | number> = {};
    for (const p of next?.params ?? []) if (p.default !== undefined) params[p.key] = p.default;
    onChange({ type, params });
  };

  return (
    <div className="p-3 rounded-xl bg-card border border-border space-y-2.5">
      <div className="flex items-center gap-2">
        <Zap className="size-3.5 text-primary shrink-0" />
        <select className={cn(selectClass, "flex-1")} value={trigger.type} onChange={(e) => setType(e.target.value as TriggerKey)}>
          <optgroup label="When something happens">
            {TRIGGERS.filter((t) => t.kind === "event").map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
          </optgroup>
          <optgroup label="On a schedule">
            {TRIGGERS.filter((t) => t.kind === "schedule").map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
          </optgroup>
          <optgroup label="Manual">
            {TRIGGERS.filter((t) => t.kind === "manual").map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
          </optgroup>
        </select>
      </div>

      {spec && <p className="text-[11px] text-muted-foreground">{spec.description}</p>}

      {spec && spec.params.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {spec.params.map((p) => (
            <ParamInput
              key={p.key}
              spec={p}
              value={trigger.params?.[p.key]}
              onChange={(v) => onChange({ ...trigger, params: { ...trigger.params, [p.key]: v } })}
              options={options}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Live preview — "this matches 14 of your transactions"
// ---------------------------------------------------------------------------

export type PreviewState = {
  loading?: boolean;
  errors?: string[];
  matchCount?: number;
  totalAmount?: number;
  scanned?: number;
  samples?: { date?: string; merchant: string; amount: number; category: string }[];
  effects?: { summary: string; amount?: number; mutates?: boolean }[];
};

export function BuilderPreview({ preview, onRun }: { preview: PreviewState | null; onRun?: () => void }) {
  if (!preview) {
    return (
      <div className="p-3 rounded-xl border border-dashed border-border text-xs text-muted-foreground flex items-center justify-between gap-3">
        <span>Test it against your real transactions before saving.</span>
        {onRun && (
          <button type="button" onClick={onRun} className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-muted border border-border text-xs font-semibold hover:border-primary/40 shrink-0">
            <Play className="size-3" /> Test
          </button>
        )}
      </div>
    );
  }

  if (preview.loading) {
    return <div className="p-3 rounded-xl border border-border text-xs text-muted-foreground">Checking your transactions…</div>;
  }

  if (preview.errors?.length) {
    return (
      <div className="p-3 rounded-xl border border-destructive/30 bg-destructive/5 text-xs space-y-1">
        {preview.errors.map((e, i) => <p key={i} className="text-destructive">{e}</p>)}
      </div>
    );
  }

  const matched = preview.matchCount ?? 0;

  return (
    <div className="p-3 rounded-xl border border-border bg-muted/30 space-y-2.5">
      <div className="flex items-center gap-2 text-xs">
        <Filter className="size-3.5 text-primary shrink-0" />
        <span className="font-semibold">
          Matches {matched} of {preview.scanned ?? 0} transactions
        </span>
        {typeof preview.totalAmount === "number" && matched > 0 && (
          <span className="text-muted-foreground">· ${preview.totalAmount.toLocaleString()} involved</span>
        )}
        {onRun && (
          <button type="button" onClick={onRun} className="ml-auto inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg bg-card border border-border text-[11px] font-semibold hover:border-primary/40">
            <Play className="size-3" /> Re-test
          </button>
        )}
      </div>

      {preview.samples && preview.samples.length > 0 && (
        <div className="space-y-1">
          {preview.samples.map((s, i) => (
            <div key={i} className="flex items-center gap-2 text-[11px] text-muted-foreground">
              <span className="tabular-nums shrink-0">{s.date}</span>
              <span className="font-medium text-foreground truncate">{s.merchant}</span>
              <span className="ml-auto tabular-nums shrink-0">${Math.abs(s.amount).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}

      {preview.effects && preview.effects.length > 0 && (
        <div className="pt-2 border-t border-border space-y-1">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">What it would do</p>
          {preview.effects.map((e, i) => (
            <p key={i} className="text-[11px]">
              {e.summary}
              {typeof e.amount === "number" && e.amount > 0 && (
                <span className="font-semibold text-primary"> · ${e.amount.toLocaleString()}</span>
              )}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
