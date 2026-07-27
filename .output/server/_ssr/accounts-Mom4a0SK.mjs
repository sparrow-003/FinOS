import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as currency } from "./finos-data-BLqsQJS8.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { h as useLinkAccount, k as useTransactions, r as useAccounts } from "./data-service-DDW9E8Qu.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { A as Search, C as SlidersHorizontal, Dt as CircleCheck, Ft as Calendar, Gt as ArrowUpRight, L as Plus, Lt as Building2, St as CreditCard, Yt as ArrowDownRight, ct as Landmark, f as TrendingUp, it as LoaderCircle, kt as ChevronRight, n as X, o as Wallet } from "../_libs/lucide-react.mjs";
import { a as SheetTitle, i as SheetHeader, n as SheetContent, o as useDebounce, r as SheetDescription, t as Sheet } from "./use-debounce-Bnv64o9r.mjs";
import { t as useRateLimit } from "./use-rate-limit-CKEqgVY2.mjs";
import { c as Area, h as Tooltip, m as ResponsiveContainer, n as AreaChart } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/accounts-Mom4a0SK.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TYPE_ICON = {
	checking: Wallet,
	savings: Wallet,
	credit: CreditCard,
	loan: Landmark,
	investment: TrendingUp
};
var BANKS = [
	{
		id: "mockbank",
		name: "Mock Bank (OBIE)",
		desc: "Open banking sandbox · GBP",
		icon: Building2
	},
	{
		id: "plaid",
		name: "Connect via Plaid",
		desc: "10,000+ banks (coming soon)",
		icon: Building2
	},
	{
		id: "chase",
		name: "Chase",
		desc: "Checking, savings, credit",
		icon: Building2
	},
	{
		id: "boa",
		name: "Bank of America",
		desc: "Checking, savings, credit",
		icon: Building2
	},
	{
		id: "wells",
		name: "Wells Fargo",
		desc: "Checking, savings, credit",
		icon: Building2
	},
	{
		id: "citi",
		name: "Citi",
		desc: "Checking, savings, credit",
		icon: Building2
	},
	{
		id: "capitalone",
		name: "Capital One",
		desc: "Checking, savings, credit",
		icon: Building2
	},
	{
		id: "amex",
		name: "American Express",
		desc: "Credit cards",
		icon: CreditCard
	},
	{
		id: "schwab",
		name: "Charles Schwab",
		desc: "Brokerage, checking",
		icon: TrendingUp
	}
];
function AccountsPage() {
	const { data: accounts = [] } = useAccounts();
	const linkAccountMut = useLinkAccount();
	const [active, setActive] = (0, import_react.useState)("");
	const [open, setOpen] = (0, import_react.useState)(false);
	const [linking, setLinking] = (0, import_react.useState)(null);
	const [success, setSuccess] = (0, import_react.useState)(null);
	const [queryRaw, setQueryRaw] = (0, import_react.useState)("");
	const query = useDebounce(queryRaw, 300);
	const [dateRange, setDateRange] = (0, import_react.useState)("30d");
	const [customStart, setCustomStart] = (0, import_react.useState)("");
	const [customEnd, setCustomEnd] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (accounts.length > 0 && !accounts.find((a) => a.id === active)) setActive(accounts[0].id);
	}, [accounts, active]);
	const account = accounts.find((a) => a.id === active) ?? accounts[0] ?? null;
	const { data: allTxs = [] } = useTransactions();
	const nowMs = Date.now();
	const filteredByDate = (0, import_react.useMemo)(() => {
		if (!account) return [];
		const rows = allTxs.filter((t) => t.accountId === active);
		if (dateRange === "7d") return rows.filter((t) => nowMs - new Date(t.date).getTime() < 6048e5);
		if (dateRange === "30d") return rows.filter((t) => nowMs - new Date(t.date).getTime() < 2592e6);
		if (dateRange === "90d") return rows.filter((t) => nowMs - new Date(t.date).getTime() < 7776e6);
		if (dateRange === "custom" && customStart && customEnd) {
			const s = new Date(customStart).getTime();
			const e = new Date(customEnd).getTime() + 864e5;
			return rows.filter((t) => {
				const d = new Date(t.date).getTime();
				return d >= s && d <= e;
			});
		}
		return rows;
	}, [
		allTxs,
		active,
		dateRange,
		customStart,
		customEnd,
		nowMs,
		account
	]);
	const rows = (0, import_react.useMemo)(() => filteredByDate.sort((a, b) => +new Date(b.date) - +new Date(a.date)), [filteredByDate]);
	const inflow = (0, import_react.useMemo)(() => rows.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0), [rows]);
	const outflow = (0, import_react.useMemo)(() => Math.abs(rows.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0)), [rows]);
	const chartData = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const t of rows) {
			const day = t.date.slice(0, 10);
			map.set(day, (map.get(day) ?? 0) + Math.abs(t.amount));
		}
		return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([day, amount]) => ({
			day: day.slice(5),
			amount
		}));
	}, [rows]);
	const linkAccountRateLimited = useRateLimit(async (bankId) => {
		const nicknames = [
			"Everyday",
			"Savings",
			"Bills",
			"Holiday Fund",
			"Rainy Day",
			"Emergency"
		];
		const nickname = nicknames[Math.floor(Math.random() * nicknames.length)];
		return linkAccountMut.mutateAsync(nickname);
	}, 3, 6e4);
	const linkAccount = (0, import_react.useCallback)(async (bankId) => {
		setLinking(bankId);
		setSuccess(null);
		try {
			const newAccount = await linkAccountRateLimited.call(bankId);
			if (!newAccount) {
				setSuccess("Rate limit reached. Please wait before linking another account.");
				setTimeout(() => setSuccess(null), 4e3);
				return;
			}
			setActive(newAccount.id);
			setSuccess(`Connected ${newAccount.bank} — ${newAccount.name}`);
			setOpen(false);
			setTimeout(() => setSuccess(null), 4e3);
		} catch (e) {
			console.error("Failed to link account:", e);
		} finally {
			setLinking(null);
		}
	}, [linkAccountMut, linkAccountRateLimited]);
	const filteredAccounts = (0, import_react.useMemo)(() => {
		if (!query.trim()) return accounts;
		const q = query.toLowerCase();
		return accounts.filter((a) => a.bank.toLowerCase().includes(q) || a.name.toLowerCase().includes(q) || a.last4.includes(q));
	}, [accounts, query]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Accounts",
				title: "All accounts",
				description: "Every bank, card, loan, and investment — unified.",
				right: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setOpen(true),
					className: "hidden sm:inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), " Link account"]
				})
			}),
			success && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border border-success/30 bg-success/10 text-success shadow-lg animate-in slide-in-from-right-2 fade-in-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm font-medium",
					children: success
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open,
				onOpenChange: setOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
					side: "right",
					className: "w-full sm:max-w-md p-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-6 border-b border-border",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Link a bank account" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Securely connect your bank or choose a specific institution." })] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)]",
						children: BANKS.map((b) => {
							const Icon = b.icon;
							const isLinking = linking === b.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								disabled: isLinking,
								onClick: () => linkAccount(b.id),
								className: "w-full flex items-center gap-3 p-3 rounded-xl border border-border hover:border-primary/40 hover:bg-muted/30 transition-all text-left disabled:opacity-50",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "size-10 rounded-lg bg-primary/10 grid place-items-center shrink-0 text-primary",
										children: isLinking ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-sm font-semibold",
											children: b.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs text-muted-foreground",
											children: b.desc
										})]
									}),
									!isLinking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4 text-muted-foreground shrink-0" })
								]
							}, b.id);
						})
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 mb-4 flex-wrap",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex-1 max-w-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								placeholder: "Search accounts...",
								value: queryRaw,
								onChange: (e) => setQueryRaw(e.target.value),
								className: "w-full pl-9 pr-8 h-10 rounded-xl border border-border bg-card text-sm outline-none focus:border-primary transition-colors"
							}),
							queryRaw && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setQueryRaw(""),
								className: "absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" })
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-1.5 text-xs",
						children: [
							"7d",
							"30d",
							"90d",
							"custom"
						].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setDateRange(r),
							className: cn("px-3 py-1.5 rounded-lg font-semibold border transition-all", dateRange === r ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover:border-primary/40"),
							children: r === "custom" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "size-3 inline" }) : r
						}, r))
					}),
					dateRange === "custom" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "date",
								value: customStart,
								onChange: (e) => setCustomStart(e.target.value),
								className: "h-9 px-3 rounded-lg border border-border bg-card text-xs outline-none focus:border-primary"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "date",
								value: customEnd,
								onChange: (e) => setCustomEnd(e.target.value),
								className: "h-9 px-3 rounded-lg border border-border bg-card text-xs outline-none focus:border-primary"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "size-4 text-muted-foreground" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid lg:grid-cols-[320px_1fr] gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2",
					children: [
						"checking",
						"savings",
						"credit",
						"loan",
						"investment"
					].map((type) => {
						const list = filteredAccounts.filter((a) => a.type === type);
						if (!list.length) return null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] font-semibold uppercase tracking-widest text-muted-foreground px-1 py-2",
							children: type
						}), list.map((a) => {
							const Icon = TYPE_ICON[a.type];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setActive(a.id),
								className: cn("w-full p-3 rounded-xl border text-left transition-all mb-2", a.id === active ? "border-primary bg-primary/5 shadow-glow" : "border-border bg-card hover:border-primary/40"),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "size-9 rounded-lg grid place-items-center shrink-0",
											style: {
												background: `${a.color}20`,
												color: a.color
											},
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-sm font-semibold truncate",
												children: a.bank
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[11px] text-muted-foreground truncate",
												children: [
													a.name,
													" · •••• ",
													a.last4
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: cn("text-sm font-bold tabular-nums", a.balance < 0 && "text-destructive"),
											children: currency(a.balance, { compact: true })
										})
									]
								})
							}, a.id);
						})] }, type);
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-6",
					children: account ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-6 rounded-2xl border border-border shadow-card",
						style: { background: `linear-gradient(135deg, ${account.color}20, transparent)` },
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-widest",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "size-3.5" }),
											" ",
											account.bank,
											" · ",
											account.type
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 text-2xl font-bold font-display",
										children: account.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-muted-foreground mt-1",
										children: ["Account •••• ", account.last4]
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] uppercase tracking-widest text-muted-foreground",
											children: "Balance"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: cn("text-4xl font-bold font-display tabular-nums", account.balance < 0 && "text-destructive"),
											children: currency(account.balance)
										}),
										account.limit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs text-muted-foreground mt-1",
											children: [
												"of ",
												currency(account.limit, { compact: true }),
												" limit"
											]
										}),
										account.apr && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs text-muted-foreground mt-1",
											children: [account.apr, "% APR"]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 rounded-lg bg-background/60",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[10px] uppercase tracking-widest text-muted-foreground",
											children: [
												"Inflow (",
												dateRange,
												")"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-lg font-bold text-success",
											children: currency(inflow)
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 rounded-lg bg-background/60",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[10px] uppercase tracking-widest text-muted-foreground",
											children: [
												"Outflow (",
												dateRange,
												")"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-lg font-bold text-destructive",
											children: currency(outflow)
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 rounded-lg bg-background/60",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] uppercase tracking-widest text-muted-foreground",
											children: "Net"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: cn("text-lg font-bold", inflow - outflow >= 0 ? "text-success" : "text-destructive"),
											children: currency(inflow - outflow)
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 rounded-lg bg-background/60",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] uppercase tracking-widest text-muted-foreground",
											children: "Transactions"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-lg font-bold",
											children: rows.length
										})]
									})
								]
							}),
							chartData.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-4 h-20",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
									width: "100%",
									height: "100%",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
										data: chartData,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
												id: "acctArea",
												x1: "0",
												y1: "0",
												x2: "0",
												y2: "1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
													offset: "0%",
													stopColor: account.color,
													stopOpacity: .3
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
													offset: "100%",
													stopColor: account.color,
													stopOpacity: 0
												})]
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
												type: "monotone",
												dataKey: "amount",
												stroke: account.color,
												strokeWidth: 2,
												fill: "url(#acctArea)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
												contentStyle: {
													background: "hsl(var(--card))",
													border: "1px solid hsl(var(--border))",
													borderRadius: 8,
													fontSize: 12
												},
												formatter: (v) => currency(v)
											})
										]
									})
								})
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-card border border-border rounded-xl shadow-card overflow-hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-6 py-4 border-b border-border flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "font-bold font-display",
								children: [
									"Transactions (",
									rows.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1 text-xs text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "size-3 text-success" }),
									" ",
									currency(inflow),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDownRight, { className: "size-3 text-destructive ml-2" }),
									" ",
									currency(outflow)
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "divide-y divide-border max-h-[500px] overflow-y-auto",
							children: [rows.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-6 py-3 flex items-center justify-between text-sm hover:bg-muted/40",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-medium",
									children: t.merchant
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-muted-foreground capitalize",
									children: [
										t.category,
										" · ",
										new Date(t.date).toLocaleDateString()
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: cn("font-semibold tabular-nums", t.amount > 0 && "text-success"),
									children: currency(t.amount)
								})]
							}, t.id)), rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "px-6 py-12 text-center text-sm text-muted-foreground",
								children: "No transactions in this period."
							})]
						})]
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-12 grid place-items-center text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-6 animate-spin mb-2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: "Loading accounts…"
						})]
					})
				})]
			})
		]
	});
}
//#endregion
export { AccountsPage as component };
