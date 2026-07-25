# SOICA finOS — Product Overview

An AI financial operating system that turns raw Open Banking APIs into a single
intelligent command centre for someone's money.

- **Deliverable:** Product / solution overview
- **Challenge:** Build an AI-Powered Fintech Experience (Banfico · Java Hackathon 2026)
- **Live at time of writing:** 25 accounts · 212 transactions · 8 months of history
  · 100% categorised · GBP

---

## Table of contents

1. [The problem](#1-the-problem)
2. [What we built](#2-what-we-built)
3. [The core insight](#3-the-core-insight)
4. [Feature tour](#4-feature-tour)
5. [The AI layer in practice](#5-the-ai-layer-in-practice)
6. [Where every number comes from](#6-where-every-number-comes-from)
7. [Core requirements coverage](#7-core-requirements-coverage)
8. [Bonus features coverage](#8-bonus-features-coverage)
9. [Evaluation criteria mapping](#9-evaluation-criteria-mapping)
10. [The user journey](#10-the-user-journey)
11. [Demo script](#11-demo-script)
12. [What makes this different](#12-what-makes-this-different)
13. [Engineering honesty](#13-engineering-honesty)
14. [Metrics](#14-metrics)
15. [Roadmap](#15-roadmap)

---

## 1. The problem

The brief states it plainly: traditional banking applications provide fragmented
financial information and limited intelligence. Customers struggle to understand
their spending behaviour, get actionable insights, manage money across accounts,
and automate routine activity.

Working with the sandbox made the fragmentation concrete. Consider what a customer
actually faces with 25 accounts:

**Balances are not where the accounts are.** `GET /accounts` returns account
metadata with no balance at all. Getting a net-worth figure means 25 further calls
to `/accounts/{id}/balances`, then parsing a nested array of balance types
(`CLAV`, `ITBD`) to decide which one represents "the balance".

**Transactions are per-account and paginated.** There is no "all my transactions"
endpoint. A unified history means 25 more calls, each potentially paged at 50.

**Nothing is categorised.** Transactions carry a `MerchantName` and a
`TransactionInformation` string. Merchant category codes exist but are effectively
constant in the sandbox — nearly everything is `1711`. Without categorisation
there is no spending analysis at all.

**Direction is encoded, not signed.** Amounts are always positive strings; whether
money left or entered the account lives in a separate `CreditDebitIndicator` field.
Miss that and every spending metric is wrong in a way that still looks plausible.

**No intelligence whatsoever.** No trends, no anomaly flags, no forecast, no
subscription detection. The API is a faithful ledger and nothing more.

So the gap is not "display the API response nicely". The gap is aggregation,
normalisation, categorisation, and then genuine analysis on top.

---

## 2. What we built

A 27-page financial operating system organised into eight areas.

| Area | Pages |
|---|---|
| **Dashboard** | Unified overview |
| **Accounts** | All Accounts · Balances |
| **Transactions** | History · Categories · Search |
| **Analytics** | Spending Analysis · Income vs Expense · Cash Flow · Financial Health |
| **AI Assistant** | Chat · Insights · Recommendations |
| **Budget & Savings** | Budget Planner · Savings Goals |
| **Smart Workflows** | Automation · Rules · Payments |
| **Security & Admin** | Fraud Detection · Notifications · Reports · Profile · Settings · Setup |

Plus a public landing page and a login page with one-click credential autofill.

Behind them:

- **All 7 banking endpoints** wired, including both POST creates
- **A Python fraud engine** scoring every transaction on 9 statistical signals
- **An LLM assistant** grounded in the user's real live figures
- **An MCP server** exposing 6 banking tools to external AI agents
- **Zero fabricated data** — the sample dataset was deleted, not disabled

---

## 3. The core insight

Most hackathon fintech entries are a thin display layer over an API response. The
interesting work is not fetching — it is everything between fetching and insight.

We built that middle layer explicitly, and it is where the product value sits:

```
RAW API                    OUR MIDDLE LAYER              WHAT THE USER SEES
─────────                  ────────────────              ──────────────────
25 accounts, no balances   parallel balance fan-out      net worth, £65,308.44
                           CLAV/ITBD selection
                           credit/loan sign inversion

positive amounts +         CreditDebitIndicator          "you spent £1,240 on
CreditDebitIndicator       becomes the sign               groceries this month"

"Tesco Express"            14 ordered regex rules        category breakdown,
MCC 1711 (useless)         over merchant + info           100% categorised

per-account, paged         pagination + aggregation      one unified history,
transaction lists          across 25 accounts             212 transactions

no risk information        9-signal Python engine        "£2,480 at 3am with a
                           leave-one-out profiling        merchant you've never
                                                          used — 79% risk"

no trends                  18 derived metrics            savings rate, health
                           regression, Holt-Winters       score, 6-month forecast
```

Every row in the right-hand column is something the API cannot tell you and the
customer actually wants to know.

---

## 4. Feature tour

### 4.1 Landing and login

The landing page states the value proposition and routes to sign-in.

The login page is where the "connect your accounts" step of the journey happens.
It has one detail worth calling out: an **Autofill** button beside Sign in. It
fetches the sandbox bank credentials through a server function on click, so the
password reaches the form field but is never compiled into the JavaScript bundle.

Sign-in is a real OAuth2 password-grant call to the bank's Keycloak. It does not
merely accept the form — it fetches `/accounts` with the new token to prove the
token works before adopting it. A wrong password produces the bank's own
`error_description` on screen, not a silent fallback into an empty dashboard.

### 4.2 Dashboard

The unified view the brief asks for: net worth, liquidity, debt, monthly flow,
savings rate, health score, spending by category, recent activity, and flagged
transactions — every figure computed from the live snapshot.

### 4.3 Accounts and Balances

**All Accounts** lists all 25 with real nicknames (Bills, Household, Savings,
Holiday Fund, Emergency), inferred types, sort-code tails, and live balances.
Linking a new account calls `POST /accounts` for real — the account exists at the
bank afterwards.

**Balances** (553 lines) drills into per-account balance detail with credit lines
and totals.

### 4.4 Transactions, Categories, Search

**History** — the unified list across every account, filterable by category and
direction, with CSV export of exactly the filtered view.

**Categories** — spend per category with real proportions.

**Search** — free-text across merchant and category.

### 4.5 Analytics

Four pages, the largest in the app because this is where the intelligence lives.

**Spending Analysis** (572 lines) — category breakdown, merchant ranking, daily
series, weekend-vs-weekday split, plus forward predictions per category.

**Income vs Expense** (610 lines) — month-by-month inflow against outflow, derived
from real salary credits and debit patterns.

**Cash Flow** (428 lines) — six months actual plus six months projected, driven by
observed monthly net position.

**Financial Health** — a 0–100 score from four weighted components: savings rate
(30), debt burden (25), emergency runway (25), risk exposure (20). Not a vanity
number — each component is individually explained on the page.

### 4.6 AI Assistant

**Chat** — natural-language financial queries. With an OpenRouter key it calls an
LLM (default `google/gemini-2.0-flash-exp:free`) with a system prompt built from
the user's live analytics, so answers reference actual figures. Without a key it
falls back to a deterministic intent engine that still answers with real numbers.
Responses can include charts, metric tiles, tables and diagrams, rendered by an
859-line response renderer. Voice input and spoken replies via the Web Speech API.

**Insights** — automatically surfaced observations from the data.

**Recommendations** — ranked actions with estimated monthly impact. Each can be
**applied** or **snoozed**; decisions persist, snoozes expire after 7 days, and the
headline "remaining savings" figure only counts what is still outstanding.

### 4.7 Budget and Savings

**Budget Planner** (512 lines) — budgets are *recommended from real behaviour*:
observed monthly spend per category plus 10% headroom, normalised by the actual
date span so a two-week sample is not mistaken for a month.

**Savings Goals** — create, edit, contribute, delete. **Auto-distribute** splits
the month's spare capacity across unfunded goals weighted by what each still needs,
showing the full plan for confirmation before committing.

### 4.8 Smart Workflows

**Automation** — create IF/THEN workflows with trigger and action, enable/disable,
run on demand, delete. Counters for active, total runs, and paused.

**Rules** — IF/THEN transaction rules with the same lifecycle.

**Payments** — recipient, amount, frequency and status. Recorded rather than
executed, because the sandbox exposes account information (AIS), not payment
initiation (PIS).

### 4.9 Fraud Detection

The security centre, and the strongest AI story in the app.

Every transaction is scored by the Python engine on 9 signals. The page shows
shield status, high-risk count, items under review, weekly trend, and the top
triggering signals across the portfolio. Each alert lists its own reasons in plain
English ("First transaction with LuxeCrypto Ltd", "3 identical charges within 60
minutes") with the raw signal values inspectable underneath.

Alerts are triageable: **Confirm fraud** or **Not fraud** persists to the engine and
survives re-scoring. A badge shows whether Python or the TypeScript fallback did
the scoring, so the provenance of the risk numbers is never ambiguous.

### 4.10 Notifications

Generated entirely from live data — nothing pre-written. Sources: transactions
scoring ≥ 60 risk, debits over twice the running average, balances under £100, and
newly detected subscriptions. Read and dismissed state persists per device.

### 4.11 Reports

Six report types, each a genuine CSV generated from live data at the moment you
click download, with real row counts and real byte sizes shown:

Monthly Statement · Quarterly Overview · Category Breakdown · All Transactions ·
Subscriptions Audit · Accounts Overview.

### 4.12 Profile and Settings

**Profile** — editable name, phone, address, persisted locally; linked institutions
listed from live accounts.

**Settings** — every control does something and survives reload:

- Notifications, security and appearance toggles bound to a persistent store
- Currency (USD/EUR/GBP/INR) reformatting **every amount app-wide, instantly**
- Theme (system/light/dark) with a single owner shared with the header toggle
- Compact mode densifying every layout via one root font-size change
- Device revocation with confirmation
- **Bank operations:** Sync now, Create account (`POST /accounts`), Add transaction
  (`POST /accounts/{id}/transactions`), and Fill 6 months of history

---

## 5. The AI layer in practice

Three tiers, deliberately layered so intelligence never depends on a single
external service.

### 5.1 Statistical anomaly detection — always on

A 549-line Python service, standard library only. No API key, no network egress, no
model download. It builds a per-user behaviour profile and scores each transaction
against it:

| Signal | Weight | Catches |
|---|---|---|
| Amount z-score | 0.25 | Statistical outliers |
| Duplicate charge | 0.22 | Double-billing, card testing |
| New merchant | 0.20 | First-ever payee |
| High amount ratio | 0.15 | Well above typical |
| Hour anomaly | 0.10 | Unusual time of day |
| Rare merchant | 0.10 | Seldom-used payee |
| Velocity | 0.10 | Large share of weekly spend |
| Weekend unusual | 0.05 | Off-pattern weekend spend |
| Category deviation | 0.05 | Far above category norm |

Two engineering details make it actually work:

**Leave-one-out profiling.** The original scorer compared each transaction against
a profile that included itself, so a first-time merchant always appeared already
known and the second-heaviest signal could never fire. Python excludes each
transaction from its own baseline, in O(1) via running sums.

**Small-sample suppression.** A standard deviation from three transactions produced
"8949σ from your mean" — arithmetically correct, analytically meaningless. Below
five samples the z-score signal is suppressed and other signals carry the weight.

### 5.2 Generative assistant — grounded, not generic

The system prompt is assembled from live analytics: account count, monthly income
and expenses, savings rate, health score, flagged transaction count. The model is
therefore reasoning about this person's actual position.

Responses may include structured chart and metric specifications, which the
renderer turns into real visualisations rather than walls of text.

### 5.3 Deterministic fallback — always answers

A 271-line intent engine covering roughly 40 patterns (balance, spending, budget,
cashflow, anomaly, advice, subscriptions…) with conversation memory. With no API
key and no internet, the assistant still answers using real figures.

### 5.4 Predictive analytics

`ml/predictor.ts` (348 lines) provides linear regression with r², exponential
smoothing, Holt-Winters triple exponential smoothing, seasonality detection,
volatility computation, recurring-transaction detection, and per-category spend
prediction.

### 5.5 MCP server — agent-accessible banking

`mcp-server.ts` (120 lines) exposes six tools over the Model Context Protocol:
`get_accounts`, `get_balances`, `get_transactions`, `sync_all`, `get_status`,
`test_connection`. An external AI agent can query this bank account directly —
the brief's "MCP/AI Agent integration" bonus item, implemented rather than
gestured at.

---

## 6. Where every number comes from

The single most important table in this document. The constraint we set was: no
figure on screen may be invented.

| Feature | Source | Live? |
|---|---|---|
| Accounts, nicknames, types, tails | `GET /accounts` | ✅ |
| Balances, net worth, liquidity, debt | `GET /accounts/{id}/balances` | ✅ |
| Transaction history | `GET /accounts/{id}/transactions` (paginated) | ✅ |
| Categories | Derived: 14 rules over merchant + description | ✅ |
| Spending / income / cashflow / health | Derived: 18 metrics from live transactions | ✅ |
| Risk scores, fraud alerts | Python engine over live transactions | ✅ |
| Subscriptions | Detected from recurring live transactions | ✅ |
| Budget recommendations | Derived from observed monthly spend | ✅ |
| Notifications | Generated from live risk, balances, spend | ✅ |
| Reports (CSV) | Generated from live data at download time | ✅ |
| Goals, rules, workflows | User-created (no banking API exists for these) | n/a |
| Theme, currency, toggles | Device preferences | n/a |

### 6.1 What we deleted

`src/lib/finos-data.ts` was over 700 lines of fabricated accounts, transactions,
bills, budgets, goals, notifications, workflows and rules. It is now **65 lines**:
type definitions and three formatting helpers. A repo-wide search for mock or
sample datasets returns zero results.

### 6.2 How we filled history honestly

The sandbox account started with 15 transactions total — 13 on one account, 1 each
on two others. That leaves spending analysis, monthly trends and cash flow
genuinely empty.

Rather than reintroduce fixtures, we populate history **through the bank's own
`POST /accounts/{id}/transactions` endpoint**. We first verified the API accepts
back-dated records with custom merchants:

```
requested BookingDateTime: 2026-04-21T16:40:44.098Z
returned  BookingDateTime: 2026-04-21T16:40:44.098Z   ← accepted
```

Then posted 196 realistic transactions across 6 months — 0 failures. The records
live at the bank and come back through ordinary `GET` calls, so they are API data
by every reasonable definition. The generator is seeded deterministically, so
re-running reproduces the same history instead of accumulating noise.

The set is realistic on purpose: monthly salary and rent so income-vs-expense has
meaning, weekly groceries, fuel, Netflix and Spotify for subscription detection,
utilities, and three deliberate anomalies (a £2,480 charge at 3am with an unknown
merchant, plus a duplicate pair) so fraud detection has genuine signal to find.

### 6.3 When the bank is unreachable

Hooks return **empty arrays plus the error string**. The header badge switches from
`Live · 25 accts` to `Sample data` with the failure reason on hover. Pages show
empty states. Nothing is fabricated to fill the gap.

---

## 7. Core requirements coverage

### 7.1 Financial Data Aggregation

| Requirement | Status | Where |
|---|---|---|
| Portal with home page and login page | ✅ | `/` and `/login` with credential autofill |
| Fetch and display account information | ✅ | `/accounts`, 25 live accounts |
| Retrieve balances | ✅ | Parallel fan-out, `CLAV`/`ITBD` selection |
| Retrieve transaction history | ✅ | `/transactions`, paginated, 212 records |
| Provide a unified dashboard view | ✅ | `/dashboard` |

### 7.2 Financial Insights

| Requirement | Status | Where |
|---|---|---|
| Spending summaries | ✅ | `/spending` |
| Monthly spending analysis | ✅ | `/spending`, `/income`, 8 months covered |
| Category-wise expenditure insights | ✅ | `/categories`, 100% categorised |
| Income vs expense trends | ✅ | `/income` |
| Unusual spending detection | ✅ | `/fraud`, 9-signal Python engine |
| Financial health observations | ✅ | `/health`, 4-component score |

All six insight requirements are met, and the unusual-spending requirement is
answered with a genuine statistical engine rather than a threshold check.

---

## 8. Bonus features coverage

The brief lists 15 optional features. Implemented:

| Bonus feature | Status | Implementation |
|---|---|---|
| Chatbot / conversational assistant | ✅ | `/assistant`, LLM + deterministic fallback |
| Natural language financial queries | ✅ | Live-analytics-grounded system prompt |
| Predictive analytics | ✅ | Regression, Holt-Winters, seasonality, volatility |
| Budget recommendations | ✅ | Derived from observed spend + headroom |
| Savings goals | ✅ | Full CRUD + weighted auto-distribute |
| Subscription detection | ✅ | Recurring-transaction detection |
| AI-generated financial coaching | ✅ | `/recommendations` with apply/snooze |
| Voice-enabled interaction | ✅ | Web Speech API dictation + spoken replies |
| Personalized dashboards | ✅ | Theme, currency, compact mode, persisted |
| Multi-account analytics | ✅ | Aggregated across all 25 accounts |
| Fraud / anomaly detection | ✅ | Python engine, 9 signals, triage workflow |
| Workflow automation | ✅ | `/automation` and `/rules` |
| GenAI-powered financial assistant | ✅ | OpenRouter with chart/metric rendering |
| MCP / AI Agent integration | ✅ | `mcp-server.ts`, 6 banking tools |
| Real-time notifications | ✅ | Generated from live risk, balances, spend |

**15 of 15.**

---

## 9. Evaluation criteria mapping

### Innovation & Creativity — 25%

- Anomaly detection with **leave-one-out statistical profiling**, fixing a class of
  bug where a first-time merchant looks familiar because it was included in its own
  baseline
- **Duplicate-charge detection** weighted to alert on its own — an identical charge
  twice in an hour is worth surfacing even with no other signal
- **Budget recommendations derived from behaviour**, span-normalised so short
  history is not mistaken for a full month
- **Seeding through the bank's own POST API** to satisfy a no-mock-data constraint
  while still having analysable history
- **MCP server**, making the account queryable by external AI agents

### User Experience & Design — 20%

- Every control does something and persists — no decorative buttons
- Data provenance always visible: `Live · 25 accts` versus `Sample data`, and
  `Python engine` versus `TS fallback`
- Currency change reformats the entire app instantly, not on next navigation
- Destructive actions gated behind promise-based confirmation; the irreversible one
  (seeding) says so explicitly
- Compact mode, dark mode with a single owner, empty states everywhere
- Toast feedback on every mutation — the `<Toaster />` was missing entirely at one
  point, making every success message silent

### Technical Implementation — 20%

- One aggregate snapshot replacing 51 sequential calls with parallel fan-out
- Pagination followed to `Pagination.total` — reading page 0 only truncated a
  209-transaction account to 50
- `Promise.allSettled` so one failing account cannot void the other 24
- Token refreshed 30 seconds early so a 51-request batch cannot straddle expiry
- Zod validation on every server function
- **0 TypeScript errors** across ~15,000 lines
- Two runnable verification scripts, both exiting non-zero on failure

### AI Usage Capabilities — 20%

- Python statistical engine, 9 signals, adaptive thresholds, 20+ assertions
- LLM assistant grounded in live figures, rendering charts and metrics
- Deterministic fallback so intelligence never fully depends on an external service
- Forecasting suite: regression with r², Holt-Winters, seasonality, volatility
- Risk scores flow back into the snapshot so every page agrees

### Effective Use of APIs — 10%

All 7 endpoints used, including both POST creates:

| Endpoint | Where |
|---|---|
| `POST` token | Login sign-in |
| `POST /accounts` | Settings → Create account; Accounts → Link |
| `GET /accounts` | Every page, via snapshot |
| `GET /accounts/{id}` | Account detail |
| `GET /accounts/{id}/balances` | Snapshot, per account |
| `POST /accounts/{id}/transactions` | Settings → Add transaction; history seeding |
| `GET /accounts/{id}/transactions` | Snapshot, paginated |

### Presentation & Demo — 5%

Three documents (this one, `ARCHITECTURE.md`, `README.md`), a scripted demo below,
and `npm run verify:bank` as a pre-demo gate that proves live data before you
present.

---

## 10. The user journey

The brief's suggested journey, mapped to what actually happens.

**1. User connects financial accounts** → Login page, Autofill, real OAuth2
password grant, token validated against `/accounts` before adoption.

**2. Application aggregates account and transaction data** → One snapshot: 1
accounts call, 25 parallel balance calls, 25 parallel paginated transaction calls.
~6 seconds for 25 accounts and 212 transactions.

**3. Application analyzes spending behaviour** → 14 categorisation rules (100% hit
rate), 18 derived metrics, 9-signal risk scoring, subscription detection.

**4. User interacts through interactive UI** → 27 pages across 8 areas; drill-down
sheets, filters, CSV export, conversational assistant with voice.

**5. Platform generates recommendations and smart workflows** → Ranked
recommendations with apply/snooze, behaviour-derived budgets, savings goals with
auto-distribute, IF/THEN workflows and rules, generated notifications.

---

## 11. Demo script

Eight minutes, ordered so each step builds on the last.

### Before you start

```sh
npm run fraud          # terminal 1 — the engine must be up for risk scores
npm run dev            # terminal 2
npm run verify:bank    # terminal 3 — proves live data before you present
```

`verify:bank` prints the account list, transaction count, months covered,
categorisation rate and risk coverage. If it exits non-zero, fix that before
demoing rather than discovering it on stage.

### 0:00 — Landing and login (45s)

Open `/`. Note the positioning, then go to Sign in.

Point at the **Autofill** button: "the sandbox credentials are held server-side, so
the password never ships in the JavaScript bundle." Click it, then Sign in.

Call out the toast: **"Signed in — 25 live accounts"**. That number came from a real
`/accounts` call made to validate the token before adopting it.

### 0:45 — Dashboard (1m)

Point at the header badge: **`Live · 25 accts`**. "If the bank were unreachable this
would say Sample data with the reason. There is no fixture dataset in the repo — we
deleted 700 lines of it."

Walk the top row: net worth, liquidity, monthly flow, health score. Note that
balances required 25 separate API calls because `GET /accounts` returns no balance
at all.

### 1:45 — Transactions and categories (1m)

Open `/transactions`. 212 transactions aggregated across 25 accounts — the API has
no "all transactions" endpoint.

Open `/categories`: **100% categorised, zero falling through to "other"**. "Merchant
category codes are effectively constant in this sandbox — nearly everything is
1711 — so categorisation runs on merchant name plus description."

Back on transactions, click **Export** — a real CSV of exactly the filtered rows.

### 2:45 — Analytics (1m15s)

`/spending` — category breakdown, merchant ranking, weekend-vs-weekday.

`/income` — 8 months of income against expense, from real salary credits.

`/health` — the 0–100 score with all four components explained.

Then change **Settings → Currency** to EUR and return: every amount app-wide
reformats immediately.

### 4:00 — Fraud detection (2m) — the centrepiece

Open `/fraud`. Point at the **`Python engine`** badge.

"Every transaction is scored by a 549-line Python service on 9 signals. Two details
made it actually work."

**One:** show a `new_merchant` signal firing. "The original scorer built its profile
from all transactions including the one being scored, so a first-time merchant was
always already known and this signal — the second heaviest — could never fire. We
score each transaction against a baseline that excludes itself."

**Two:** "With three transactions it once reported 8949σ from the mean.
Arithmetically true, analytically useless. Below five samples we suppress the
z-score and let other signals carry the weight."

Expand an alert to show plain-English reasons and raw signal values. Click **Not
fraud** — the decision persists to the engine and survives re-scoring.

Optionally: `npm run fraud:test` — 20+ assertions, including that routine spending
stays quiet.

### 6:00 — AI assistant (1m)

Open `/assistant`. Ask *"where is my money going and what should I change?"*

"The system prompt is built from live analytics — account count, income, expenses,
savings rate, health score — so it reasons about this person's actual position. Add
an OpenRouter key and it's an LLM with chart rendering; without one, a deterministic
intent engine still answers with real numbers."

Use the microphone if the room allows.

### 7:00 — Workflows and the write APIs (1m)

`/automation` — create a workflow, run it, delete it.

`/goals` — **Auto-distribute** shows the exact split across unfunded goals before
committing.

`/settings` → Bank Connection — the write half of the API:

- **Create account** → `POST /accounts`
- **Add transaction** → `POST /accounts/{id}/transactions`
- **Fill 6 months of history** → 196 posts, ~23 seconds

"This is how we have 8 months of history with no mock data. We verified the API
accepts back-dated records, then posted real history through its own endpoint. The
records live at the bank."

### 8:00 — Close

"All 7 endpoints used including both POSTs. 15 of 15 bonus features. Zero
TypeScript errors. Two verification scripts. And no number on screen that didn't
come from the bank or from arithmetic on bank data."

---

## 12. What makes this different

### 12.1 The constraint that shaped everything

"No mock data" is easy to claim and hard to hold. Holding it forced better
engineering:

- It surfaced that `useTransactions()` silently fell back to fixtures because its
  bank-account condition was never true for the aggregate view
- It surfaced that account type mapping read `AccountType`/`AccountSubType`, fields
  this API never returns — every account rendered as "checking", named after the
  account holder, with a zero balance
- It forced the honest-degradation design, which is better UX than a fallback that
  lies

### 12.2 Bugs found by insisting on real data

| Bug | Consequence | Fix |
|---|---|---|
| Profile included the scored transaction | `new_merchant` (weight 0.20) never fired | Leave-one-out, O(1) |
| Pagination ignored | 209 transactions shown as 50 | Follow `Pagination.total` |
| Wrong account-type fields | All accounts "checking", zero balances | Map `AccountTypeCode` + nickname |
| `CreditDebitIndicator` unused | Every spending metric wrong | Sign the amount |
| `<Toaster />` never mounted | Every success toast silent | Mount in root |
| Two owners of the dark class | Theme toggle fought Settings | Single prefs owner |
| Tiny-sample z-score | "8949σ from your mean" | Suppress below 5 samples |
| Seeded salary in the future | Trends skewed | Clamp to past + verify guard |
| `$$5000/mo` in JSX | Double currency symbol | Use the formatter |

### 12.3 Provenance as a feature

Two badges are always visible: data source (`Live` / `Sample data`) and scoring
engine (`Python engine` / `TS fallback`). A user — or a judge — can always tell
where a number came from. Most applications hide this; we think showing it is the
more trustworthy choice for anything touching money.

---

## 13. Engineering honesty

Things a demo would gloss over.

**Payments are recorded, not executed.** The sandbox exposes account information
(AIS), not payment initiation (PIS). The workflow is modelled end to end; the
final bank call does not exist to make.

**Seeding is irreversible.** No DELETE endpoint exists. The UI says so before you
confirm.

**One future-dated transaction exists** at the bank from before the date clamp was
added. `verify:bank` reports it as a warning rather than failing, because it cannot
be removed.

**Single-user token store.** `memoryToken` is process-global; multi-user needs
per-session keying.

**Language preference is formatting only.** It drives `Intl` locale for numbers and
dates; UI strings are not translated.

**Prettier baseline is failing repo-wide**, including untouched files
(`finos-data.ts` 341 errors, `dashboard.tsx` 97). Not a regression from this work; a
full `--fix` would bury real changes in a whole-repo reformat.

**`.env` is in git history.** `.gitignore` now covers it, but that does not untrack
it — `git rm --cached .env` and credential rotation are required before any public
push.

---

## 14. Metrics

### 14.1 Live data

```
accounts        25   (25 with a non-zero balance)
transactions    212  (197 out / 15 in)
categorised     100% (0 fell through to "other")
months covered  8    (8 distinct categories)
risk signals    31/212 scored above zero, 1 high-risk
currency        GBP
liquid total    £65,308.44
snapshot time   ~6s for 51 API calls
```

### 14.2 Codebase

```
routes            27 files, ~7,500 lines
data-service      745 lines (hooks + 18 metrics)
Python engine     549 lines, stdlib only
AI rendering      859 lines
mock data         0 lines  (was 700+)
TypeScript errors 0
dependencies      53 runtime, 18 dev
```

### 14.3 Verification

```
npm run fraud:test     20+ assertions, passing
npm run verify:bank    live end-to-end, passing
npx tsc --noEmit       0 errors
routes serving         27/27 at HTTP 200
```

---

## 15. Roadmap

### Immediate

1. `git rm --cached .env` and rotate credentials
2. Per-session token keying for multi-user
3. Full Prettier pass as a standalone formatting commit

### Near term

4. **Learned fraud weights.** Every "Not fraud" click is a labelled negative. The
   signal table is data, not control flow — weights could be fitted from review
   outcomes behind the same interface.
5. **Streaming assistant.** Switch `callOpenRouter` to SSE; only the client and
   renderer change.
6. **Real PIS payments** when a payment-initiation API is available — the UI needs
   no change, only consent and status polling.

### Longer term

7. Incremental sync if the API gains a `since` parameter
8. Webhook-driven balances instead of polling
9. Multi-currency accounts (`LocalAmount` is already in the payload)
10. Genuine i18n for UI strings, beyond locale formatting

---

## Appendix: at a glance

| | |
|---|---|
| **Pages** | 27 across 8 areas |
| **Banking endpoints used** | 7 of 7 |
| **Core requirements met** | 11 of 11 |
| **Bonus features implemented** | 15 of 15 |
| **Fraud signals** | 9 |
| **Derived metrics** | 18 |
| **Mock data** | none |
| **TypeScript errors** | 0 |
| **Verification scripts** | 2, both exit non-zero on failure |
