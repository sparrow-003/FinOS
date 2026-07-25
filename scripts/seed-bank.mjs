// Fills the busiest bank account with ~6 months of realistic transaction history
// using the bank's own POST /accounts/{id}/transactions endpoint.
//
//   npm run seed:bank            # 6 months into the account with most history
//   npm run seed:bank -- 3       # 3 months
//   npm run seed:bank -- 6 <accountId>
//
// Everything is created at the bank and read back through GET — no local data.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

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

const months = Number(process.argv[2]) || 6;
const explicitAccount = process.argv[3];

const { fetchBankSnapshot } = await import("../src/lib/bank-live.ts");
const { seedTransactions, planTransactions } = await import("../src/lib/bank-seed.ts");

let accountId = explicitAccount?.replace(/^bank-/, "");
let label = accountId;

if (!accountId) {
  console.log("finding the account with the most history…");
  const snap = await fetchBankSnapshot();
  const counts = new Map();
  for (const t of snap.transactions) counts.set(t.accountId, (counts.get(t.accountId) ?? 0) + 1);
  const busiest = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? snap.accounts[0]?.id;
  if (!busiest) {
    console.error("✗ no accounts returned by the bank");
    process.exit(1);
  }
  accountId = busiest.replace(/^bank-/, "");
  const acct = snap.accounts.find((a) => a.id === busiest);
  label = `${acct?.name ?? accountId} (••••${acct?.last4 ?? "?"})`;
}

const plan = planTransactions(months);
console.log(`posting ${plan.length} transactions across ${months} months → ${label}`);

const started = Date.now();
const result = await seedTransactions(accountId, months, (done, total) => {
  process.stdout.write(`\r  ${done}/${total}`);
});
process.stdout.write("\n");

console.log(`
posted   ${result.posted}
failed   ${result.failed}
elapsed  ${((Date.now() - started) / 1000).toFixed(1)}s`);

if (result.errors.length) {
  console.log("first errors:");
  for (const e of result.errors) console.log(`  ! ${e}`);
}

if (result.posted === 0) {
  console.error("✗ nothing was posted");
  process.exit(1);
}

console.log("\n✓ done — run `npm run verify:bank` to see the new history");
