# SOICA finOS — What It Is, How It Works, Why It Matters

---

## What Is It

SOICA finOS is an **AI-native financial operating system** for SMBs and individuals. It aggregates every bank account into one command center, scores every transaction for fraud, forecasts runway in real time, and answers questions like a CFO who never sleeps.

Think of it as the **operating system** for your money — instead of logging into 5 bank portals, a spreadsheet, a budgeting app, and a fraud alert system, you get one login that does everything.

---

## How It Works

### 1. Connect Everything
Link any bank account via **Open Banking (GoCardless/Nordigen)** or use the built-in sandbox — checking, savings, credit cards, loans, investments. All balances and transactions stream into one place automatically.

### 2. See the Big Picture Instantly
The dashboard shows your **net worth, cash position, monthly income/expenses, and financial health score** — all updating live. Charts forecast cash flow 6 months out. ML detects recurring payments you might have forgotten about.

### 3. Analyze Every Angle
- **Spending Analysis** — where your money actually goes, by category and merchant
- **Income vs Expense** — are you trending positive or negative?
- **Cash Flow Forecast** — see runway at a glance
- **Financial Health** — a scored report card with savings rate, debt ratio, and benchmarks

### 4. Ask the AI Assistant
Type or **speak** any question: *"How much did I spend on dining this month?"* or *"Can I afford a $30k car?"* The AI has real-time access to your data and can render charts, tables, and recommendations inline. It doesn't hallucinate — it reads your actual numbers.

### 5. Set Goals That Stick
Create savings goals (emergency fund, vacation, down payment, debt payoff). The system **auto-categorizes** them, projects a monthly savings timeline, and can **auto-distribute** your monthly capacity across unfinished goals. Progress bars show milestone markers at 25/50/75/100%.

### 6. Automate Everything
Build **rules and workflows** without code — *"If balance drops below $1,000, send me a notification"* or *"When a transaction over $500 hits, flag it for review."* A visual condition builder lets you chain multiple triggers and actions.

### 7. Catch Fraud Before It Hurts
A **Python ML service** scores every transaction for anomaly risk in real time. The fraud dashboard surfaces suspicious activity with explainable AI — you see *why* something was flagged, not just that it was.

---

## Why It's Useful

### For Business Owners & Freelancers
| Problem | How SOICA solves it |
|---|---|
| "I don't know my exact cash position right now" | Dashboard shows net worth and liquidity in real time |
| "Fraud slipped through last quarter" | ML-based ScamShield scores every transaction |
| "I can't predict my runway" | Cash flow forecast projects 6 months ahead |
| "I need to approve large payments" | Workflow rules auto-flag and route approvals |
| "My accountant needs reports" | Exportable P&L, cash flow statements, and transaction logs |

### For Individuals & Households
| Problem | How SOICA solves it |
|---|---|
| "Where did my money go this month?" | Spending breakdown by category with charts |
| "Am I saving enough?" | Health score with savings rate benchmarks |
| "Can I afford that vacation?" | Goal planner with timeline projection and capacity calculator |
| "I keep forgetting subscriptions" | ML detects recurring payments automatically |
| "I want a second opinion on my budget" | AI assistant answers anything in plain English |

### Key Differentiators
- **AI-native** — not a spreadsheet with charts bolted on. The assistant reads your live data and takes action.
- **Voice-enabled** — speak commands from any page. *"Open my transactions"* or *"What's my net worth?"*
- **Open banking** — real data, not manual CSV uploads
- **Fraud ML** — Python service running anomaly detection, not just rule-based alerts
- **No-code automation** — condition builders for rules and workflows without writing a line of code
- **28 interconnected pages** — every view links to every other view. Accounts → Transactions → Analytics → AI. No walled gardens.

---

## What a User Session Looks Like

```
1. Sign in → see the dashboard (net worth, cash, health score, cash flow chart)
2. Click "Transactions" → review recent activity, search, filter
3. Ask the AI "How much am I spending on food?" → get chart + breakdown
4. Create a goal "Save $10k for a car" → system auto-categorizes, shows timeline
5. Set a rule "Notify me when dining exceeds $500/mo" → done in 30 seconds
6. Check fraud dashboard → see all flagged transactions with explanations
7. Run a report → export for your accountant
```

---

## What's Next (Roadmap)

| Feature | Why it matters |
|---|---|
| **Real bank data** (GoCardless integration done, wiring in) | Stop using sandbox — see your actual money |
| **Envelope budgeting** | Assign every dollar a job, rollover unspent |
| **PDF/CSV export** | Send reports to your accountant |
| **Mobile responsive** | Check your numbers on the go |
| **Image attachment in chat** | Upload a receipt and ask "Is this in budget?" |
| **Automated tests** | Safety net for continued development |
