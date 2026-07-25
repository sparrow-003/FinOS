# SOICA finOS — AI-Powered Fintech Experience

An AI financial operating system built on the Banfico OBIE Mock Bank APIs for the
Java Hackathon 2026 challenge.

Every figure in the app is fetched from the banking APIs at runtime. There is no
sample dataset in this repository — when the bank is unreachable, pages show empty
states and the reason, never invented numbers.

- **Live at time of writing:** 25 accounts · 212 transactions · 8 months of history
  · 100% categorised · GBP
- **Companion documents:** [`ARCHITECTURE.md`](./ARCHITECTURE.md) (technical design)
  · [`OVERVIEW.md`](./OVERVIEW.md) (product tour, demo script)

---

## Table of contents

1. [Prerequisites](#1-prerequisites)
2. [Quick start](#2-quick-start)
3. [Detailed setup](#3-detailed-setup)
4. [Environment variables](#4-environment-variables)
5. [Running the app](#5-running-the-app)
6. [First login](#6-first-login)
7. [Filling transaction history](#7-filling-transaction-history)
8. [Verifying the installation](#8-verifying-the-installation)
9. [All scripts](#9-all-scripts)
10. [Project structure](#10-project-structure)
11. [Banking API reference](#11-banking-api-reference)
12. [Optional: Supabase](#12-optional-supabase)
13. [Optional: AI assistant](#13-optional-ai-assistant)
14. [Optional: MCP server](#14-optional-mcp-server)
15. [Troubleshooting](#15-troubleshooting)
16. [Production build](#16-production-build)
17. [Security notes](#17-security-notes)
18. [Feature checklist](#18-feature-checklist)
19. [FAQ](#19-faq)

---

## 1. Prerequisites

| Requirement | Version | Check | Why |
|---|---|---|---|
| **Node.js** | 22+ (26 tested) | `node --version` | App runtime; scripts need `--experimental-strip-types` |
| **npm** | 10+ | `npm --version` | Package management |
| **Python** | 3.10+ (3.14 tested) | `python --version` | Fraud engine |
| **Bank credentials** | — | see `credentials.md` | Sandbox access |

### Notes

**Node 22 is the floor.** The `verify:bank` and `seed:bank` scripts run TypeScript
directly via `--experimental-strip-types`. On older Node they will fail with an
unknown-flag error. The app itself runs on any Node 20+.

**Python needs no packages.** The fraud engine uses only the standard library —
`http.server`, `json`, `math`, `threading`. There is no `requirements.txt` and no
`pip install` step. If `python` is not on your PATH, try `py` on Windows and adjust
the `fraud` script in `package.json`.

**Bun works too.** A `bun.lock` is present. `bun install` and `bun run dev` work,
but the examples below use npm.

---

## 2. Quick start

For someone who just wants it running:

```sh
# 1. install
npm install

# 2. configure
cp .env.example .env
#    then edit .env and set BANK_USERNAME and BANK_PASSWORD

# 3. run — two terminals
npm run fraud      # terminal 1 → Python fraud engine on http://127.0.0.1:8787
npm run dev        # terminal 2 → app on http://localhost:8080

# 4. verify (optional but recommended)
npm run verify:bank
```

Open <http://localhost:8080>, click **Autofill** on the login page, then **Sign in**.

If the app shows accounts but no spending charts, your bank account has little
history — see [§7 Filling transaction history](#7-filling-transaction-history).

---

## 3. Detailed setup

### 3.1 Clone and install

```sh
git clone <your-repo-url>
cd soica-finos-app
npm install
```

Expect ~53 runtime and ~18 dev dependencies. No global installs are required.

### 3.2 Create your `.env`

```sh
cp .env.example .env
```

Open `.env` and set the two account-specific values:

```dotenv
BANK_USERNAME="nivas.ganesan+aihackathonteame@banfico.com"
BANK_PASSWORD="P2^lJ579%DymG#nCGac8"
```

Everything else in `.env.example` already holds the correct sandbox defaults.

> **Keep the quotes.** The password contains `^`, `%` and `#`. An unquoted `#` can
> be read as the start of a comment by some `.env` parsers, silently truncating the
> password. Vite strips matching surrounding quotes, so quoted values arrive intact.

### 3.3 Verify credentials before starting the app

Fastest way to know your credentials work:

```sh
npm run verify:bank
```

Expected output:

```
env ok — domain=obiebank-sbx.banfico.io tenant=provider user=nivas.ganesan+...

LIVE BANK SNAPSHOT OK  (6693 ms)
  accounts        25   (25 with a non-zero balance)
  transactions    212  (197 out / 15 in)
  categorised     100% (0 fell through to "other")
  months covered  8    (8 distinct categories)
  risk signals    31/212 scored above zero by the Python engine, 1 high-risk
  currency        GBP
  liquid total    65308.44 GBP

✓ all checks passed — the app will show live data
```

If this fails, the app will also fail. Fix it here first — the error messages are
more direct than the UI's.

### 3.4 Start the Python fraud engine

```sh
npm run fraud
```

```
[fraud] python engine listening on http://127.0.0.1:8787
```

Confirm it independently:

```sh
curl http://127.0.0.1:8787/health
# {"ok": true, "engine": "python", "users": 0, "alerts": 0}
```

The app runs without it, but every transaction will have `risk = 0` and the Fraud
Detection page will show a `TS fallback` badge instead of `Python engine`.

### 3.5 Start the app

```sh
npm run dev
```

```
VITE v8.1.5  ready in 4873 ms
➜  Local:   http://localhost:8080/
```

If port 8080 is taken, Vite picks the next free port and prints it.

---

## 4. Environment variables

### 4.1 Bank API — required

| Variable | Value | Purpose |
|---|---|---|
| `BANK_API_DOMAIN` | `obiebank-sbx.banfico.io` | Sandbox host |
| `BANK_API_TENANT` | `provider` | Keycloak realm |
| `BANK_CLIENT_ID` | `corebank-spa` | OAuth2 client |
| `BANK_CLIENT_SECRET` | `corebank-spa-password` | OAuth2 client secret |
| `BANK_USERNAME` | your sandbox email | Resource owner |
| `BANK_PASSWORD` | your sandbox password | Resource owner |

These resolve to:

```
https://auth.{BANK_API_DOMAIN}/auth/realms/{BANK_API_TENANT}/protocol/openid-connect/token
https://core-api.{BANK_API_DOMAIN}/api/obie-aisp/v4.0/...
```

All six are read **server-side only**. None is prefixed `VITE_`, so none reaches the
browser bundle.

### 4.2 Fraud engine — optional

| Variable | Default | Purpose |
|---|---|---|
| `FRAUD_SERVICE_URL` | `http://127.0.0.1:8787` | Engine location |

Set this if you run the engine on another port or host:

```sh
python py/fraud_service.py --port 9000
# then in .env:
FRAUD_SERVICE_URL="http://127.0.0.1:9000"
```

### 4.3 Supabase — optional

| Variable | Purpose |
|---|---|
| `SUPABASE_URL` | Project URL (server) |
| `SUPABASE_SERVICE_ROLE_KEY` | Admin key (server only, never exposed) |
| `SUPABASE_PROJECT_ID` | Project reference |
| `SUPABASE_PUBLISHABLE_KEY` | Anon key (server) |
| `VITE_SUPABASE_URL` | Project URL (browser) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Anon key (browser) |
| `VITE_SUPABASE_PROJECT_ID` | Project reference (browser) |
| `DEMO_USER_ID` | UUID used as `user_id` on local inserts |

Without these, goals / rules / workflows persist in a browser-local overlay
instead. Everything still works. See [§12](#12-optional-supabase).

### 4.4 What is *not* an environment variable

The **OpenRouter API key** for the AI assistant is entered in the UI and stored in
the browser. It is deliberately not an env var, so it never touches the server or a
build artifact.

---

## 5. Running the app

### 5.1 Normal development

Two terminals:

```sh
# terminal 1
npm run fraud

# terminal 2
npm run dev
```

### 5.2 What each process does

| Process | Port | Provides | Required? |
|---|---|---|---|
| Vite dev server | 8080 | App, SSR, server functions | Yes |
| Python fraud engine | 8787 | Risk scoring, alert triage | No (degrades) |

### 5.3 Stopping cleanly

`Ctrl+C` in each terminal. If a stale Vite process holds the port on Windows:

```powershell
Get-CimInstance Win32_Process -Filter "Name='node.exe'" |
  Where-Object { $_.CommandLine -like '*vite*' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
```

---

## 6. First login

### 6.1 Autofill

Open <http://localhost:8080>, go to **Sign in**, and click **Autofill** next to the
Sign in button.

This calls a server function that reads `BANK_USERNAME` / `BANK_PASSWORD` and
returns them for the form. The password is therefore in the input field but never
compiled into the JavaScript bundle.

If it reports *"No bank credentials configured"*, `.env` is missing those two
values, or the dev server started before you saved `.env` — restart it.

### 6.2 Sign in

Clicking **Sign in** performs a real OAuth2 password grant against the bank's
Keycloak, then fetches `/accounts` with the new token to prove it works before
adopting it.

**Success:** `Signed in to the bank — 25 live accounts`

**Failure:** a toast containing the bank's own `error_description`, e.g.
`invalid_grant: Invalid user credentials`. You are still let into the app, but the
header badge will read `Sample data` and pages will be empty — the app will not
invent figures to cover a failed login.

### 6.3 Confirming you are on live data

Check the header badge:

| Badge | Meaning |
|---|---|
| `Live · 25 accts` (green, pulsing) | Real bank data |
| `Sample data` (amber) | Bank unreachable — hover for the reason |

Hovering the live badge shows account count, transaction count, fetch time, and
whether the Python engine scored the risks.

### 6.4 Guest mode

**Continue as guest (sample data)** skips bank authentication. It exists for
inspecting the UI without credentials; pages will be empty because there is no
fallback dataset.

---

## 7. Filling transaction history

### 7.1 Why you may need this

A fresh sandbox account has almost no transaction history. Ours started with 15
transactions total — 13 on one account and 1 each on two others. That is enough for
the accounts and balances pages, but leaves spending analysis, monthly trends and
cash flow genuinely empty.

### 7.2 How to fill it

**CLI:**

```sh
npm run seed:bank          # ~200 transactions across 6 months
npm run seed:bank -- 3     # 3 months instead
npm run seed:bank -- 6 <accountId>   # target a specific account
```

**UI:** Settings → Bank Connection → **Fill 6 months of history**.

Expected output:

```
finding the account with the most history…
posting 196 transactions across 6 months → Bills (••••6565)
  196/196

posted   196
failed   0
elapsed  22.6s

✓ done — run `npm run verify:bank` to see the new history
```

### 7.3 What it posts, and why this is not mock data

Records are created through the bank's own
`POST /accounts/{id}/transactions` endpoint and read back through ordinary `GET`
calls. They live at the bank, not in this repository.

We verified the API accepts back-dated records with custom merchant names before
relying on it:

```
requested BookingDateTime: 2026-04-21T16:40:44.098Z
returned  BookingDateTime: 2026-04-21T16:40:44.098Z   ← accepted
```

The generated set is realistic on purpose:

| Kind | Examples | Why |
|---|---|---|
| Income | Northwind Payroll, monthly | Income-vs-expense needs a real inflow |
| Fixed costs | Oakfield Lettings (rent), British Gas, Thames Water | Recurring outflow baseline |
| Everyday | Tesco, Sainsbury's, Pret, Deliveroo, Shell | Category breakdown |
| Subscriptions | Netflix £15.99, Spotify £11.99 | Subscription detection |
| Discretionary | Amazon, Trainline, Vue Cinema, Boots | Category spread |
| Anomalies | £2,480 at 3am (unknown merchant), duplicate pair | Fraud engine signal |

### 7.4 Important cautions

> **Seeding is irreversible.** The Postman collection has no DELETE endpoint.
> Anything posted stays at the bank permanently. The UI confirms before posting; the
> CLI does not.

> **Re-running does not duplicate meaningfully.** Amounts and dates come from a
> fixed seed, so a second run reproduces the same history rather than adding a new
> random set. It will still POST again, so avoid running it repeatedly.

---

## 8. Verifying the installation

Three checks, in order of speed.

### 8.1 Type checking

```sh
npx tsc --noEmit
```

Expected: no output. Currently **0 errors** across ~15,000 lines.

### 8.2 Fraud engine self-check

```sh
npm run fraud:test
```

```
selftest ok — 43 scored, 3 open, 1 high-risk, top signal duplicate
```

20+ assertions covering: obvious fraud scores > 0.7; `new_merchant` fires (proving
leave-one-out profiling works); duplicate charges detected and not auto-dismissed;
routine spending stays quiet; stats internally consistent; review decisions survive
re-scoring; empty input does not crash; small samples produce no absurd sigma.

### 8.3 Live API verification

```sh
npm run verify:bank
```

Runs the application's own snapshot code against the live API and asserts:

| Check | Catches |
|---|---|
| Every account has a real bank nickname | Metadata mapping regressions |
| Valid type enum, 4-digit tail, numeric balance | Field mapping regressions |
| At least one non-zero balance | Balance-selection regressions |
| Debits are negative | Sign-mapping regressions |
| All dates parseable | Date-format regressions |
| No future-dated transactions | Seeder date bugs (warning only) |

Exits non-zero on failure, so it works as a pre-demo gate or CI step.

### 8.4 Route check

With the dev server running:

```sh
for p in / /login /dashboard /accounts /balances /transactions /fraud /spending \
         /cashflow /health /insights /reports /goals /profile /settings \
         /recommendations /categories /search /income /budget /automation \
         /rules /payments /notifications /setup /assistant; do
  printf "%-18s %s\n" "$p" "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:8080$p)"
done
```

All 26 should return `200`.

---

## 9. All scripts

| Script | Command | Purpose |
|---|---|---|
| `dev` | `vite dev` | Dev server on :8080 |
| `build` | `vite build` | Production build |
| `build:dev` | `vite build --mode development` | Unminified build |
| `preview` | `vite preview` | Serve the production build |
| `fraud` | `python py/fraud_service.py` | Fraud engine on :8787 |
| `fraud:test` | `python py/fraud_service.py --selftest` | Engine assertions |
| `verify:bank` | node + strip-types | Live API verification |
| `verify:voice` | node + strip-types | Voice command routing assertions |
| `seed:bank` | node + strip-types | Post history via Transactions API |
| `lint` | `eslint .` | Lint |
| `format` | `prettier --write .` | Format |

### Fraud engine flags

```sh
python py/fraud_service.py --port 9000     # different port
python py/fraud_service.py --host 0.0.0.0  # bind all interfaces
python py/fraud_service.py --selftest      # assertions, then exit
```

### Why the odd script flags

`verify:bank` and `seed:bank` run:

```
node --experimental-strip-types --no-warnings --import ./scripts/register-ts.mjs <script>
```

- `--experimental-strip-types` lets Node execute the app's `.ts` modules directly,
  so the scripts test the *real* integration code rather than a copy
- `--import ./scripts/register-ts.mjs` registers a resolver hook that appends `.ts`
  to the codebase's bundler-style extensionless relative imports, which Node's ESM
  resolver otherwise rejects

---

## 10. Project structure

```
soica-finos-app/
├── src/
│   ├── routes/                      27 pages (~7,500 lines)
│   │   ├── index.tsx                landing
│   │   ├── login.tsx                sign-in + autofill
│   │   ├── dashboard.tsx            unified overview
│   │   ├── accounts.tsx  balances.tsx
│   │   ├── transactions.tsx  categories.tsx  search.tsx
│   │   ├── spending.tsx  income.tsx  cashflow.tsx  health.tsx
│   │   ├── assistant.tsx  insights.tsx  recommendations.tsx
│   │   ├── budget.tsx  goals.tsx
│   │   ├── automation.tsx  rules.tsx  payments.tsx
│   │   ├── fraud.tsx  notifications.tsx  reports.tsx
│   │   └── profile.tsx  settings.tsx  setup.tsx
│   ├── components/
│   │   ├── chat-components.tsx      859  AI response rendering
│   │   ├── app-shell.tsx            413  nav, header, badges
│   │   ├── openrouter-settings.tsx  211  LLM config
│   │   ├── finos-ui.tsx             142  shared primitives
│   │   └── ui/                           shadcn primitives
│   ├── lib/
│   │   ├── data-service.ts          745  hooks + 18 metrics  ← the hub
│   │   ├── bank-live.ts             305  snapshot assembly
│   │   ├── bank-seed.ts             186  history generation
│   │   ├── prefs.ts                 167  preference store
│   │   ├── export.ts                115  CSV
│   │   ├── local-store.ts            64  overlay persistence
│   │   ├── finos-data.ts             65  types + formatters (no data)
│   │   ├── banking/
│   │   │   ├── token-store.ts        187  auth lifecycle
│   │   │   ├── raw-api.ts            202  endpoint wrappers
│   │   │   └── types.ts              156  OBIE types
│   │   ├── ml/predictor.ts          348  forecasting
│   │   ├── chat/chat-engine.ts      271  deterministic assistant
│   │   ├── fraud/                        python client + TS fallback
│   │   └── *.functions.ts                server RPC endpoints
│   └── styles.css
├── py/fraud_service.py              549  fraud engine (stdlib only)
├── scripts/
│   ├── verify-bank.mjs                   live API verification
│   ├── seed-bank.mjs                     history seeding
│   ├── ts-resolve.mjs                    extensionless import resolver
│   └── register-ts.mjs
├── supabase/migrations/             4 SQL migrations
├── public/
│   ├── Hackathon Mock Bank Final.postman_collection.json
│   └── JAVA HACKATHON 2026.pdf
├── ARCHITECTURE.md                  technical design
├── OVERVIEW.md                      product tour + demo script
├── README.md                        this file
├── .env.example
└── credentials.md                   sandbox credentials (gitignored)
```

---

## 11. Banking API reference

All seven endpoints from the Postman collection are used.

### 11.1 Endpoints

| # | Method | Path | Used by |
|---|---|---|---|
| 1 | POST | `/auth/realms/{tenant}/protocol/openid-connect/token` | Login, token refresh |
| 2 | POST | `/accounts` | Settings → Create account; Accounts → Link |
| 3 | GET | `/accounts?type=domestic` | Snapshot (every page) |
| 4 | GET | `/accounts/{id}` | Account detail |
| 5 | GET | `/accounts/{id}/balances` | Snapshot, per account |
| 6 | POST | `/accounts/{id}/transactions` | Settings → Add transaction; seeding |
| 7 | GET | `/accounts/{id}/transactions` | Snapshot, paginated |

### 11.2 Token handling

- Tokens expire in **300 seconds**
- Stored `expiresAt` is set **30 seconds early**, so a 51-request batch cannot
  straddle an expiry
- The grant sends `client_id`, `client_secret`, `username`, `password`,
  `grant_type=password` in an `application/x-www-form-urlencoded` body — the shape
  from the Postman collection
- Refresh-token grant is attempted first when a refresh token is held

### 11.3 Pagination

`GET /accounts/{id}/transactions` returns:

```json
"Pagination": { "total": 209, "pageIndex": 0, "pageSize": 50 }
```

`fetchAllTransactions()` follows `pageIndex` until a short page arrives or
`total` is reached, with a 40-page ceiling. Reading only page 0 truncated a
209-transaction account to 50 — the numbers still looked plausible, which is why
this is explicitly handled and asserted.

### 11.4 Field mapping

| OBIE field | Becomes | Note |
|---|---|---|
| `AccountTypeCode` + `Nickname` | `type` | `SVGS`→savings, `CARD`→credit, text hints |
| `Nickname` / `Description` | `name` | Real bank nickname, not holder name |
| `Account[0].Identification` | `last4` | Last 4 of sort code + account number |
| `Balance[].Amount.Amount` | `balance` | Prefers `CLAV`, then `ITBD` |
| credit/loan balance | negative | App treats these as money owed |
| `CreditDebitIndicator` | amount sign | `Debit` → negative (outflow) |
| `MerchantName` + `TransactionInformation` | `category` | 14 ordered regex rules |
| `BookingDateTime` | `date` | Falls back to `ValueDateTime` |

---

## 12. Optional: Supabase

Without Supabase the app is fully functional — goals, rules and workflows persist in
a browser-local overlay.

### 12.1 Enabling it

1. Create a project at <https://supabase.com>
2. Copy the URL, anon key and service-role key into `.env`
3. Apply the migrations in `supabase/migrations/` (SQL editor or CLI)
4. Set `DEMO_USER_ID` to a UUID from `auth.users`

### 12.2 Migrations

| File | Creates |
|---|---|
| `20260725000001_create_linked_accounts.sql` | Linked accounts |
| `20260725000002_create_account_tables.sql` | Accounts, balances, transactions cache |
| `20260725000003_create_feature_tables.sql` | Goals, notifications, budgets, payments, workflows, rules |
| `20260725000004_create_user_settings.sql` | Per-user settings |

All tables have row-level security enabled with per-user policies.

### 12.3 How the app decides

`getAdminDb()` returns `null` unless both `SUPABASE_URL` and
`SUPABASE_SERVICE_ROLE_KEY` are set. Server functions then return `[]`, and the
client overlay takes over. Create handlers return `persisted: boolean`, and only
`persisted: false` rows are remembered locally — so no double-counting when a real
DB is present.

---

## 13. Optional: AI assistant

### 13.1 Without a key

The assistant works out of the box using a deterministic intent engine
(`src/lib/chat/chat-engine.ts`, 271 lines) covering ~40 patterns. It answers with
real figures from your live data.

### 13.2 With an OpenRouter key

1. Get a key at <https://openrouter.ai>
2. Open `/assistant`
3. Click the settings icon and paste the key

Default model: `google/gemini-2.0-flash-exp:free`.

The key is stored **in your browser** and never sent to the app server. The system
prompt is built from your live analytics — account count, income, expenses, savings
rate, health score, flagged transactions — so answers reference your actual
position.

### 13.3 Voice — speak to it, and it speaks back

Voice works with **no API key and no internet**, because commands are matched
locally before anything is sent to a model.

**Two microphones:**

| Where | Behaviour |
|---|---|
| Header (every page) | Voice commands — navigate, query, change settings. Anything it can't handle locally is forwarded to the assistant and answered there. |
| Assistant page | Same, plus dictation — speech that isn't a command becomes a question for the agent. |

**Speaking back:** the speaker button in the assistant header toggles voice
replies. When on, every new answer is read aloud. Say **"stop"** to interrupt, or
**"stop talking"** to turn replies off entirely.

**What you can say** (all verified by `npm run verify:voice`):

| Say | What happens |
|---|---|
| "Open my transactions" | Navigates to `/transactions` |
| "Show fraud alerts" | Navigates to `/fraud` |
| "Show income vs expense" | Navigates to `/income` |
| "What's my net worth?" | Runs `getAnalytics`, reads the answer |
| "How much did I spend on groceries?" | Runs `getTransactions` filtered by category |
| "Are there any fraud alerts?" | Runs `getFraudAlerts` |
| "Read my goals" | Runs `getGoals` |
| "Create a goal called Holiday for 2000" | Creates the goal — name and amount parsed from speech |
| "Switch to dark mode" | Changes the theme |
| "Change currency to euros" | Reformats every amount app-wide |
| "Stop" | Stops speaking |
| "What can you do?" | Lists commands |
| Anything else | Forwarded to the AI agent, which has 26 tools |

Amounts are parsed from digits, symbols and words — `2000`, `£15,000`, `5k`,
`"two thousand"`, `"five hundred"` all work.

**Implementation notes:**

- `continuous: true` with auto-restart, because Chrome ends the session on every
  pause — without the restart, hands-free mode dies after the first silence
- Interim results stream into the input box so you see words as you speak
- Long answers are chunked at sentence boundaries; Chrome truncates very long
  utterances
- Markdown is stripped before synthesis, so asterisks and pipes aren't read aloud
- Speaking is cancelled when listening starts, so the assistant never transcribes
  itself

**Browser support:** Chromium (Chrome, Edge) is best. Safari is partial. Firefox
has no `SpeechRecognition`, so the mic button hides itself and only speech output
remains.

---

## 14. Optional: MCP server

`mcp-server.ts` (120 lines) exposes this bank account to external AI agents over
the Model Context Protocol.

Tools: `get_accounts`, `get_balances`, `get_transactions`, `sync_all`,
`get_status`, `test_connection`.

It reads the same `.env` credentials, so any agent using it sees the same live data
the app does.

---

## 15. Troubleshooting

### `Invalid server function ID: eyJm...`

Stale Vite cache after files changed while the dev server was running.

```powershell
# stop the dev server, then:
Remove-Item -Recurse -Force node_modules\.vite
npm run dev
```

A couple of these during startup warm-up are harmless if page loads still return
200 and the count stops increasing.

### Header badge says `Sample data`

The bank is unreachable. Diagnose directly:

```sh
npm run verify:bank
```

Common causes:

| Cause | Fix |
|---|---|
| Wrong credentials | Check `BANK_USERNAME` / `BANK_PASSWORD` |
| Password truncated at `#` | Wrap the value in double quotes |
| Dev server started before `.env` was saved | Restart it |
| Sandbox down | Retry; verify prints the HTTP status |

### Fraud page shows `TS fallback`

The Python engine is not reachable.

```sh
curl http://127.0.0.1:8787/health   # expect {"ok": true, ...}
npm run fraud                        # start it
```

If it runs on another port, set `FRAUD_SERVICE_URL` in `.env`.

### Analytics pages are empty but accounts show

Your bank account has too little transaction history. See
[§7](#7-filling-transaction-history).

### `--experimental-strip-types` is not recognised

Node is older than 22.

```sh
node --version
```

The app still runs; only `verify:bank` and `seed:bank` need the newer Node.

### `Cannot find module '.../token-store'`

You are running a script without the resolver hook. Use the npm script rather than
invoking node directly:

```sh
npm run verify:bank     # not: node scripts/verify-bank.mjs
```

### Port 8080 already in use

Vite picks the next free port and prints it. To force one:

```sh
npx vite dev --port 3000
```

### `npx eslint` reports hundreds of formatting errors

That is the pre-existing repo baseline — untouched files fail too
(`finos-data.ts` 341, `dashboard.tsx` 97). Fix with `npm run format` as a
standalone commit; doing it mixed with feature work buries real changes in a
reformat.

### Toasts do not appear

`<Toaster />` must be mounted in `src/routes/__root.tsx`. It was missing at one
point, which made every success message silent.

### Currency changes but only after navigating

`AppShell` must call `usePrefs()`. Subscribing there re-renders every page on a
preference change instead of only on navigation.

---

## 16. Production build

```sh
npm run build
npm run preview
```

Build output goes to `.output/` (Nitro). The default target is Cloudflare, set in
`vite.config.ts` through `@lovable.dev/vite-tanstack-config`.

### Deployment checklist

1. Set all `BANK_*` variables in the host's secret store — do not ship `.env`
2. Deploy `py/fraud_service.py` separately and point `FRAUD_SERVICE_URL` at it
3. Set Supabase variables if you want server-side persistence
4. Run `npm run verify:bank` against the production environment
5. Rotate the sandbox credentials — they have been in git history

### Note on the fraud engine in production

`ThreadingHTTPServer` from the standard library is fine for a demo and for
single-user load. For real traffic put it behind a WSGI/ASGI server and a process
manager, or port the scoring functions into the app process.

---

## 17. Security notes

### 17.1 Credential boundary

| Secret | Location | Reaches browser |
|---|---|---|
| `BANK_PASSWORD` | `.env`, server only | No |
| `BANK_CLIENT_SECRET` | `.env`, server only | No |
| `SUPABASE_SERVICE_ROLE_KEY` | `.env`, server only | No |
| Bank access token | Server memory | No |
| OpenRouter key | Browser localStorage | Yes (user-supplied) |

The Autofill button is a deliberate exception: it fetches sandbox credentials
through a server function on click, so they populate the form without being
compiled into the bundle.

### 17.2 Action required — `.env` is in git history

`.gitignore` now covers `.env` and `credentials.md`, but that does not untrack a
file already committed:

```sh
git rm --cached .env
git commit -m "stop tracking .env"
```

Then **rotate the bank credentials**, since they exist in the repository's history.

### 17.3 Input validation

Every server function validates with Zod, with bounded numerics
(`months: z.number().min(1).max(12)`) and enums for status transitions.

### 17.4 Destructive actions

Gated behind a promise-based confirmation dialog: workflow / rule / goal deletion,
workflow execution, device revocation, settings reset, and history seeding — which
is explicitly labelled irreversible because the API has no DELETE.

---

## 18. Feature checklist

### Core requirements — 11 of 11

- [x] Portal with home page and login page
- [x] Fetch and display account information
- [x] Retrieve balances
- [x] Retrieve transaction history
- [x] Unified dashboard view
- [x] Spending summaries
- [x] Monthly spending analysis
- [x] Category-wise expenditure insights
- [x] Income vs expense trends
- [x] Unusual spending detection
- [x] Financial health observations

### Bonus features — 15 of 15

- [x] Chatbot / conversational assistant
- [x] Natural language financial queries
- [x] Predictive analytics
- [x] Budget recommendations
- [x] Savings goals
- [x] Subscription detection
- [x] AI-generated financial coaching
- [x] Voice-enabled interaction
- [x] Personalized dashboards
- [x] Multi-account analytics
- [x] Fraud / anomaly detection
- [x] Workflow automation
- [x] GenAI-powered financial assistant
- [x] MCP / AI Agent integration
- [x] Real-time notifications

### API coverage — 7 of 7

- [x] Token · [x] Create account · [x] List accounts · [x] Account by ID
- [x] Balances · [x] Create transaction · [x] Transactions by ID

---

## 19. FAQ

**Is there really no mock data?**
No. `src/lib/finos-data.ts` was over 700 lines of fabricated accounts and
transactions; it is now 65 lines of types and formatters. A repo-wide search for
mock or sample datasets returns zero results. When the bank is unreachable, hooks
return empty arrays plus the error rather than a fallback dataset.

**Then why does the app have 212 transactions when the sandbox had 15?**
Because we posted the rest through the bank's own
`POST /accounts/{id}/transactions` endpoint. They live at the bank and are read
back through `GET` like anything else. See [§7](#7-filling-transaction-history).

**Do I need the Python engine?**
No, but without it every transaction has `risk = 0` and the Fraud page shows
`TS fallback`. We chose an honest zero over a random score.

**Do I need Supabase?**
No. Goals, rules and workflows fall back to a browser-local overlay.

**Do I need an OpenRouter key?**
No. The assistant falls back to a deterministic intent engine that still answers
with real figures.

**Can I undo seeded transactions?**
No. The Postman collection has no DELETE endpoint.

**Why is a salary dated in the future?**
One record from before the date clamp was added. Pinning payday to day-28 produced
a future date when run on the 25th. Fixed in the seeder; the existing record cannot
be deleted, so `verify:bank` reports it as a warning.

**Why do the scripts use `--experimental-strip-types`?**
So they execute the application's real TypeScript modules rather than a duplicated
copy — the verification actually tests the shipping code path.

**Which files should I read first?**
`src/lib/data-service.ts` (the hub), `src/lib/bank-live.ts` (API mapping), and
`py/fraud_service.py` (the AI engine). Then `ARCHITECTURE.md`.

---

## Built with

TanStack Start · React 19 · TypeScript · Tailwind CSS 4 · TanStack Query ·
TanStack Router · Recharts · Zod · Sonner · Lucide · Python 3 (stdlib) ·
Supabase (optional) · OpenRouter (optional)

## Documents

| Document | Contents |
|---|---|
| [`README.md`](./README.md) | Setup, configuration, scripts, troubleshooting |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | Layers, data flow, sequences, decisions, trade-offs |
| [`OVERVIEW.md`](./OVERVIEW.md) | Product tour, requirement coverage, demo script |
