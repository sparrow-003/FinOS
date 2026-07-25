# SOICA finOS — Dashboard Build Progress

## Stack
- **TanStack Start** (SSR/SPA), **React 19**, **TypeScript**
- **Recharts** for all charts, **Tailwind CSS v4** + **Radix UI** components
- **OpenRouter** (Gemini 2.0 Flash) for AI chat/insights
- **SQLite** via `better-sqlite3` + Drizzle ORM for persistent data
- **Python fraud service** (Flask) with ML-based anomaly detection
- **GoCardless** (Nordigen) for live bank-account linking
- **Web Speech API** for voice commands

## Navigation Structure (28 routes)

### Dashboard & Overview
| Route | What it does |
|---|---|
| `/dashboard` | Financial command center: net worth, cash position, spending trend chart, recurring transaction detection, ML predictions, savings progress, fraud alerts |
| `/accounts` | All bank/investment accounts, balances, account detail panels |
| `/balances` | Balance snapshot across all accounts with time-travel |

### Transactions
| Route | What it does |
|---|---|
| `/transactions` | Full transaction ledger with search, filter, pagination, inline edit, **Make Transaction** (quick send/receive), bulk selection |
| `/categories` | Category management, spending by category, category CRUD |
| `/search` | Cross-entity search across transactions, accounts, rules, workflows |

### Analytics
| Route | What it does |
|---|---|
| `/spending` | Spending analysis by category, merchant, time period with charts |
| `/income` | Income vs Expense comparison, net savings rate, monthly trends |
| `/cashflow` | Cash flow forecast with projection charts |
| `/health` | Financial health score, ratio analysis, benchmarks |

### AI Assistant
| Route | What it does |
|---|---|
| `/assistant` | Chat with thread persistence (localStorage), streaming responses, tool-calling agent, structured chart/markdown rendering, hidden raw JSON during streaming |
| `/insights` | AI-generated financial insights, anomaly explanations |
| `/recommendations` | Personalized recommendations based on spending patterns |

### Budget & Savings
| Route | What it does |
|---|---|
| `/budget` | Budget planner with category budgets, vs-actual tracking, rollover |
| `/goals` | **8-category savings goals** (emergency, savings, investment, debt, travel, purchase, education), progress milestones (25/50/75/100%), expandable detail panel with timeline projection, monthly contribution tracker, 10 goal templates with auto-fill, AI-powered auto-distribute across unfinished goals, capacity calculator |

### Smart Workflows
| Route | What it does |
|---|---|
| `/automation` | **Category-pill workflow browser** (scheduled/conditional/event/one-time), expandable detail panel with trigger/action details, per-workflow execution logs, inline test panel (sample value against trigger), stats grid (active/runs/success/failed), 12 workflow templates with category+action badges, condition builder (field/op/value rows, AND/OR logic), schedule preview ("Next: Monday") |
| `/rules` | **Condition builder** per rule (field/op/value, AND/OR), test panel, smart suggestions modal, category colors/icons, stats per category |

### Other
| Route | What it does |
|---|---|
| `/payments` | Make payments, scheduled payments, payment history |
| `/fraud` | Fraud detection dashboard with ML anomaly highlights |
| `/notifications` | Notification center with read/unread, dismiss, categories |
| `/reports` | Exportable financial reports |
| `/profile` | User profile and preferences |
| `/settings` | App settings (theme, currency, OpenRouter key, data source) |
| `/setup` | First-run setup wizard |

## Key Architecture Decisions

### AI Chat System (`/assistant`)
- **OpenRouter** as the LLM provider (configurable model key)
- Tool-calling agent with **10 tool-call rounds** and fallback
- System prompt forces structured JSON output via ` ```json ` code blocks
- `parseAIResponse` handles trailing commas, single-quoted keys, surrounding text
- `ChatMarkdown` component renders tables, headers, bold, lists via `react-markdown` + `remark-gfm`
- All data tools return `DATA: { ... }` JSON suffix so the AI can embed chart data
- Raw JSON hidden during streaming via `isGeneratingJson()` heuristic

### Data Layer
- **TanStack Query** for all server state (caching, invalidation, optimistic updates)
- Mock data in `finos-data.ts` with hook wrappers in `data-service.ts`
- SQLite backend also wired up but not primary
- GoCardless bank linking for real account data (token store, sync service, normalizer)

### UI Components (`components/finos-ui.tsx`)
- `StatCard` — metric display with `tone` prop (primary/success/accent/muted), optional bar, sub-label
- `SectionHeading` — consistent section headers
- `AnimatedNumber` — counting animation for metrics
- `ChatMarkdown` — markdown renderer for AI responses with multi-chart grid
- `AIResponseRenderer` — parses structured AI output (text + metrics + charts + insights)
- 40+ Radix UI primitives (dialog, dropdown, popover, tooltip, sheet, accordion, tabs, etc.)

### Voice System
- Web Speech API integration in the app shell
- Voice commands (navigation, common actions) with fallback to AI assistant
- Speaking indicator, mute toggle

## What's Been Built Recently

### Goals Page — Full Rewrite
- Category pills with auto-detection from goal name, color-coded
- 10 goal templates with one-click prefill
- Stats grid (total saved, progress, active count, monthly capacity)
- Progress bars with milestone markers (25/50/75/100%)
- Expandable detail panel: 4-stat grid, timeline projection (month-by-month), contribution history, AI recommendation
- Quick-contribute inline
- Auto-distribute monthly capacity across unfinished goals
- Smart form with live monthly projection while typing

### Automation Page — Full Rewrite
- Category pills (scheduled/conditional/event/one-time) with auto-detection
- Per-workflow execution log side panel
- Inline test panel (sample value against trigger conditions)
- Stats grid (active workflows, total runs, success rate, failed)
- 12 workflow templates with category+action badges
- Condition builder with field/op/value rows and AND/OR logic
- Schedule preview text

### Rules Page — Full Rewrite  
- Condition builder per rule (multi-row, AND/OR)
- Test panel per rule
- Smart suggestions modal
- Category colors and icons
- Per-category stats

### AI Assistant — Polish
- Thread management (localStorage persistence)
- `ChatMarkdown` component for rich rendering
- Multi-chart grid (2-column layout)
- Hidden raw JSON during streaming
- Tool call limit increased 5 → 10
- Better fallback messages
- All tools return structured DATA JSON

## Next Opportunities
- Connect to real backend (replace mock data with SQLite or live bank feeds)
- Responsive layout improvements (mobile nav, sidebar)
- Budget page parity (envelope-style budgeting, rollover, AI suggestions)
- Reports page (P&L statement, cash flow statement, export to PDF/CSV)
- AI chat: follow-up tool context, image attachment, voice-to-chat
- Automated tests (vitest + playwright)
- Performance optimization (React compiler, lazy routes)
- Landing/onboarding flow polish
