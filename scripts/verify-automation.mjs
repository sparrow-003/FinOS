// Checks the automation engine: conditions match the right transactions,
// triggers fire only when they should, and the money each action moves is
// computed correctly.
//
//   npm run verify:automation
//
// Pure evaluation only — no database, no network.

import assert from "node:assert/strict";
import {
  matchCondition, matchesConditions, matchTransactions,
  planRule, planWorkflow, previewWorkflow, planActions, renderMessage,
} from "../src/lib/automation/engine.ts";
import { validateConfig, describeRule, operatorsFor } from "../src/lib/automation/schema.ts";

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`  ok  ${name}`);
}

// A Wednesday, so day-of-week assertions are stable.
const WED = "2026-07-22T14:30:00.000Z";
const txs = [
  { id: "1", date: WED, merchant: "Whole Foods", amount: -240.5, category: "groceries", risk: 10 },
  { id: "2", date: WED, merchant: "Starbucks", amount: -4.3, category: "dining", risk: 5, isSubscription: false },
  { id: "3", date: WED, merchant: "Netflix", amount: -15.99, category: "subscriptions", risk: 2, isSubscription: true },
  { id: "4", date: WED, merchant: "Acme Payroll", amount: 5200, category: "salary", risk: 0 },
  { id: "5", date: WED, merchant: "Unknown Vendor", amount: -899, category: "shopping", risk: 88 },
];

console.log("automation engine\n");

// --- conditions --------------------------------------------------------------

check("a numeric comparison uses the absolute amount", () => {
  assert.equal(matchCondition({ field: "amount", op: "gt", value: 200 }, txs[0]), true);
  assert.equal(matchCondition({ field: "amount", op: "gt", value: 200 }, txs[1]), false);
});

check("between tolerates reversed bounds", () => {
  const c = { field: "amount", op: "between", value: 300, value2: 100 };
  assert.equal(matchCondition(c, txs[0]), true);   // 240.50 sits inside 100-300
  assert.equal(matchCondition(c, txs[4]), false);  // 899 does not
});

check("text matching is case-insensitive", () => {
  assert.equal(matchCondition({ field: "merchant", op: "contains", value: "STARBUCKS" }, txs[1]), true);
  assert.equal(matchCondition({ field: "category", op: "eq", value: "Dining" }, txs[1]), true);
});

check("boolean fields use isTrue/isFalse", () => {
  assert.equal(matchCondition({ field: "isSubscription", op: "isTrue" }, txs[2]), true);
  assert.equal(matchCondition({ field: "isSubscription", op: "isTrue" }, txs[1]), false);
  assert.equal(matchCondition({ field: "isIncome", op: "isTrue" }, txs[3]), true);
});

check("and requires every condition, or requires one", () => {
  const conds = [
    { field: "amount", op: "gt", value: 100 },
    { field: "category", op: "eq", value: "groceries" },
  ];
  assert.equal(matchesConditions(conds, "and", txs[0]), true);
  assert.equal(matchesConditions(conds, "and", txs[4]), false);
  assert.equal(matchesConditions(conds, "or", txs[4]), true);
});

check("no conditions matches everything", () => {
  assert.equal(matchTransactions([], "and", txs).length, txs.length);
});

// --- money maths -------------------------------------------------------------

check("round-up saves the cents to the next dollar", () => {
  const effects = planActions(
    [{ type: "roundUpToGoal", params: { goal: "Holiday", multiplier: 1 } }],
    [txs[1], txs[2]], // 4.30 -> 0.70, 15.99 -> 0.01
  );
  assert.equal(effects[0].amount, 0.71);
  assert.equal(effects[0].mutates, true);
});

check("the round-up multiplier scales the saving", () => {
  const effects = planActions([{ type: "roundUpToGoal", params: { goal: "Holiday", multiplier: 3 } }], [txs[1]]);
  assert.equal(effects[0].amount, 2.1);
});

check("a percentage action takes its share of the matched total", () => {
  const effects = planActions([{ type: "transferPercentToGoal", params: { goal: "Deposit", percent: 10 } }], [txs[3]]);
  assert.equal(effects[0].amount, 520);
});

check("alert messages interpolate the real transaction", () => {
  assert.equal(renderMessage("{merchant} charged {amount}", [txs[0]]), "Whole Foods charged 240.5");
});

// --- rules -------------------------------------------------------------------

check("a rule plan reports matches, total and effects", () => {
  const plan = planRule({
    conditions: [{ field: "risk", op: "gte", value: 80 }],
    logic: "and",
    actions: [{ type: "alert", params: { message: "Risky: {merchant}", severity: "critical" } }],
  }, txs);
  assert.equal(plan.matchCount, 1);
  assert.equal(plan.totalAmount, 899);
  assert.match(plan.effects[0].summary, /Unknown Vendor/);
});

// --- workflow triggers -------------------------------------------------------

const ctx = {
  transactions: txs,
  accounts: [{ name: "Everyday", type: "checking", balance: 320 }],
  budgets: [{ category: "groceries", monthly: 200 }],
  now: new Date(WED),
};

