# SOICA finOS — Architecture

Technical architecture for the AI-powered fintech experience built on the Banfico
OBIE Mock Bank APIs.

- **Deliverable:** Architecture overview (Hackathon deliverable #2)
- **Stack:** TanStack Start (React 19 SSR) · TypeScript · Tailwind CSS 4 · Python 3 (stdlib)
- **Live figures at time of writing:** 25 accounts, 212 transactions, 8 months of
  history, 100% categorised, GBP

---

## Table of contents

1. [Design principles](#1-design-principles)
2. [System diagram](#2-system-diagram)
3. [Layer map](#3-layer-map)
4. [The snapshot: one call, one truth](#4-the-snapshot-one-call-one-truth)
5. [Authentication and token lifecycle](#5-authentication-and-token-lifecycle)
6. [OBIE payload mapping](#6-obie-payload-mapping)
7. [The Python fraud engine](#7-the-python-fraud-engine)
8. [Analytics pipeline](#8-analytics-pipeline)
9. [AI layer](#9-ai-layer)
10. [State management](#10-state-management)
11. [Persistence strategy](#11-persistence-strategy)
12. [Module reference](#12-module-reference)
13. [Request sequences](#13-request-sequences)
14. [Failure modes](#14-failure-modes)
15. [Performance characteristics](#15-performance-characteristics)
16. [Security model](#16-security-model)
17. [Verification strategy](#17-verification-strategy)
18. [Design decisions and trade-offs](#18-design-decisions-and-trade-offs)
19. [Known limitations](#19-known-limitations)
20. [Extension points](#20-extension-points)

---

## 1. Design principles

Four rules shaped every structural decision in this codebase.

### 1.1 No invented data

There is no sample dataset in the repository. `src/lib/finos-data.ts` is 65 lines
of TypeScript types and three formatting helpers — it was over 700 lines of
fabricated accounts and transactions, and all of it was deleted.

The consequence is enforced at the hook layer: when the bank is unreachable,
`useBankSnapshot()` returns **empty arrays plus the error string**, never a
plausible-looking fallback. A header badge switches from `Live · N accts` to
`Sample data` so the state is always visible on screen.

This is stricter than it sounds. It means an empty page is an acceptable outcome
and a fabricated number is not. Every figure a judge sees on screen can be traced
to an HTTP response.

### 1.2 One fetch, one source of truth

Twenty-seven route files need account and transaction data. Rather than let each
page fetch independently — which produced N+1 request storms and pages that
disagreed with each other — there is exactly one server function that assembles
everything, and every page reads from that one cached result.

### 1.3 Honest degradation

Every dependency can fail: the bank, the Python engine, Supabase, the LLM. For
each one the app has a defined behaviour that is *stated in the UI*, not silently
papered over:

| Dependency | If unavailable | How the user knows |
|---|---|---|
| Bank API | Empty data | Header badge → `Sample data` + reason |
| Python engine | `risk = 0` on all transactions | Fraud page badge → `TS fallback` |
| Supabase | Local overlay persistence | Rows still work, no error shown |
| OpenRouter LLM | Deterministic local chat engine | Assistant answers, no chart specs |

### 1.4 Leave a runnable check

Non-trivial logic ships with the smallest thing that fails if the logic breaks:

- `npm run fraud:test` — 20+ assertions over the scoring engine
- `npm run verify:bank` — runs the app's own snapshot code against the live API
  and asserts the mapping, exits non-zero on failure

---

## 2. System diagram

```
┌──────────────────────────────────────────────────────────────────────────┐
│  BROWSER                                                                 │
│                                                                          │
│  27 routes (src/routes/*.tsx)                                            │
│    dashboard · accounts · balances · transactions · categories · search   │
│    spending · income · cashflow · health · assistant · insights          │
│    recommendations · budget · goals · automation · rules · payments      │
│    fraud · notifications · reports · profile · settings · setup          │
│                                     │                                    │
│                                     ▼                                    │
│  ┌────────────────────────────────────────────────────────────────────┐  │
│  │  src/lib/data-service.ts   (745 lines — the hub)                   │  │
│  │                                                                    │  │
│  │  useBankSnapshot()  ← the single live fetch, TanStack Query cached  │  │
│  │    ├─ useAccounts()          ├─ useLiveAnalytics()                 │  │
│  │    ├─ useTransactions()      ├─ useRemoteBudgets()   (derived)     │  │
│  │    ├─ useDataSource()        └─ useRemoteNotifications() (derived) │  │
│  │                                                                    │  │
│  │  useGoals / useRemoteRules / useRemoteWorkflows  (user-created)    │  │
│  └────────────────────────────────────────────────────────────────────┘  │
│         │                            │                    │              │
│  localStorage                  server functions      localStorage        │
│  (prefs.ts)                    (RPC over HTTP)       (local-store.ts)    │
└─────────┼────────────────────────────┼────────────────────┼──────────────┘
          │                            ▼                    │
          │   ┌──────────────────────────────────────────────────────────┐
          │   │  SERVER (Nitro / TanStack Start)                         │
          │   │                                                          │
          │   │  live.functions.ts     getBankSnapshot · bankLogin       │
          │   │                        seedBankHistory · getDemoCreds    │
          │   │  bank.functions.ts     linkBankAccount · createBankTx    │
          │   │  ml.functions.ts       detectFraud · reviewFraudAlert    │
          │   │                        getPrediction · chatMessage       │
          │   │                                                          │
          │   │  bank-live.ts (305)    snapshot assembly + mapping       │
          │   │  bank-seed.ts (186)    history generation via POST       │
          │   │  token-store.ts (187)  OAuth2 password grant + refresh   │
          │   └──────────┬────────────────────────┬──────────────────────┘
          │              │                        │
          │              ▼                        ▼
          │   ┌─────────────────────┐   ┌──────────────────────────────┐
          │   │  OBIE MOCK BANK     │   │  PYTHON FRAUD ENGINE         │
          │   │  banfico sandbox    │   │  py/fraud_service.py (549)   │
          │   │                     │   │  127.0.0.1:8787              │
          │   │  auth.  → token     │   │                              │
          │   │  core-api. →        │   │  POST /score                 │
          │   │    accounts         │   │  POST /review                │
          │   │    balances         │   │  GET  /health                │
          │   │    transactions     │   │                              │
          │   └─────────────────────┘   │  9 signals · stdlib only     │
          │                             └──────────────────────────────┘
          │   ┌─────────────────────┐   ┌──────────────────────────────┐
          └── │  SUPABASE (opt.)    │   │  OPENROUTER (opt.)           │
              │  goals · rules      │   │  gemini-2.0-flash-exp:free   │
              │  workflows          │   │  browser-held key            │
              └─────────────────────┘   └──────────────────────────────┘
```

---

## 3. Layer map

Six layers, each with a single responsibility.

### Layer 1 — Presentation (`src/routes/*.tsx`, `src/components/*.tsx`)

27 route files, ~7,500 lines. Pages are pure consumers: they call hooks, render,
and dispatch mutations. No page contains a `fetch` call or an API URL.

Notable components:

| Component | Lines | Role |
|---|---|---|
| `chat-components.tsx` | 859 | Renders AI responses: charts, metrics, tables, diagrams |
| `app-shell.tsx` | 413 | Sidebar nav (8 groups), header, live/sample badge, theme toggle |
| `openrouter-settings.tsx` | 211 | LLM key entry and model selection |
| `finos-ui.tsx` | 142 | `SectionHeading`, `StatCard`, `RiskBadge` primitives |
| `confirm-dialog.tsx` | 62 | Promise-based confirmation used before destructive actions |
| `filter-bar.tsx` | 59 | Shared date-range + search filter |

### Layer 2 — Data service (`src/lib/data-service.ts`, 745 lines)

The only layer that both the UI and the server boundary touch. Owns:

- The snapshot query and every hook derived from it
- `computeAnalytics()` — 18 financial metrics from raw transactions
- Mutation hooks with cache invalidation and overlay bookkeeping
- Query key constants (`SNAPSHOT_QK`, `QK`)

### Layer 3 — Server functions (`*.functions.ts`)

TanStack Start RPC endpoints. These are the trust boundary: bank credentials and
the Supabase service-role key exist only here.

| File | Lines | Exports |
|---|---|---|
| `live.functions.ts` | 81 | `getBankSnapshot`, `bankLogin`, `seedBankHistory`, `getDemoCredentials` |
| `ml.functions.ts` | 147 | `detectFraud`, `reviewFraudAlert`, `getPrediction`, `getRecurringTxns`, `getCategoryPredictions`, `chatMessage`, `storeApiKey`, `getApiKey` |
| `bank.functions.ts` | 145 | `linkBankAccount`, `createBankTx`, `fetchAccountBalance`, `testBankConnection` |
| `workflows.functions.ts` | 103 | CRUD for workflows and rules |
| `goals.functions.ts` | 57 | CRUD + `contributeToGoal` |
| `notifications.functions.ts` | 42 | Read/dismiss (DB path only) |
| `payments.functions.ts` | 24 | `createPayment`, `listPayments` |
| `setup.functions.ts` | 135 | Schema bootstrap helpers |

All inputs are validated with Zod. An unvalidated server function does not exist
in this codebase.

### Layer 4 — Integration (`src/lib/bank-live.ts`, `bank-seed.ts`, `banking/`)

Where OBIE's wire format becomes the app's domain model.

| File | Lines | Role |
|---|---|---|
| `bank-live.ts` | 305 | Snapshot assembly, pagination, type inference, categorisation |
| `banking/token-store.ts` | 187 | Token lifecycle, password grant, runtime login |
| `banking/raw-api.ts` | 202 | Thin endpoint wrappers with retry |
| `bank-seed.ts` | 186 | Deterministic history generation via POST |
| `banking/types.ts` | 156 | OBIE response types and DTOs |
| `banking/normalizer.ts` | 100 | Legacy DTO mapping |

### Layer 5 — Intelligence (`py/`, `src/lib/ml/`, `src/lib/chat/`)

| File | Lines | Role |
|---|---|---|
| `py/fraud_service.py` | 549 | Anomaly detection, 9 signals, HTTP service |
| `src/lib/ml/predictor.ts` | 348 | Forecasting, regression, Holt-Winters, recurrence |
| `src/lib/chat/chat-engine.ts` | 271 | Deterministic intent-based assistant |
| `src/lib/ml/anomaly-detector.ts` | 172 | TypeScript fallback scorer |
| `src/lib/openrouter.ts` | 138 | LLM client, system prompt, response parsing |
| `src/lib/fraud/fraud-detector.ts` | 195 | Fallback batch scoring + stats |

### Layer 6 — Client persistence (`prefs.ts`, `local-store.ts`)

| File | Lines | Role |
|---|---|---|
| `prefs.ts` | 167 | Preferences store, `useSyncExternalStore`, theme/currency application |
| `local-store.ts` | 64 | Create/delete/patch overlay for rows without a DB |
| `export.ts` | 115 | CSV generation and download |
| `session.ts` | 29 | Sign-in state |

---

## 4. The snapshot: one call, one truth

### 4.1 Why

Before this design each page fetched independently. With 25 accounts a single page
visit produced 51 sequential HTTP calls (1 accounts + 25 balances + 25
transactions), each with 3 retries. Pages disagreed because they fetched at
different moments, and the transactions page silently fell back to fabricated data
because its condition (`accountId.startsWith("bank-")`) was never true for the
aggregate view.

### 4.2 How

`fetchBankSnapshot()` in `src/lib/bank-live.ts`:

```
1. GET /accounts?type=domestic                        1 call
2. Promise.all([
     Promise.allSettled(balances  for each account),   N calls, parallel
     Promise.allSettled(transactions for each account) N calls, parallel + paged
   ])
3. Map to Account[] / Transaction[]
4. POST :8787/score  → attach risk scores             1 call
5. Return { accounts, transactions, currency, fetchedAt, scoredBy, warnings }
```

`Promise.allSettled` is deliberate: one account failing its balance lookup must not
void the other 24. Failures accumulate into `warnings[]` and surface in the UI
rather than throwing.

### 4.3 Pagination

The transactions endpoint pages at 50 with a `Pagination.total` field. Reading only
page 0 truncated an account holding 209 transactions down to 50 — the numbers still
*looked* plausible, which is the dangerous kind of bug.

`fetchAllTransactions()` follows `pageIndex` until either a short page arrives or
`all.length >= total`, with a 40-page ceiling as a runaway guard.

### 4.4 Caching

```ts
staleTime: 120_000        // 2 minutes; tokens live 5
refetchOnWindowFocus: false
retry: 1
```

Two minutes keeps data fresh without hammering the sandbox, and sits comfortably
inside the 300-second token lifetime.

---

## 5. Authentication and token lifecycle

### 5.1 Two sign-in paths

**Configured credentials** — `BANK_USERNAME` / `BANK_PASSWORD` from `.env`, used by
`getAccessToken()` on demand.

**Runtime login** — `loginWithCredentials()` accepts whatever was typed on the login
page, and only adopts the resulting token *after* proving it works:

```
1. POST token endpoint with the supplied credentials
2. On failure  → throw with the bank's own error_description
3. On success  → GET /accounts with the new token
4. If that 200s → adopt as the active token
5. Return { expiresIn, accounts }
```

Step 3 matters. A token can be issued and still be useless; validating before
adopting means a bad login fails loudly at the login screen rather than as an empty
dashboard.

### 5.2 Grant form

The proven-working shape from the Postman collection — credentials in the body:

```
grant_type=password
client_id=corebank-spa
client_secret=corebank-spa-password
username=<user>
password=<pass>
Content-Type: application/x-www-form-urlencoded
```

Basic-auth also works against this Keycloak, but the body form matches the
collection and is what the error handling is written against.

### 5.3 Expiry

Tokens live 300 seconds. `expiresAt` is stored 30 seconds early:

```ts
expiresAt: Date.now() + (expires_in ?? 300) * 1000 - 30_000
```

An in-flight batch of 51 requests cannot straddle an expiry. The seeder re-fetches
the token once per batch of 8 POSTs for the same reason.

---

## 6. OBIE payload mapping

The sandbox's shape does not match the app's domain model. Four mappings do the
work, all in `bank-live.ts`.

### 6.1 Account type

OBIE sends `AccountTypeCode` (`CACC`, `SVGS`, `CARD`, `LOAN`) plus a human
`Nickname` and `Description`. Codes are checked first, then text hints:

```ts
SVGS → savings   CARD/CRED/CCRD → credit   LOAN → loan   INVE/SCUR → investment
/(saving|rainy day|emergency|holiday fund|nest egg|isa)/ → savings
default → checking
```

An earlier version read `AccountType`/`AccountSubType`, fields this API never
returns — so every account rendered as "checking", named after the account holder,
with a zero balance.

### 6.2 Balance selection

`GET /balances` returns an array with `Type` discriminators (`CLAV`, `ITBD`) and a
nested `Amount.Amount` string. Preference order: `CLAV` → `ITBD` → first available.

Credit and loan balances are forced negative — the app's net-worth arithmetic
treats them as money owed:

```ts
const owed = type === "credit" || type === "loan";
const signed = owed ? -Math.abs(magnitude)
             : bal.indicator === "Debit" ? -magnitude
             : magnitude;
```

### 6.3 Transaction sign

`CreditDebitIndicator` becomes the sign. Debits are outflows:

```ts
amount: t.CreditDebitIndicator === "Credit" ? magnitude : -magnitude
```

Every spending analytic depends on this; without it all 18 metrics are wrong.

### 6.4 Categorisation

14 ordered regex rules over `MerchantName + TransactionInformation +
ProprietaryBankTransactionCode`. Merchant category codes are unreliable in the
sandbox (nearly everything is `1711`), so text wins. Current hit rate: **100%**,
zero falling through to `other`.

```
groceries · dining · fuel · subscription · rent · utilities · salary
transfer · entertainment · health · travel · education · investment · shopping
```

---

## 7. The Python fraud engine

`py/fraud_service.py`, 549 lines, standard library only — no pip install.

### 7.1 Why a separate service

Three reasons: the challenge explicitly rewards AI capability, statistical code is
clearer in Python, and process isolation means a scoring bug cannot take the web
app down. The cost is one more process to run, mitigated by an explicit fallback
and a UI badge.

### 7.2 Signals

| Signal | Threshold | Weight | Detects |
|---|---|---|---|
| `amount_zscore` | 2.5σ | 0.25 | Statistical outlier vs personal mean |
| `duplicate` | 0.5 | 0.22 | Identical merchant+amount within 60 min |
| `new_merchant` | 0.5 | 0.20 | First-ever transaction with this merchant |
| `high_amount_ratio` | 0.5 | 0.15 | Over 1.5× typical transaction |
| `hour_anomaly` | 2.0σ | 0.10 | Unusual hour for this user |
| `rare_merchant` | 0.5 | 0.10 | 1–2 prior transactions |
| `velocity` | 0.2 | 0.10 | Large share of weekly spend |
| `weekend_unusual` | 0.5 | 0.05 | Large weekend spend, weekday pattern |
| `category_deviation` | 0.5 | 0.05 | 3× the category average |

```
score = min(1, Σ weight × min(1, value / threshold))   for signals over threshold
```

### 7.3 Leave-one-out profiling

The original TypeScript scorer built the behaviour profile from *all* transactions
including the one being scored. A first-time merchant therefore always appeared in
`knownMerchants`, so `new_merchant` — the second-heaviest signal at weight 0.20 —
could never fire in batch mode.

Python excludes each transaction from its own baseline, in O(1) via running sums:

```python
m  = n - 1
s  = profile["sumAmount"]   - amount
sq = profile["sumSqAmount"] - amount * amount
mean = s / m
std  = sqrt(max(0, sq / m - mean * mean))
merchant_count = profile["merchantFrequency"].get(key, 0) - 1
```

### 7.4 Small-sample guard

A standard deviation computed from fewer than 5 transactions is noise. With three
transactions the engine reported "8949σ from your mean" — arithmetically true,
analytically worthless. Below `MIN_SAMPLE = 5` the z-score signal is suppressed and
the ratio and velocity signals carry the weight.

### 7.5 Adaptive threshold

The alerting bar tightens as history accumulates:

```
< 10 transactions → 0.25      < 50 → 0.30      < 200 → 0.35      else → 0.40
```

### 7.6 API

| Route | Purpose |
|---|---|
| `POST /score` | Batch scoring → alerts + aggregate stats |
| `POST /review` | Mark an alert `reviewed` / `dismissed` / `open` |
| `GET /health` | Liveness, user count, alert count |

Review decisions survive re-scoring: `handle_score` carries forward any
`reviewed`/`dismissed` status for matching alert IDs, so triage is not lost on the
next sync.

---

## 8. Analytics pipeline

`computeAnalytics()` in `data-service.ts` derives 18 metrics from the snapshot,
memoised on `[accounts, transactions]`.

### 8.1 Metrics

**Position** — `totalLiquidity`, `totalDebt`, `totalInvestments`, `netWorth`
**Flow** — `monthlyIncome`, `monthlyExpenses`, `monthlySavings`, `savingsRate`
**Breakdown** — `spendByCategory`, `spendByMerchant`, `dailySpending`,
`monthlyIncomeExpense`, `weekendVsWeekday`
**Forward** — `cashflowForecast` (6 actual + 6 projected)
**Risk** — `healthScore`, `flaggedTransactions`, `anomalies`, `subscriptions`

### 8.2 Health score

Four weighted components, 0–100:

| Component | Max | Formula |
|---|---|---|
| Savings rate | 30 | `min(30, savingsRate × 1.2)` |
| Debt burden | 25 | `max(0, 25 − debtRatio × 30)` |
| Emergency runway | 25 | `min(25, monthsOfExpenses × 5)` |
| Risk exposure | 20 | `max(0, 20 − flaggedCount × 3)` |

### 8.3 Forecasting (`ml/predictor.ts`, 348 lines)

`linearRegression` (with r²), `exponentialSmoothing`, `holtWinters` (triple
exponential), `detectSeasonality`, `computeVolatility`, `predictNextValue`,
`detectRecurringTransactions`, `predictCategorySpending`, `classifyMerchant`.

### 8.4 Derived features

Two features have no banking API, so they are computed rather than invented:

**Budget recommendations** — observed monthly spend per category + 10% headroom,
normalised by the real date span so a two-week sample is not treated as a month:

```ts
const months = Math.max(1, spanDays / 30);
monthly = Math.max(10, round(((total / months) * 1.1) / 10) * 10);
```

**Notifications** — generated from live data only: risk ≥ 60 transactions, debits
over 2× the running average, balances under £100, detected subscriptions. Read and
dismissed state lives in `prefs`.

---

## 9. AI layer

Three cooperating tiers.

### 9.1 Fraud detection — Python

Always-on statistical scoring. No API key, no network egress. See §7.

### 9.2 Conversational assistant — LLM with local fallback

```
User message
  │
  ├─ OpenRouter key present?
  │    ├─ yes → callOpenRouter(buildSystemPrompt(liveContext), message)
  │    │          └─ parseAIResponse() → text + optional chart/metric specs
  │    └─ no  → chatMessage server fn → processMessage() (deterministic)
  │
  └─ AIResponseRenderer (859 lines) renders text, charts, metrics, tables
```

Default model: `google/gemini-2.0-flash-exp:free`. The key is entered in the UI and
held in the browser — it is never an env var and never reaches the server.

The system prompt is built from live analytics, so the model reasons about the
user's actual position rather than generic advice.

### 9.3 Local chat engine — deterministic

`src/lib/chat/chat-engine.ts`, 271 lines. Intent matching over ~40 recognised
patterns (balance, spending, budget, cashflow, anomaly, advice…) with a memory
module for conversation context. Guarantees the assistant answers with real
numbers even with no API key and no internet.

### 9.4 Voice

`src/lib/voice.ts` wraps the Web Speech API — `isSpeechSupported`,
`createRecognizer`, `speak` — for dictation and spoken replies.

---

## 10. State management

Four stores, chosen by data lifetime.

| Store | Mechanism | Holds | Lifetime |
|---|---|---|---|
| Server cache | TanStack Query | Bank snapshot, DB rows | 2 min stale |
| Preferences | `prefs.ts` + localStorage | Theme, currency, toggles | Permanent |
| Overlay | `local-store.ts` + localStorage | User rows without a DB | Permanent |
| Component | `useState` | Modals, forms, filters | Mount |

### 10.1 Why `useSyncExternalStore` for preferences

Preferences must be readable by non-React code — `finos-data.currency()` is a plain
function called from dozens of render paths and cannot use a hook. So the store is
a module-level object with a subscriber set, exposed through
`useSyncExternalStore`.

Hydration is handled by starting at defaults on both server and client, then
calling `hydratePrefs()` in a `__root.tsx` effect. Server and first client render
therefore agree; the stored values apply immediately after. No mismatch warning,
no flash of the wrong theme committed to the SSR HTML.

`AppShell` subscribes via `usePrefs()`, so a currency change re-renders every page
instantly instead of only on navigation.

### 10.2 Single owner for the dark class

The header theme toggle and Settings › Appearance both used to write
`documentElement.classList` from separate `useState`, so whichever mounted last
won. Both now write to `prefs.theme`; `applyToDocument()` is the only function that
touches the class.

---

## 11. Persistence strategy

Data falls into three buckets.

### 11.1 Bank-owned

Accounts, balances, transactions. Never cached to disk, always re-fetched. The bank
is authoritative.

### 11.2 Application rows

Goals, rules, workflows, payments. Supabase when configured (4 migrations, RLS
policies, `DEMO_USER_ID` for local dev), otherwise the local overlay.

The overlay problem it solves: server functions fall back to returning `[]` without
a DB, so a created row vanished on the next refetch — the classic "button looks
wired but does nothing". Now create handlers return `persisted: boolean`, and only
`persisted: false` rows are remembered locally:

```ts
onSuccess: (row) => {
  if (row?.persisted === false) rememberCreated("workflows", row);
  qc.invalidateQueries({ queryKey: ["workflows"] });
}
```

`applyOverlay()` merges: `server rows + locally-created − locally-deleted`, with
`patchOverlayRow()` for in-place edits such as goal contributions. When a real DB
is configured the overlay stays empty and can be deleted outright.

### 11.3 Client preferences

Theme, currency, language, security toggles, notification read state,
recommendation decisions, profile edits, revoked devices. Device-local by design.

---

## 12. Module reference

### Entry points

| File | Lines | Role |
|---|---|---|
| `src/routes/__root.tsx` | 170 | Shell, head meta, `hydratePrefs()`, `<Toaster />`, auth gate |
| `src/components/app-shell.tsx` | 413 | Nav, header, live badge, theme toggle |
| `src/lib/data-service.ts` | 745 | Hook layer and analytics |

### Route sizes (largest first)

| Route | Lines | Focus |
|---|---|---|
| `income.tsx` | 610 | Income vs expense trends |
| `spending.tsx` | 572 | Spending analysis + predictions |
| `balances.tsx` | 553 | Per-account balance drill-down |
| `fraud.tsx` | 524 | Alerts, signals, triage |
| `budget.tsx` | 512 | Budget planner |
| `cashflow.tsx` | 428 | Forecast |
| `accounts.tsx` | 344 | Account list + linking |
| `payments.tsx` | 338 | Payment workflows |
| `categories.tsx` | 334 | Category breakdown |
| `dashboard.tsx` | 311 | Unified overview |
| `settings.tsx` | 275 | Preferences + bank operations |
| `assistant.tsx` | 257 | AI chat |

### Scripts

| Script | Purpose |
|---|---|
| `dev` | Vite dev server, :8080 |
| `build` | Production build |
| `fraud` | Python engine, :8787 |
| `fraud:test` | Engine self-check |
| `verify:bank` | Live API end-to-end verification |
| `seed:bank` | Post history via the Transactions API |
| `lint` / `format` | ESLint / Prettier |

`verify:bank` and `seed:bank` run TypeScript directly under
`--experimental-strip-types` with a resolver hook (`scripts/ts-resolve.mjs`) that
appends `.ts` to the codebase's extensionless relative imports.

---

## 13. Request sequences

### 13.1 Login → dashboard

```
User clicks Autofill
  → getDemoCredentials()            server reads BANK_USERNAME/PASSWORD
  → form filled                     password never in the JS bundle

User clicks Sign in
  → bankLogin({ username, password })
      → POST auth token endpoint
      → GET /accounts to validate
      → adopt token, return { expiresIn, accounts }
  → toast "Signed in — 25 live accounts"
  → qc.removeQueries(["bank"])      drop anything stale
  → navigate /dashboard

Dashboard mounts
  → useBankSnapshot()
      → getBankSnapshot()
          → 1 + 25 + 25 calls (parallel) + 1 scoring call
  → useLiveAnalytics() computes 18 metrics
  → cards, charts, badge render
```

### 13.2 Fraud triage

```
Fraud page mounts
  → useTransactions() (cached snapshot)
  → detectFraud({ userId, transactions })
      → POST :8787/score  → alerts + stats     (engine badge: Python)
      → on failure: TS fallback                (engine badge: TS fallback)

User clicks "Not fraud"
  → onMutate: patch the cached alert in place  (no refetch — rate limit is 3/min)
  → reviewFraudAlert({ alertId, status })
      → POST :8787/review  → status persisted in the engine
```

### 13.3 Seeding history

```
Settings → Fill 6 months of history
  → confirm dialog (irreversible — no DELETE endpoint)
  → seedBankHistory({ months: 6 })
      → find the account with most existing history
      → planTransactions(6)  → 196 records, fixed seed
      → POST in batches of 8, fresh token per batch
      → { posted: 196, failed: 0 }
  → invalidate snapshot → 212 transactions across 8 months
```

---

## 14. Failure modes

| Failure | Detection | Behaviour | Visible cue |
|---|---|---|---|
| Bad credentials | Token 401 | Login shows the bank's `error_description` | Toast with reason |
| Token expired mid-batch | 30 s early refresh | Transparent re-auth | None |
| One account's balance fails | `allSettled` rejection | Other 24 unaffected | `warnings[]` |
| Bank fully down | Snapshot throws | Empty data + error | Badge → `Sample data` |
| Python engine down | Connection refused | `risk = 0`, no fake scores | Badge → `TS fallback` |
| Supabase absent | `getAdminDb()` → null | Local overlay | None (rows work) |
| No LLM key | Key check | Deterministic engine | Assistant still answers |
| Rate limit hit | `useRateLimit` | Cached data retained | No visual change |
| >50 transactions | `Pagination.total` | Follows pages | None |

---

## 15. Performance characteristics

### 15.1 Measured

| Operation | Time | Notes |
|---|---|---|
| Full snapshot (25 accounts) | ~5–7 s | 51 HTTP calls, parallel |
| Token acquisition | ~400 ms | Cached 270 s |
| Fraud scoring (212 tx) | ~200 ms | Local Python |
| Analytics computation | <10 ms | Memoised, in-process |
| Seed 196 transactions | ~23 s | Batches of 8 |

### 15.2 Where the time goes

The snapshot is dominated by sandbox latency, not by our code. Sequential fetching
would take 51 × ~150 ms ≈ 7.6 s *plus* retries; parallelising collapses it to
roughly the slowest single call plus overhead.

The 2-minute `staleTime` means a normal session makes one snapshot call, not one
per page.

### 15.3 Scaling limits

| Dimension | Current | Ceiling | Then what |
|---|---|---|---|
| Accounts | 25 | ~100 | Batch or lazy-load per account |
| Transactions | 212 | ~2,000 | 40-page cap; add server-side windowing |
| Fraud scoring | 212 | ~10,000 | O(n) profile, O(n) dup buckets; numpy if needed |
| Concurrent users | 1 | — | Token store is process-global, needs per-session keying |

---

## 16. Security model

### 16.1 Credential boundary

| Secret | Location | Reaches browser |
|---|---|---|
| `BANK_PASSWORD` | `.env`, server only | No |
| `BANK_CLIENT_SECRET` | `.env`, server only | No |
| `SUPABASE_SERVICE_ROLE_KEY` | `.env`, server only | No |
| Bank access token | Server memory | No |
| OpenRouter key | Browser localStorage | Yes (user-supplied) |

The Autofill button is the one deliberate exception: it fetches the sandbox
credentials through a server function on click, so they are in the form field but
never compiled into the bundle.

### 16.2 Input validation

Every server function validates with Zod. Bounded numerics where it matters
(`months: z.number().min(1).max(12)`), enums for status transitions.

### 16.3 Destructive-action gating

`useConfirm()` returns a promise, so confirmation is a normal `await` before the
mutation. Applied to: workflow/rule/goal deletion, workflow execution, device
revocation, settings reset, and history seeding — which is explicitly flagged
irreversible because the API has no DELETE.

### 16.4 Known issue

`.env` is tracked in git history. `.gitignore` now covers it, but that does not
untrack it. Requires `git rm --cached .env` plus credential rotation before any
public push.

---

## 17. Verification strategy

No test framework — two runnable checks that fail loudly instead.

### 17.1 `npm run fraud:test`

Builds a synthetic profile (40 routine grocery runs), injects known anomalies, then
asserts:

- Obvious fraud scores > 0.7 and opens an alert
- `new_merchant` fires — proving leave-one-out works
- Duplicate charge is detected and not auto-dismissed
- Routine spending stays under 0.5, >60% auto-dismissed
- Stats are internally consistent
- Review decisions survive re-scoring
- Empty input does not crash
- Small samples produce no absurd sigma

### 17.2 `npm run verify:bank`

Runs the application's own `fetchBankSnapshot()` against the live API and asserts:

- Every account has a real bank nickname (not a generated placeholder)
- Valid type enum, 4-digit tail, numeric balance
- At least one non-zero balance — catches balance-mapping regressions
- Debits are negative — catches sign regressions
- All dates parseable, none in the future
- Reports categorisation rate, months covered, risk coverage

Exits non-zero on failure, so it works as a pre-demo gate.

### 17.3 Type checking

`npx tsc --noEmit` — currently **0 errors** across ~15,000 lines.

---

## 18. Design decisions and trade-offs

### 18.1 Python service over an in-process TypeScript scorer

**Chose:** separate stdlib Python HTTP service.
**Gained:** clearer statistical code, process isolation, demonstrable AI/ML layer.
**Paid:** a second process to run, a network hop, a fallback path to maintain.
**Mitigation:** explicit `npm run fraud`, UI badge, and honest `risk = 0` when down.

### 18.2 One snapshot over per-page fetching

**Chose:** single aggregate fetch shared by all pages.
**Gained:** no N+1 storms, pages that agree, one place to fix mapping bugs.
**Paid:** a ~6 s first load; no per-page incremental streaming.
**Mitigation:** 2-minute cache, parallel fan-out, loading states.

### 18.3 Empty over fallback data

**Chose:** empty arrays plus a visible error.
**Gained:** no figure on screen is ever invented.
**Paid:** a broken bank means blank pages.
**Mitigation:** badge, per-page empty states, `verify:bank`.

### 18.4 Seeding through the bank's POST API

**Chose:** generate history by POSTing to the real Transactions endpoint.
**Gained:** rich analytics with zero local fixtures — the data is genuinely
API-sourced, satisfying the no-mock constraint.
**Paid:** irreversible (no DELETE endpoint).
**Mitigation:** confirmation dialog, deterministic seed so re-runs reproduce rather
than accumulate, documented plainly.

### 18.5 localStorage overlay over requiring a database

**Chose:** local overlay when Supabase is absent.
**Gained:** every create/delete button works out of the box.
**Paid:** a second persistence path.
**Mitigation:** driven by the server's `persisted` flag; dormant when a DB exists.

### 18.6 CSV over PDF for reports

**Chose:** real CSVs built from live data.
**Gained:** no dependency, honest row counts and byte sizes.
**Paid:** no formatted PDF.
**Rationale:** six fake PDFs with invented "2.4 MB" labels were worse than six real
CSVs.

---

## 19. Known limitations

1. **Single-user token store.** `memoryToken` is process-global. Multi-user needs
   per-session keying.
2. **Sandbox has no DELETE.** Seeded data and test accounts are permanent. One
   future-dated salary exists from before the date clamp was added; `verify:bank`
   reports it as a warning.
3. **No incremental sync.** Every refresh is a full snapshot; the API offers no
   `since` parameter.
4. **Language preference is formatting-only.** It drives `Intl` locale for numbers
   and dates; UI strings are not translated.
5. **Prettier baseline.** `npx eslint` reports formatting errors repo-wide,
   including in untouched files (`finos-data.ts` 341, `dashboard.tsx` 97). Not a
   regression; a full `--fix` would bury real changes in a reformat.
6. **Category rules are English-only** and tuned to this sandbox's descriptions.
7. **Payments are recorded, not executed.** The sandbox exposes AIS, not PIS.

---

## 20. Extension points

### 20.1 Real PIS payments

`payments.functions.ts` already models recipient, amount, frequency and status.
Wiring a payment-initiation API means implementing consent and status polling; the
UI needs no change.

### 20.2 Multi-user

Key `memoryToken` by session ID, move the overlay into Supabase, add per-user
profiles in the Python engine (already keyed by `userId`).

### 20.3 Trained fraud models

The engine's signal table is data, not control flow. Weights could be learned from
`/review` outcomes — every dismissal is a labelled negative — while keeping the
same interface.

### 20.4 Streaming assistant

`callOpenRouter` returns a whole response. Switching to SSE affects only
`openrouter.ts` and the renderer.

### 20.5 Webhooks

Balance polling could become push if the sandbox adds webhooks; `getBankSnapshot`
becomes cache-warming rather than the primary read.

---

## Appendix: file tree

```
src/
├── routes/              27 pages, ~7,500 lines
├── components/
│   ├── chat-components.tsx      859   AI response rendering
│   ├── app-shell.tsx            413   nav, header, badges
│   ├── openrouter-settings.tsx  211   LLM configuration
│   ├── finos-ui.tsx             142   shared primitives
│   ├── confirm-dialog.tsx        62
│   ├── filter-bar.tsx            59
│   └── ui/                             shadcn primitives
├── lib/
│   ├── data-service.ts          745   hooks + analytics
│   ├── bank-api.ts              415   legacy client
│   ├── ml/predictor.ts          348   forecasting
│   ├── bank-live.ts             305   snapshot assembly
│   ├── chat/chat-engine.ts      271   deterministic assistant
│   ├── db-setup.server.ts       220
│   ├── fraud/fraud-detector.ts  195   TS fallback
│   ├── banking/token-store.ts   187   auth lifecycle
│   ├── bank-seed.ts             186   history generation
│   ├── ml/anomaly-detector.ts   172
│   ├── prefs.ts                 167   preference store
│   ├── banking/                        integration layer
│   ├── export.ts                115   CSV
│   ├── local-store.ts            64   overlay
│   └── *.functions.ts                  server RPC
├── integrations/supabase/
└── styles.css

py/fraud_service.py     549   fraud engine
scripts/
├── verify-bank.mjs           live API verification
├── seed-bank.mjs             history seeding
├── ts-resolve.mjs            extensionless import resolver
└── register-ts.mjs
supabase/migrations/     4 SQL migrations
```
