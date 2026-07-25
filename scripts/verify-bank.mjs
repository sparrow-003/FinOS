// End-to-end check of the live bank integration, running the same code the app
// runs: .env → token → accounts → balances → transactions → normalised snapshot.
//
//   npm run verify:bank
//
// Exits non-zero on failure, so it doubles as a pre-demo smoke test.
// ponytail: plain node + type-stripping, no test framework.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// --- load .env the way dotenv does (strip matching surrounding quotes) -------
function loadEnv(file = ".env") {
  let text = "";
  try {
    text = readFileSync(resolve(process.cwd(), file), "utf8");
  } catch {
    console.error(`✗ cannot read ${file}`);
    process.exit(1);
  }
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
    if (!m) continue;
    let value = m[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (process.env[m[1]] === undefined) process.env[m[1]] = value;
  }
}

loadEnv();

const required = ["BANK_API_DOMAIN", "BANK_API_TENANT", "BANK_CLIENT_ID", "BANK_CLIENT_SECRET", "BANK_USERNAME", "BANK_PASSWORD"];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`✗ missing env vars: ${missing.join(", ")}`);
  process.exit(1);
}
console.log(`env ok — domain=${process.env.BANK_API_DOMAIN} tenant=${process.env.BANK_API_TENANT} user=${process.env.BANK_USERNAME}`);

const fail = (msg) => {
  console.error(`✗ ${msg}`);
  process.exit(1);
};

// --- run the app's own snapshot builder -------------------------------------
const { fetchBankSnapshot } = await import("../src/lib/bank-live.ts");

const started = Date.now();
let snap;
try {
  snap = await fetchBankSnapshot();
} catch (e) {
  fail(`snapshot failed: ${e.message}`);
}
const elapsed = Date.now() - started;

const { accounts, transactions } = snap;
if (accounts.length === 0) fail("no accounts returned");
if (transactions.length === 0) fail("no transactions returned");

// Every account must be usable by the UI: real name, a type, a 4-digit tail.
for (const a of accounts) {
  if (!a.name || /^Account \d+$/.test(a.name)) fail(`account ${a.id} has no nickname from the bank`);
  if (!["checking", "savings", "credit", "loan", "investment"].includes(a.type)) fail(`account ${a.id} has bad type ${a.type}`);
  if (!/^\d{4}$/.test(a.last4)) fail(`account ${a.id} last4 is "${a.last4}"`);
  if (typeof a.balance !== "number" || Number.isNaN(a.balance)) fail(`account ${a.id} balance is not a number`);
}

// Outflows must be negative — the analytics depend on the sign.
const debits = transactions.filter((t) => t.amount < 0);
const credits = transactions.filter((t) => t.amount > 0);
if (debits.length === 0) fail("no debits came through as negative amounts — sign mapping is broken");

const uncategorised = transactions.filter((t) => t.category === "other").length;
const categorisedPct = Math.round(((transactions.length - uncategorised) / transactions.length) * 100);

const withBalance = accounts.filter((a) => a.balance !== 0).length;
if (withBalance === 0) fail("every account came back with a zero balance — balance mapping is broken");

const scored = transactions.filter((t) => t.risk > 0).length;
const dated = transactions.filter((t) => !Number.isNaN(Date.parse(t.date))).length;
if (dated !== transactions.length) fail("some transactions have unparseable dates");

// A future-dated transaction skews trends. The seeder no longer creates them, but
// the API has no DELETE, so anything already posted is permanent bank state —
// report it rather than failing the run.
const future = transactions.filter((t) => Date.parse(t.date) > Date.now() + 60_000);

const monthsCovered = new Set(transactions.map((t) => String(t.date).slice(0, 7))).size;
const categories = new Set(transactions.map((t) => t.category));
const highRisk = transactions.filter((t) => t.risk >= 60).length;

const totalCash = accounts.filter((a) => a.type === "checking" || a.type === "savings").reduce((s, a) => s + a.balance, 0);

console.log(`
LIVE BANK SNAPSHOT OK  (${elapsed} ms)
  accounts        ${accounts.length}  (${withBalance} with a non-zero balance)
  transactions    ${transactions.length}  (${debits.length} out / ${credits.length} in)
  categorised     ${categorisedPct}%  (${uncategorised} fell through to "other")
  months covered  ${monthsCovered}  (${categories.size} distinct categories)
  risk signals    ${scored}/${transactions.length} scored above zero by ${snap.scoredBy === "python" ? "the Python engine" : "nobody — engine offline"}, ${highRisk} high-risk
  currency        ${snap.currency}
  liquid total    ${totalCash.toFixed(2)} ${snap.currency}
`);

console.log("accounts:");
for (const a of accounts.slice(0, 8)) {
  console.log(`  ${a.name.padEnd(18)} ${a.type.padEnd(11)} ••••${a.last4}  ${a.balance.toFixed(2)} ${snap.currency}`);
}
console.log("\nnewest transactions:");
for (const t of transactions.slice(0, 8)) {
  console.log(`  ${t.date.slice(0, 16)}  ${t.merchant.slice(0, 22).padEnd(22)} ${t.category.padEnd(13)} ${t.amount.toFixed(2).padStart(10)}  risk ${String(t.risk).padStart(3)}`);
}

const warnings = [...snap.warnings];
if (future.length) {
  warnings.push(`${future.length} transaction(s) dated in the future (e.g. ${future[0].date} · ${future[0].merchant}) — already at the bank, no DELETE endpoint exists`);
}
if (warnings.length) {
  console.log("warnings:");
  for (const w of warnings) console.log(`  ! ${w}`);
}

console.log("\n✓ all checks passed — the app will show live data");
