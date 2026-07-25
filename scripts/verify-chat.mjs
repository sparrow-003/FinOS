// Checks the chat agent's trust boundary: nothing that moves money or changes
// data may run without an explicit approval, and model-supplied arguments are
// validated before they reach a handler.
//
//   npm run verify:chat
//
// Deliberately covers only the paths that stop short of a database call, so it
// needs no Supabase credentials.

import assert from "node:assert/strict";
import { executeTool, NEEDS_CONFIRMATION, describeCall, setNavigationHandler } from "../src/lib/chat/tools.ts";

let passed = 0;
async function check(name, fn) {
  await fn();
  passed++;
  console.log(`  ok  ${name}`);
}

console.log("chat agent security gate\n");

// --- approval is mandatory ---------------------------------------------------

await check("a write tool with no approver is blocked", async () => {
  const out = await executeTool("makePayment", { recipient: "Mallory", amount: 500 });
  assert.match(out, /^Blocked:/);
});

await check("a declined approval cancels without running the handler", async () => {
  let asked = null;
  const out = await executeTool(
    "makePayment",
    { recipient: "Mallory", amount: 500 },
    async (name, args) => { asked = { name, args }; return false; },
  );
  assert.match(out, /Cancelled by the user/);
  assert.equal(asked.name, "makePayment");
  assert.equal(asked.args.amount, 500);
});

await check("every money-moving and destructive tool needs approval", async () => {
  for (const name of ["makePayment", "contributeToGoal", "deleteGoal", "deleteBudget", "setBudget", "updatePreferences", "forget"]) {
    assert.ok(NEEDS_CONFIRMATION.has(name), `${name} must require approval`);
  }
});

await check("read tools run without an approver", async () => {
  assert.ok(!NEEDS_CONFIRMATION.has("getSpendingBreakdown"));
  assert.ok(!NEEDS_CONFIRMATION.has("predictSpending"));
});

// --- argument validation -----------------------------------------------------

const yes = async () => true;

await check("a zero or negative payment is rejected", async () => {
  const out = await executeTool("makePayment", { recipient: "Mallory", amount: 0 }, yes);
  assert.match(out, /amount must be between/);
});

await check("a payment above the cap is rejected", async () => {
  const out = await executeTool("makePayment", { recipient: "Mallory", amount: 9_000_000 }, yes);
  assert.match(out, /amount must be between/);
});

await check("a non-numeric amount is rejected", async () => {
  const out = await executeTool("makePayment", { recipient: "Mallory", amount: "lots" }, yes);
  assert.match(out, /amount must be a number/);
});

await check("an empty recipient is rejected", async () => {
  const out = await executeTool("makePayment", { recipient: "   ", amount: 10 }, yes);
  assert.match(out, /recipient is required/);
});

await check("a negative budget limit is rejected", async () => {
  const out = await executeTool("setBudget", { category: "dining", monthly: -50 }, yes);
  assert.match(out, /monthly must be between/);
});

// --- navigation allowlist ----------------------------------------------------

await check("navigation is confined to known app routes", async () => {
  const visited = [];
  setNavigationHandler((p) => visited.push(p));

  const bad = await executeTool("navigate", { page: "https://evil.example/steal" });
  assert.match(bad, /Unknown page/);
  assert.equal(visited.length, 0, "a rejected page must not navigate");

  const good = await executeTool("navigate", { page: "budget" });
  assert.match(good, /Opened the budget page/);
  assert.deepEqual(visited, ["/budget"]);

  setNavigationHandler(null);
});

// --- the approval prompt says what will happen -------------------------------

await check("the approval prompt names the amount and recipient", async () => {
  const text = describeCall("makePayment", { recipient: "Landlord", amount: 1200 });
  assert.match(text, /1,200/);
  assert.match(text, /Landlord/);
});

await check("an unknown tool is refused", async () => {
  const out = await executeTool("dropAllTables", {});
  assert.match(out, /Unknown tool/);
});

console.log(`\n${passed} checks passed`);
