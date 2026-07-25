// Checks that spoken phrases map to the actions we claim they do.
//
//   npm run verify:voice
//
// The parser is pure, so this needs no browser and no microphone — which is the
// point: the routing table is the part that silently rots.

const { matchVoiceCommand, parseAmount } = await import("../src/lib/voice-commands.ts");

let failed = 0;
let passed = 0;

function check(phrase, expect) {
  const action = matchVoiceCommand(phrase);
  const problems = [];

  if (action.kind !== expect.kind) {
    problems.push(`kind ${action.kind} ≠ ${expect.kind}`);
  }
  if (expect.to && action.to !== expect.to) problems.push(`to ${action.to} ≠ ${expect.to}`);
  if (expect.tool && action.tool !== expect.tool) problems.push(`tool ${action.tool} ≠ ${expect.tool}`);
  if (expect.control && action.control !== expect.control) problems.push(`control ${action.control} ≠ ${expect.control}`);
  if (expect.args) {
    for (const [k, v] of Object.entries(expect.args)) {
      if (action.args?.[k] !== v) problems.push(`args.${k} ${JSON.stringify(action.args?.[k])} ≠ ${JSON.stringify(v)}`);
    }
  }

  if (problems.length) {
    failed++;
    console.log(`  ✗ "${phrase}"\n      ${problems.join("\n      ")}`);
  } else {
    passed++;
    const detail = action.to ?? action.tool ?? action.control ?? "";
    console.log(`  ✓ "${phrase}" → ${action.kind}${detail ? ` (${detail})` : ""}`);
  }
}

console.log("navigation:");
check("open my transactions", { kind: "navigate", to: "/transactions" });
check("show me the fraud page", { kind: "navigate", to: "/fraud" });
check("go to my accounts", { kind: "navigate", to: "/accounts" });
check("take me to savings goals", { kind: "navigate", to: "/goals" });
check("show income vs expense", { kind: "navigate", to: "/income" });
check("open cash flow", { kind: "navigate", to: "/cashflow" });
check("show my dashboard", { kind: "navigate", to: "/dashboard" });
check("open settings", { kind: "navigate", to: "/settings" });

console.log("\nqueries → tools:");
check("what's my net worth", { kind: "tool", tool: "getAnalytics" });
check("how much did I spend on groceries", { kind: "tool", tool: "getTransactions", args: { category: "groceries" } });
check("how much have I spent", { kind: "tool", tool: "getSpendByCategory" });
check("are there any fraud alerts", { kind: "tool", tool: "getFraudAlerts" });
check("list my subscriptions", { kind: "tool", tool: "getTransactions", args: { category: "subscription" } });
check("read my goals", { kind: "tool", tool: "getGoals" });
check("what's the forecast", { kind: "tool", tool: "getCashflowForecast" });

console.log("\nactions that change state:");
check("switch to dark mode", { kind: "tool", tool: "updatePreferences", args: { theme: "dark" } });
check("turn on light mode", { kind: "tool", tool: "updatePreferences", args: { theme: "light" } });
check("change currency to euros", { kind: "tool", tool: "updatePreferences", args: { currency: "EUR" } });
check("switch currency to pounds", { kind: "tool", tool: "updatePreferences", args: { currency: "GBP" } });
check("create a goal called holiday for 2000", { kind: "tool", tool: "createGoal", args: { name: "Holiday", target: 2000 } });
check("add a goal called new car for £15,000", { kind: "tool", tool: "createGoal", args: { name: "New Car", target: 15000 } });

console.log("\ncontrol:");
check("stop", { kind: "control", control: "stop" });
check("be quiet", { kind: "control", control: "stop" });
check("stop talking", { kind: "control", control: "mute" });
check("what can you do", { kind: "control", control: "help" });

console.log("\nmust fall through to the AI agent:");
check("why did my spending go up last month", { kind: "none" });
check("should I refinance my loan", { kind: "none" });
check("explain my savings rate like I'm five", { kind: "none" });
check("", { kind: "none" });

console.log("\namount parsing:");
const amounts = [
  ["2000", 2000],
  ["£15,000", 15000],
  ["5k", 5000],
  ["two thousand", 2000],
  ["five hundred", 500],
  ["1200.50", 1200.5],
];
for (const [input, expected] of amounts) {
  const got = parseAmount(input);
  if (got === expected) {
    passed++;
    console.log(`  ✓ "${input}" → ${got}`);
  } else {
    failed++;
    console.log(`  ✗ "${input}" → ${got} ≠ ${expected}`);
  }
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) {
  console.error("✗ voice command routing has regressions");
  process.exit(1);
}
console.log("✓ every phrase routes to the action it should");