check("transactionOver fires on any large movement, in or out", () => {
  const plan = planWorkflow({
    trigger: { type: "transactionOver", params: { amount: 500 } },
    conditions: [], logic: "and",
    actions: [{ type: "flagForReview", params: {} }],
  }, ctx);
  assert.equal(plan.fired, true);
  assert.equal(plan.matchCount, 2); // the 899 purchase and the 5200 salary
});

check("an isIncome condition narrows transactionOver to spending", () => {
  const plan = planWorkflow({
    trigger: { type: "transactionOver", params: { amount: 500 } },
    conditions: [{ field: "isIncome", op: "isFalse" }],
    logic: "and",
    actions: [{ type: "flagForReview", params: {} }],
  }, ctx);
  assert.equal(plan.matchCount, 1);
  assert.equal(plan.matched[0].merchant, "Unknown Vendor");
});

check("transactionOver stays quiet when nothing qualifies", () => {
  const plan = planWorkflow({
    trigger: { type: "transactionOver", params: { amount: 10000 } },
    conditions: [], logic: "and",
    actions: [{ type: "flagForReview", params: {} }],
  }, ctx);
  assert.equal(plan.fired, false);
  assert.equal(plan.effects.length, 0, "a workflow that did not fire must plan no effects");
});

check("lowBalance compares liquid accounts against the floor", () => {
  const below = planWorkflow({
    trigger: { type: "lowBalance", params: { amount: 500 } },
    conditions: [], logic: "and", actions: [{ type: "notify", params: { message: "Low" } }],
  }, ctx);
  assert.equal(below.fired, true);

  const above = planWorkflow({
    trigger: { type: "lowBalance", params: { amount: 100 } },
    conditions: [], logic: "and", actions: [{ type: "notify", params: { message: "Low" } }],
  }, ctx);
  assert.equal(above.fired, false);
});

check("budgetExceeded uses this month's spend against the stored limit", () => {
  const plan = planWorkflow({
    trigger: { type: "budgetExceeded", params: {} },
    conditions: [], logic: "and", actions: [{ type: "notify", params: { message: "Over" } }],
  }, ctx);
  assert.equal(plan.fired, true);           // groceries 240.50 > 200
  assert.match(plan.reason, /groceries/);
});

check("incomeReceived fires on payday only", () => {
  const plan = planWorkflow({
    trigger: { type: "incomeReceived", params: {} },
    conditions: [], logic: "and",
    actions: [{ type: "transferPercentToGoal", params: { goal: "Deposit", percent: 20 } }],
  }, ctx);
  assert.equal(plan.fired, true);
  assert.equal(plan.matchCount, 1);
  assert.equal(plan.effects[0].amount, 1040); // 20% of 5200
});

check("a schedule that is not due today does not fire", () => {
  const cfg = {
    trigger: { type: "monthlyOn", params: { day: 3 } },
    conditions: [], logic: "and", actions: [{ type: "notify", params: { message: "Monthly" } }],
  };
  assert.equal(planWorkflow(cfg, ctx).fired, false); // the 22nd is not the 3rd
  assert.equal(previewWorkflow(cfg, ctx).fired, true, "preview ignores the calendar");
});

check("conditions narrow what the trigger handed over", () => {
  const plan = planWorkflow({
    trigger: { type: "everyTransaction", params: {} },
    conditions: [{ field: "isSubscription", op: "isTrue" }],
    logic: "and",
    actions: [{ type: "tag", params: { tag: "recurring" } }],
  }, ctx);
  assert.equal(plan.matchCount, 1);
  assert.equal(plan.matched[0].merchant, "Netflix");
});

// --- validation and labelling ------------------------------------------------

check("validation rejects a nonsense config", () => {
  const errors = validateConfig({
    conditions: [{ field: "amount", op: "contains", value: "x" }],
    logic: "and",
    actions: [],
  });
  assert.ok(errors.length >= 2, "bad operator and missing action should both be caught");
});

check("validation enforces action parameter bounds", () => {
  const errors = validateConfig({
    conditions: [], logic: "and",
    actions: [{ type: "transferToGoal", params: { goal: "Holiday", amount: 999999 } }],
  });
  assert.match(errors.join(" "), /at most/);
});

check("a valid config passes clean", () => {
  assert.deepEqual(validateConfig({
    conditions: [{ field: "amount", op: "gt", value: 200 }],
    logic: "and",
    actions: [{ type: "alert", params: { message: "Big spend", severity: "warning" } }],
  }), []);
});

check("rules describe themselves in plain English", () => {
  const { when, then } = describeRule({
    conditions: [{ field: "amount", op: "gt", value: 200 }, { field: "category", op: "eq", value: "dining" }],
    logic: "and",
    actions: [{ type: "alert", params: { message: "x", severity: "warning" } }],
  });
  assert.equal(when, "Amount is more than $200 and Category is dining");
  assert.equal(then, "send a warning alert");
});

check("the operator dropdown only offers operators the field supports", () => {
  const ops = operatorsFor("merchant").map((o) => o.key);
  assert.ok(ops.includes("contains"));
  assert.ok(!ops.includes("gt"), "a merchant name has no greater-than");
});

console.log(`\n${passed} checks passed`);
