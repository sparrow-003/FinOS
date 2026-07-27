import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as currency } from "./finos-data-BLqsQJS8.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { g as useLiveAnalytics, k as useTransactions } from "./data-service-DDW9E8Qu.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as StatCard, r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { A as Search, B as PiggyBank, Gt as ArrowUpRight, H as Percent, Tt as Clock, Yt as ArrowDownRight, f as TrendingUp, n as X, p as TrendingDown, q as MousePointer2 } from "../_libs/lucide-react.mjs";
import { a as SheetTitle, i as SheetHeader, n as SheetContent, o as useDebounce, r as SheetDescription, t as Sheet } from "./use-debounce-Bnv64o9r.mjs";
import { c as Area, d as Bar, h as Tooltip, l as Line, m as ResponsiveContainer, n as AreaChart, o as YAxis, s as XAxis, t as ComposedChart, u as CartesianGrid } from "../_libs/recharts+[...].mjs";
import { t as FilterBar } from "./filter-bar-PWa3kiUI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/income-CEjW87Xv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Income() {
	const live = useLiveAnalytics();
	const { data: txs = [] } = useTransactions();
	const data = live.monthlyIncomeExpense;
	const [detail, setDetail] = (0, import_react.useState)(null);
	const [dateRange, setDateRange] = (0, import_react.useState)("all");
	const [searchRaw, setSearchRaw] = (0, import_react.useState)("");
	const search = useDebounce(searchRaw, 300);
	const filtered = (0, import_react.useMemo)(() => {
		const nowMs = Date.now();
		let rows = [...txs];
		if (dateRange === "30d") rows = rows.filter((t) => nowMs - new Date(t.date).getTime() < 2592e6);
		else if (dateRange === "90d") rows = rows.filter((t) => nowMs - new Date(t.date).getTime() < 7776e6);
		if (search.trim()) {
			const q = search.toLowerCase();
			rows = rows.filter((t) => t.merchant.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
		}
		return rows;
	}, [
		txs,
		dateRange,
		search
	]);
	const incomeTxs = (0, import_react.useMemo)(() => filtered.filter((t) => t.amount > 0).sort((a, b) => +new Date(b.date) - +new Date(a.date)), [filtered]);
	const expenseTxs = (0, import_react.useMemo)(() => filtered.filter((t) => t.amount < 0).sort((a, b) => +new Date(b.date) - +new Date(a.date)), [filtered]);
	const incomeBySource = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const t of incomeTxs) map.set(t.merchant, (map.get(t.merchant) ?? 0) + t.amount);
		return [...map.entries()].map(([merchant, amount]) => ({
			merchant,
			amount: Math.round(amount)
		})).sort((a, b) => b.amount - a.amount);
	}, [incomeTxs]);
	const expenseByCat = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const t of expenseTxs) map.set(t.category, (map.get(t.category) ?? 0) + Math.abs(t.amount));
		return [...map.entries()].map(([cat, amount]) => ({
			category: cat,
			amount: Math.round(amount)
		})).sort((a, b) => b.amount - a.amount);
	}, [expenseTxs]);
	const netByMonth = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const t of filtered) {
			const m = t.date.slice(0, 7);
			const r = map.get(m) ?? {
				income: 0,
				expense: 0
			};
			if (t.amount > 0) r.income += t.amount;
			else r.expense += Math.abs(t.amount);
			map.set(m, r);
		}
		return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, v]) => ({
			month: month.slice(5),
			income: Math.round(v.income),
			expense: Math.round(v.expense),
			net: Math.round(v.income - v.expense)
		}));
	}, [filtered]);
	const totalIncome = incomeTxs.reduce((s, t) => s + t.amount, 0);
	const totalExpense = expenseTxs.reduce((s, t) => s + Math.abs(t.amount), 0);
	const totalNet = totalIncome - totalExpense;
	const ratePct = totalIncome > 0 ? Math.round(totalNet / totalIncome * 100) : 0;
	const openDetail = (0, import_react.useCallback)((kind) => setDetail(kind), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Analytics",
				title: "Income vs Expense",
				description: "Six months of earnings, spend, and net savings — side by side."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 flex-wrap",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-1.5 text-xs",
						children: [
							"30d",
							"90d",
							"all"
						].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setDateRange(r),
							className: cn("px-3 py-1.5 rounded-lg font-semibold border transition-all", dateRange === r ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover:border-primary/40"),
							children: r === "all" ? "ALL" : r
						}, r))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex-1 max-w-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								placeholder: "Search transactions...",
								value: searchRaw,
								onChange: (e) => setSearchRaw(e.target.value),
								className: "w-full pl-9 pr-8 h-9 rounded-xl border border-border bg-card text-xs outline-none focus:border-primary transition-colors"
							}),
							searchRaw && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setSearchRaw(""),
								className: "absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" })
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-muted-foreground",
						children: [filtered.length, " transactions"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "income",
						label: "Monthly Income",
						value: currency(live.monthlyIncome, { compact: true }),
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-5" }),
						tone: "success",
						open: openDetail
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "expenses",
						label: "Monthly Expenses",
						value: currency(live.monthlyExpenses, { compact: true }),
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingDown, { className: "size-5" }),
						tone: "muted",
						open: openDetail
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "savings",
						label: "Net Savings",
						value: currency(live.monthlySavings, { compact: true }),
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PiggyBank, { className: "size-5" }),
						tone: "primary",
						open: openDetail
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "rate",
						label: "Savings Rate",
						value: `${live.savingsRate}%`,
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Percent, { className: "size-5" }),
						tone: "accent",
						bar: live.savingsRate / 100,
						open: openDetail
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 bg-card border border-border rounded-xl shadow-card",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between mb-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-bold font-display",
						children: "Trend"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground",
						children: "Income · Expense · Net"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-80",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
						width: "100%",
						height: "100%",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ComposedChart, {
							data,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
									strokeDasharray: "3 3",
									stroke: "hsl(var(--border))"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
									dataKey: "month",
									stroke: "hsl(var(--muted-foreground))",
									fontSize: 11
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
									stroke: "hsl(var(--muted-foreground))",
									fontSize: 11,
									tickFormatter: (n) => `$${(n / 1e3).toFixed(0)}k`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
									contentStyle: {
										background: "hsl(var(--card))",
										border: "1px solid hsl(var(--border))",
										borderRadius: 8,
										fontSize: 12
									},
									formatter: (v) => currency(v)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
									dataKey: "income",
									fill: "hsl(var(--success))",
									radius: [
										4,
										4,
										0,
										0
									],
									barSize: 20
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
									dataKey: "expense",
									fill: "hsl(var(--destructive))",
									radius: [
										4,
										4,
										0,
										0
									],
									barSize: 20
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
									type: "monotone",
									dataKey: "net",
									stroke: "hsl(var(--accent-foreground))",
									strokeWidth: 2,
									dot: {
										r: 3,
										fill: "hsl(var(--accent-foreground))"
									}
								})
							]
						})
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid md:grid-cols-2 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 bg-card border border-border rounded-xl shadow-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-bold font-display mb-3",
						children: "Monthly breakdown"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "max-h-72 overflow-y-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-b border-border text-xs text-muted-foreground uppercase tracking-widest",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "text-left py-2 font-semibold",
										children: "Month"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "text-right py-2 font-semibold",
										children: "Income"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "text-right py-2 font-semibold",
										children: "Expenses"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "text-right py-2 font-semibold",
										children: "Net"
									})
								]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.map((r) => {
								const net = r.income - r.expense;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-b border-border/50 hover:bg-muted/30",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 font-medium",
											children: r.month
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 text-right text-success font-semibold",
											children: currency(r.income)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 text-right text-destructive font-semibold",
											children: currency(r.expense)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: cn("py-2 text-right font-bold", net >= 0 ? "text-success" : "text-destructive"),
											children: currency(net)
										})
									]
								}, r.month);
							}) })]
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 bg-card border border-border rounded-xl shadow-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-bold font-display mb-3",
						children: "Summary"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between p-3 rounded-lg bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Average income"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: currency(live.monthlyIncome)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between p-3 rounded-lg bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Average expenses"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: currency(live.monthlyExpenses)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between p-3 rounded-lg bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Savings rate"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-semibold text-success",
									children: [live.savingsRate, "%"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between p-3 rounded-lg bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Annual projection"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: currency(live.monthlySavings * 12, { compact: true })
								})]
							})
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IncomeSheet, {
				open: detail === "income",
				onClose: () => setDetail(null),
				txs,
				label: "Income",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-4" }),
				total: totalIncome,
				count: incomeTxs.length,
				chartData: incomeBySource,
				chartKey: "merchant",
				chartColor: "hsl(var(--success))",
				breakdown: incomeBySource.map((s) => ({
					label: s.merchant,
					value: s.amount,
					badge: s.merchant.slice(0, 2).toUpperCase()
				})),
				insight: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "size-3 inline mr-1 text-success" }),
					" Income is ",
					totalIncome > 0 ? `${Math.round(totalIncome / (totalExpense || 1) * 100)}%` : "N/A",
					" of total expense coverage."
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpenseSheet, {
				open: detail === "expenses",
				onClose: () => setDetail(null),
				txs,
				label: "Expenses",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingDown, { className: "size-4" }),
				total: totalExpense,
				count: expenseTxs.length,
				chartData: expenseByCat,
				chartKey: "category",
				chartColor: "hsl(var(--destructive))",
				breakdown: expenseByCat.map((c) => ({
					label: c.category,
					value: c.amount,
					badge: c.category.slice(0, 3)
				})),
				insight: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDownRight, { className: "size-3 inline mr-1 text-destructive" }),
					" Top category: ",
					expenseByCat[0]?.category ?? "—",
					" (",
					expenseByCat[0] ? currency(expenseByCat[0].amount) : "—",
					")"
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SavingsSheet, {
				open: detail === "savings",
				onClose: () => setDetail(null),
				txs,
				label: "Net Savings",
				total: totalNet,
				ratePct,
				netByMonth
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RateSheet, {
				open: detail === "rate",
				onClose: () => setDetail(null),
				txs,
				label: "Savings Rate",
				ratePct,
				totalIncome,
				totalExpense,
				totalNet,
				netByMonth
			})
		]
	});
}
function CardBtn({ kind, label, value, icon, tone, bar, open }) {
	const [hover, setHover] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative group",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			onDoubleClick: () => open(kind),
			onMouseEnter: () => setHover(true),
			onMouseLeave: () => setHover(false),
			className: "w-full text-left cursor-pointer",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
				label,
				value,
				icon,
				tone,
				bar,
				sub: ""
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: cn("absolute -top-1.5 -right-1.5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-[9px] font-semibold opacity-0 scale-75 transition-all pointer-events-none", hover && "opacity-100 scale-100"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MousePointer2, { className: "size-2.5" }), " Double-click"]
		})]
	});
}
function useDetailFilter(txs) {
	const [dateRange, setDateRange] = (0, import_react.useState)("all");
	const [searchRaw, setSearchRaw] = (0, import_react.useState)("");
	const search = useDebounce(searchRaw, 300);
	return {
		dateRange,
		setDateRange,
		search: searchRaw,
		setSearch: setSearchRaw,
		filtered: (0, import_react.useMemo)(() => {
			const nowMs = Date.now();
			let rows = [...txs];
			if (dateRange === "7d") rows = rows.filter((t) => nowMs - new Date(t.date).getTime() < 6048e5);
			else if (dateRange === "30d") rows = rows.filter((t) => nowMs - new Date(t.date).getTime() < 2592e6);
			else if (dateRange === "90d") rows = rows.filter((t) => nowMs - new Date(t.date).getTime() < 7776e6);
			if (search.trim()) {
				const q = search.toLowerCase();
				rows = rows.filter((t) => t.merchant.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
			}
			return rows;
		}, [
			txs,
			dateRange,
			search
		])
	};
}
function IncomeSheet(props) {
	const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(props.txs);
	const detailTxs = (0, import_react.useMemo)(() => filtered.filter((t) => t.amount > 0).sort((a, b) => +new Date(b.date) - +new Date(a.date)), [filtered]);
	const detailTotal = (0, import_react.useMemo)(() => detailTxs.reduce((s, t) => s + t.amount, 0), [detailTxs]);
	const detailChart = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		for (const t of detailTxs) m.set(t.merchant, (m.get(t.merchant) ?? 0) + t.amount);
		return [...m.entries()].map(([k, v]) => ({
			[props.chartKey]: k,
			amount: Math.round(v)
		})).sort((a, b) => b.amount - a.amount);
	}, [detailTxs, props.chartKey]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open: props.open,
		onOpenChange: (o) => !o && props.onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "right",
			className: "w-full sm:max-w-lg p-0 overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-6 border-b border-border sticky top-0 bg-card z-10",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetTitle, {
						className: "flex items-center gap-2",
						children: [
							props.icon,
							" ",
							props.label,
							" details"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "All income sources with inline filters." })] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterBar, {
						dateRange,
						onDateRangeChange: setDateRange,
						search,
						onSearchChange: setSearch
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-6 pb-6 space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-success/5 border border-success/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-success font-semibold",
										children: "Total"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(detailTotal)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Transactions"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: detailTxs.length
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Sources"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: detailChart.length
									})]
								})
							]
						}),
						detailChart.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
									data: detailChart,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "incDtl",
											x1: "0",
											y1: "0",
											x2: "0",
											y2: "1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "0%",
												stopColor: props.chartColor,
												stopOpacity: .3
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "100%",
												stopColor: props.chartColor,
												stopOpacity: 0
											})]
										}) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
											strokeDasharray: "3 3",
											stroke: "hsl(var(--border))"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
											dataKey: props.chartKey,
											stroke: "hsl(var(--muted-foreground))",
											fontSize: 10,
											angle: -15,
											textAnchor: "end",
											height: 50
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
											stroke: "hsl(var(--muted-foreground))",
											fontSize: 10,
											tickFormatter: (n) => `$${(n / 1e3).toFixed(0)}k`
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
											contentStyle: {
												background: "hsl(var(--card))",
												border: "1px solid hsl(var(--border))",
												borderRadius: 8,
												fontSize: 12
											},
											formatter: (v) => currency(v)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
											type: "monotone",
											dataKey: "amount",
											stroke: props.chartColor,
											strokeWidth: 2,
											fill: "url(#incDtl)"
										})
									]
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "divide-y divide-border",
							children: [detailChart.slice(0, 20).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2.5 flex items-center justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "size-7 rounded-lg bg-success/10 grid place-items-center text-success text-[10px] font-bold",
										children: s[props.chartKey].slice(0, 2).toUpperCase()
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: s[props.chartKey]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: currency(s.amount)
								})]
							}, s[props.chartKey])), detailChart.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground py-6 text-center",
								children: "No data in this period."
							})]
						}),
						detailTxs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "size-3" }), " Latest transactions"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-border max-h-48 overflow-y-auto",
							children: detailTxs.slice(0, 15).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2 flex items-center justify-between text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: t.merchant
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground ml-2",
									children: new Date(t.date).toLocaleDateString()
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-success",
									children: currency(t.amount)
								})]
							}, t.id))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3",
							children: props.insight
						})
					]
				})
			]
		})
	});
}
function ExpenseSheet(props) {
	const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(props.txs);
	const detailTxs = (0, import_react.useMemo)(() => filtered.filter((t) => t.amount < 0).sort((a, b) => +new Date(b.date) - +new Date(a.date)), [filtered]);
	const detailTotal = (0, import_react.useMemo)(() => Math.abs(detailTxs.reduce((s, t) => s + t.amount, 0)), [detailTxs]);
	const detailChart = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		for (const t of detailTxs) m.set(t.category, (m.get(t.category) ?? 0) + Math.abs(t.amount));
		return [...m.entries()].map(([k, v]) => ({
			[props.chartKey]: k,
			amount: Math.round(v)
		})).sort((a, b) => b.amount - a.amount);
	}, [detailTxs, props.chartKey]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open: props.open,
		onOpenChange: (o) => !o && props.onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "right",
			className: "w-full sm:max-w-lg p-0 overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-6 border-b border-border sticky top-0 bg-card z-10",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetTitle, {
						className: "flex items-center gap-2",
						children: [
							props.icon,
							" ",
							props.label,
							" details"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "All expenses broken down by category." })] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterBar, {
						dateRange,
						onDateRangeChange: setDateRange,
						search,
						onSearchChange: setSearch
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-6 pb-6 space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-destructive/5 border border-destructive/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-destructive font-semibold",
										children: "Total"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(detailTotal)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Transactions"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: detailTxs.length
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Categories"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: detailChart.length
									})]
								})
							]
						}),
						detailChart.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
									data: detailChart,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "expDtl",
											x1: "0",
											y1: "0",
											x2: "0",
											y2: "1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "0%",
												stopColor: props.chartColor,
												stopOpacity: .3
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "100%",
												stopColor: props.chartColor,
												stopOpacity: 0
											})]
										}) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
											strokeDasharray: "3 3",
											stroke: "hsl(var(--border))"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
											dataKey: props.chartKey,
											stroke: "hsl(var(--muted-foreground))",
											fontSize: 10,
											angle: -15,
											textAnchor: "end",
											height: 50
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
											stroke: "hsl(var(--muted-foreground))",
											fontSize: 10,
											tickFormatter: (n) => `$${(n / 1e3).toFixed(0)}k`
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
											contentStyle: {
												background: "hsl(var(--card))",
												border: "1px solid hsl(var(--border))",
												borderRadius: 8,
												fontSize: 12
											},
											formatter: (v) => currency(v)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
											type: "monotone",
											dataKey: "amount",
											stroke: props.chartColor,
											strokeWidth: 2,
											fill: "url(#expDtl)"
										})
									]
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "divide-y divide-border",
							children: [detailChart.slice(0, 20).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2.5 flex items-center justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "size-7 rounded-lg bg-destructive/10 grid place-items-center text-destructive text-[10px] font-bold uppercase",
										children: s[props.chartKey].slice(0, 3)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium capitalize",
										children: s[props.chartKey]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: currency(s.amount)
								})]
							}, s[props.chartKey])), detailChart.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground py-6 text-center",
								children: "No data in this period."
							})]
						}),
						detailTxs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "size-3" }), " Latest transactions"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-border max-h-48 overflow-y-auto",
							children: detailTxs.slice(0, 15).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2 flex items-center justify-between text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: t.merchant
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-muted-foreground ml-2 capitalize",
										children: [
											"(",
											t.category,
											")"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground ml-2",
										children: new Date(t.date).toLocaleDateString()
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-destructive",
									children: currency(t.amount)
								})]
							}, t.id))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3",
							children: props.insight
						})
					]
				})
			]
		})
	});
}
function SavingsSheet({ open, onClose, txs, total, ratePct, netByMonth }) {
	const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
	const detailNet = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const t of filtered) {
			const m = t.date.slice(0, 7);
			const r = map.get(m) ?? {
				income: 0,
				expense: 0
			};
			if (t.amount > 0) r.income += t.amount;
			else r.expense += Math.abs(t.amount);
			map.set(m, r);
		}
		return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, v]) => ({
			month: month.slice(5),
			income: Math.round(v.income),
			expense: Math.round(v.expense),
			net: Math.round(v.income - v.expense)
		}));
	}, [filtered]);
	const detailTotal = (0, import_react.useMemo)(() => filtered.reduce((s, t) => s + (t.amount > 0 ? t.amount : t.amount), 0), [filtered]);
	const detailRate = (0, import_react.useMemo)(() => {
		const inc = filtered.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
		const exp = Math.abs(filtered.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0));
		return inc > 0 ? Math.round((inc - exp) / inc * 100) : 0;
	}, [filtered]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange: (o) => !o && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "right",
			className: "w-full sm:max-w-lg p-0 overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-6 border-b border-border sticky top-0 bg-card z-10",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetTitle, {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PiggyBank, { className: "size-4" }), " Net Savings details"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Month-by-month savings with income/expense breakdown." })] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterBar, {
						dateRange,
						onDateRangeChange: setDateRange,
						search,
						onSearchChange: setSearch
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-6 pb-6 space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-primary/5 border border-primary/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-primary font-semibold",
										children: "Net"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: cn("text-xl font-bold mt-0.5", detailTotal >= 0 ? "text-success" : "text-destructive"),
										children: currency(detailTotal)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Savings rate"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: cn("text-xl font-bold mt-0.5", detailRate >= 20 ? "text-success" : detailRate >= 10 ? "text-accent-foreground" : "text-destructive"),
										children: [detailRate, "%"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Months"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: detailNet.length
									})]
								})
							]
						}),
						detailNet.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-52",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
									data: detailNet,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "savDtl",
											x1: "0",
											y1: "0",
											x2: "0",
											y2: "1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "0%",
												stopColor: "hsl(var(--primary))",
												stopOpacity: .4
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "100%",
												stopColor: "hsl(var(--primary))",
												stopOpacity: 0
											})]
										}) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
											strokeDasharray: "3 3",
											stroke: "hsl(var(--border))"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
											dataKey: "month",
											stroke: "hsl(var(--muted-foreground))",
											fontSize: 10
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
											stroke: "hsl(var(--muted-foreground))",
											fontSize: 10,
											tickFormatter: (n) => `$${(n / 1e3).toFixed(0)}k`
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
											contentStyle: {
												background: "hsl(var(--card))",
												border: "1px solid hsl(var(--border))",
												borderRadius: 8,
												fontSize: 12
											},
											formatter: (v) => currency(v)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
											type: "monotone",
											dataKey: "net",
											stroke: "hsl(var(--primary))",
											strokeWidth: 2,
											fill: "url(#savDtl)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
											type: "monotone",
											dataKey: "income",
											stroke: "hsl(var(--success))",
											strokeWidth: 1.5,
											fill: "none",
											strokeDasharray: "4 3"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
											type: "monotone",
											dataKey: "expense",
											stroke: "hsl(var(--destructive))",
											strokeWidth: 1.5,
											fill: "none",
											strokeDasharray: "4 3"
										})
									]
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "divide-y divide-border",
							children: [detailNet.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2.5 flex items-center justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: r.month
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-success",
											children: currency(r.income)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-destructive",
											children: currency(r.expense)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: cn("font-bold tabular-nums", r.net >= 0 ? "text-success" : "text-destructive"),
											children: currency(r.net)
										})
									]
								})]
							}, r.month)), detailNet.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground py-6 text-center",
								children: "No data in this period."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PiggyBank, { className: "size-3 inline mr-1 text-primary" }),
								" Annual projection at current rate: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: currency(detailTotal * 12, { compact: true })
								})
							]
						})
					]
				})
			]
		})
	});
}
function RateSheet({ open, onClose, txs, ratePct, totalIncome, totalExpense, totalNet, netByMonth }) {
	const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
	const inc = (0, import_react.useMemo)(() => filtered.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0), [filtered]);
	const exp = (0, import_react.useMemo)(() => Math.abs(filtered.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0)), [filtered]);
	const net = inc - exp;
	const rate = inc > 0 ? Math.round(net / inc * 100) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange: (o) => !o && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "right",
			className: "w-full sm:max-w-lg p-0 overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-6 border-b border-border sticky top-0 bg-card z-10",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetTitle, {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Percent, { className: "size-4" }), " Savings Rate details"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Your savings rate across periods." })] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterBar, {
						dateRange,
						onDateRangeChange: setDateRange,
						search,
						onSearchChange: setSearch
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-6 pb-6 space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-accent/5 border border-accent/20",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-widest text-accent-foreground font-semibold",
									children: "Current rate"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-3xl font-bold mt-1",
									children: [rate, "%"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
									children: "Target"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-3xl font-bold mt-1",
									children: "20%"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-sm mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: "Progress to 20% target"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-semibold",
									children: [Math.min(100, Math.round(rate / 20 * 100)), "%"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-3 bg-muted rounded-full overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: cn("h-full rounded-full transition-all duration-700", rate >= 20 ? "bg-success" : "bg-accent-foreground"),
									style: { width: `${Math.min(100, rate / 20 * 100)}%` }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between text-[10px] text-muted-foreground mt-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "0%" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "20%" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "50%" })
								]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
									data: netByMonth,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "rateDtl",
											x1: "0",
											y1: "0",
											x2: "0",
											y2: "1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "0%",
												stopColor: "hsl(var(--accent-foreground))",
												stopOpacity: .3
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "100%",
												stopColor: "hsl(var(--accent-foreground))",
												stopOpacity: 0
											})]
										}) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
											strokeDasharray: "3 3",
											stroke: "hsl(var(--border))"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
											dataKey: "month",
											stroke: "hsl(var(--muted-foreground))",
											fontSize: 10
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
											stroke: "hsl(var(--muted-foreground))",
											fontSize: 10,
											tickFormatter: (n) => `$${(n / 1e3).toFixed(0)}k`
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
											contentStyle: {
												background: "hsl(var(--card))",
												border: "1px solid hsl(var(--border))",
												borderRadius: 8,
												fontSize: 12
											},
											formatter: (v) => currency(v)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
											type: "monotone",
											dataKey: "net",
											stroke: "hsl(var(--accent-foreground))",
											strokeWidth: 2,
											fill: "url(#rateDtl)"
										})
									]
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between p-3 rounded-lg bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Income"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-success",
										children: currency(inc)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between p-3 rounded-lg bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Expenses"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-destructive",
										children: currency(exp)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between p-3 rounded-lg bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Savings"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cn("font-semibold", net >= 0 ? "text-success" : "text-destructive"),
										children: currency(net)
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-lg bg-success/5 border border-success/20 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-muted-foreground",
									children: "Income/Expense"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-lg",
									children: [exp > 0 ? (inc / exp).toFixed(2) : "∞", "x"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-lg bg-destructive/5 border border-destructive/20 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-muted-foreground",
									children: "Expense ratio"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold text-lg",
									children: inc > 0 ? `${Math.round(exp / inc * 100)}%` : "—"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Percent, { className: "size-3 inline mr-1 text-accent-foreground" }),
								" ",
								rate >= 20 ? "You're hitting the 20% savings target — great discipline!" : rate >= 10 ? "Good progress. Cutting discretionary spend by 10% would get you to 20%." : "Focus on reducing non-essential spending to boost your savings rate."
							]
						})
					]
				})
			]
		})
	});
}
//#endregion
export { Income as component };
