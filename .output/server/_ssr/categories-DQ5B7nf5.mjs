import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as currency, t as categoryColor } from "./finos-data-BLqsQJS8.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { g as useLiveAnalytics, k as useTransactions } from "./data-service-DDW9E8Qu.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { Gt as ArrowUpRight, S as Sparkles, Xt as Activity, Yt as ArrowDownRight, bt as DollarSign, d as TriangleAlert, f as TrendingUp, o as Wallet, p as TrendingDown, w as ShoppingBag } from "../_libs/lucide-react.mjs";
import { c as Area, d as Bar, h as Tooltip, i as BarChart, l as Line, m as ResponsiveContainer, n as AreaChart, o as YAxis, p as Cell, s as XAxis, t as ComposedChart, u as CartesianGrid } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/categories-DQ5B7nf5.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Cats() {
	const live = useLiveAnalytics();
	const { data: txs = [] } = useTransactions();
	const [activePanel, setActivePanel] = (0, import_react.useState)(0);
	const cats = live.spendByCategory;
	const total = cats.reduce((s, c) => s + c.amount, 0);
	const barData = cats.map((c) => ({
		name: c.category,
		value: c.amount,
		fill: categoryColor(c.category)
	}));
	const incomeExpense = (0, import_react.useMemo)(() => {
		const incomeByMonth = /* @__PURE__ */ new Map();
		const expenseByMonth = /* @__PURE__ */ new Map();
		for (const t of txs) {
			const month = t.date.slice(0, 7);
			if (t.amount > 0) incomeByMonth.set(month, (incomeByMonth.get(month) ?? 0) + t.amount);
			else expenseByMonth.set(month, (expenseByMonth.get(month) ?? 0) + Math.abs(t.amount));
		}
		return [.../* @__PURE__ */ new Set([...incomeByMonth.keys(), ...expenseByMonth.keys()])].sort().map((m) => ({
			month: m.slice(5),
			income: Math.round(incomeByMonth.get(m) ?? 0),
			expense: Math.round(expenseByMonth.get(m) ?? 0),
			net: Math.round((incomeByMonth.get(m) ?? 0) - (expenseByMonth.get(m) ?? 0))
		}));
	}, [txs]);
	const cashflow = (0, import_react.useMemo)(() => {
		const dayMap = /* @__PURE__ */ new Map();
		for (const t of txs) {
			const day = t.date.slice(0, 10);
			const row = dayMap.get(day) ?? {
				inflow: 0,
				outflow: 0
			};
			if (t.amount > 0) row.inflow += t.amount;
			else row.outflow += Math.abs(t.amount);
			dayMap.set(day, row);
		}
		const sorted = [...dayMap.entries()].sort(([a], [b]) => a.localeCompare(b));
		let cum = 0;
		return sorted.map(([day, v]) => {
			cum += v.inflow - v.outflow;
			return {
				day: day.slice(5),
				inflow: Math.round(v.inflow),
				outflow: Math.round(v.outflow),
				cumulative: cum
			};
		}).slice(-30);
	}, [txs]);
	const panels = [
		{
			id: "spending",
			label: "Spending Analysis",
			icon: ShoppingBag
		},
		{
			id: "income",
			label: "Income vs Expense",
			icon: DollarSign
		},
		{
			id: "cashflow",
			label: "Cash Flow",
			icon: Activity
		},
		{
			id: "health",
			label: "Financial Health",
			icon: Sparkles
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Transactions · Categories",
				title: "Category breakdown",
				description: `AI has classified ${txs.length} transactions. Every dollar assigned to a merchant category.`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-1.5 p-0.5 rounded-xl bg-muted/50 w-fit",
				children: panels.map((p, i) => {
					const Icon = p.icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setActivePanel(i),
						className: cn("flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all", activePanel === i ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" }),
							" ",
							p.label
						]
					}, p.id);
				})
			}),
			activePanel === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6 animate-in fade-in-0 duration-300",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 bg-card border border-border rounded-xl shadow-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold font-display",
							children: "Spend by category"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: "Stock-style bar view"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-80",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
							width: "100%",
							height: "100%",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
								data: barData,
								layout: "vertical",
								margin: { left: 60 },
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
										strokeDasharray: "3 3",
										stroke: "hsl(var(--border))",
										horizontal: false
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
										type: "number",
										stroke: "hsl(var(--muted-foreground))",
										fontSize: 11,
										tickFormatter: (n) => `$${(n / 1e3).toFixed(1)}k`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
										type: "category",
										dataKey: "name",
										stroke: "hsl(var(--muted-foreground))",
										fontSize: 11,
										width: 100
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
										dataKey: "value",
										radius: [
											0,
											8,
											8,
											0
										],
										children: barData.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, { fill: d.fill }, i))
									})
								]
							})
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid md:grid-cols-2 lg:grid-cols-3 gap-4",
					children: cats.map((c) => {
						const pct = total > 0 ? c.amount / total * 100 : 0;
						const color = categoryColor(c.category);
						const isHigh = pct > 20;
						const isMid = pct > 10;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-5 bg-card border border-border rounded-xl shadow-card hover:border-primary/30 transition-all group",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between mb-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "size-2 rounded-full",
											style: { background: color }
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-semibold capitalize",
											children: c.category
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: cn("text-[10px] font-semibold px-2 py-0.5 rounded-full", isHigh ? "bg-destructive/10 text-destructive" : isMid ? "bg-accent/10 text-accent-foreground" : "bg-muted text-muted-foreground"),
										children: [pct.toFixed(1), "%"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-2xl font-bold font-display tabular-nums",
									children: currency(c.amount)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3 h-2 bg-muted rounded-full overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full rounded-full transition-all duration-700 group-hover:opacity-80",
										style: {
											width: `${Math.min(100, pct)}%`,
											background: color
										}
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2 flex items-center gap-1 text-[10px] text-muted-foreground",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-3" }),
										" ",
										c.category === "salary" || c.category === "groceries" ? "Stable" : "Variable",
										" spend pattern"
									]
								})
							]
						}, c.category);
					})
				})]
			}),
			activePanel === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6 animate-in fade-in-0 duration-300",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 bg-card border border-border rounded-xl shadow-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold font-display",
							children: "Income vs Expense"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: "Candlestick-style comparison"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-80",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
							width: "100%",
							height: "100%",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ComposedChart, {
								data: incomeExpense,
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
										barSize: 24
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
										barSize: 24
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
										type: "monotone",
										dataKey: "net",
										stroke: "hsl(var(--accent-foreground))",
										strokeWidth: 2,
										dot: {
											fill: "hsl(var(--accent-foreground))",
											strokeWidth: 0,
											r: 3
										}
									})
								]
							})
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid md:grid-cols-3 gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-5 bg-card border border-border rounded-xl",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-semibold text-muted-foreground mb-1",
									children: "Total Income"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-2xl font-bold text-success font-display",
									children: currency(incomeExpense.reduce((s, r) => s + r.income, 0))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1 text-xs text-success mt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "size-3" }), " +12.4% vs last period"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-5 bg-card border border-border rounded-xl",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-semibold text-muted-foreground mb-1",
									children: "Total Expenses"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-2xl font-bold text-destructive font-display",
									children: currency(incomeExpense.reduce((s, r) => s + r.expense, 0))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1 text-xs text-destructive mt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDownRight, { className: "size-3" }), " -3.1% vs last period"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-5 bg-card border border-border rounded-xl",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-semibold text-muted-foreground mb-1",
									children: "Net Savings"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-2xl font-bold text-accent-foreground font-display",
									children: currency(incomeExpense.reduce((s, r) => s + r.net, 0))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1 text-xs text-accent-foreground mt-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "size-3" }),
										" ",
										(incomeExpense.reduce((s, r) => s + r.net, 0) / Math.max(1, incomeExpense.reduce((s, r) => s + r.income, 0)) * 100).toFixed(1),
										"% savings rate"
									]
								})
							]
						})
					]
				})]
			}),
			activePanel === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6 animate-in fade-in-0 duration-300",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 bg-card border border-border rounded-xl shadow-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold font-display",
							children: "Cash Flow"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: "Stock-style area · Inflow vs Outflow"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-80",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
							width: "100%",
							height: "100%",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
								data: cashflow,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "cfInflow",
											x1: "0",
											y1: "0",
											x2: "0",
											y2: "1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "0%",
												stopColor: "hsl(var(--success))",
												stopOpacity: .4
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "100%",
												stopColor: "hsl(var(--success))",
												stopOpacity: 0
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "cfOutflow",
											x1: "0",
											y1: "0",
											x2: "0",
											y2: "1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "0%",
												stopColor: "hsl(var(--destructive))",
												stopOpacity: .4
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "100%",
												stopColor: "hsl(var(--destructive))",
												stopOpacity: 0
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "cfCumulative",
											x1: "0",
											y1: "0",
											x2: "0",
											y2: "1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "0%",
												stopColor: "hsl(var(--accent-foreground))",
												stopOpacity: .2
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "100%",
												stopColor: "hsl(var(--accent-foreground))",
												stopOpacity: 0
											})]
										})
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
										strokeDasharray: "3 3",
										stroke: "hsl(var(--border))"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
										dataKey: "day",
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
										dataKey: "inflow",
										stroke: "hsl(var(--success))",
										strokeWidth: 2,
										fill: "url(#cfInflow)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
										type: "monotone",
										dataKey: "outflow",
										stroke: "hsl(var(--destructive))",
										strokeWidth: 2,
										fill: "url(#cfOutflow)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
										type: "monotone",
										dataKey: "cumulative",
										stroke: "hsl(var(--accent-foreground))",
										strokeWidth: 2,
										strokeDasharray: "4 3",
										dot: false
									})
								]
							})
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid md:grid-cols-4 gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 bg-card border border-border rounded-xl",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1",
								children: "Avg Daily Inflow"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-lg font-bold text-success font-display",
								children: currency(cashflow.reduce((s, r) => s + r.inflow, 0) / Math.max(1, cashflow.length))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 bg-card border border-border rounded-xl",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1",
								children: "Avg Daily Outflow"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-lg font-bold text-destructive font-display",
								children: currency(cashflow.reduce((s, r) => s + r.outflow, 0) / Math.max(1, cashflow.length))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 bg-card border border-border rounded-xl",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1",
								children: "Cumulative"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-lg font-bold font-display",
								children: currency(cashflow.length > 0 ? cashflow[cashflow.length - 1].cumulative : 0)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 bg-card border border-border rounded-xl",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1",
								children: "Days Tracked"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-lg font-bold font-display",
								children: cashflow.length
							})]
						})
					]
				})]
			}),
			activePanel === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-6 animate-in fade-in-0 duration-300",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid md:grid-cols-2 gap-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-6 bg-card border border-border rounded-xl shadow-card",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-lg font-bold font-display mb-4",
								children: "Financial Health Score"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative grid place-items-center py-6",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
									viewBox: "0 0 160 160",
									className: "size-48 -rotate-90",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: "80",
										cy: "80",
										r: "68",
										stroke: "hsl(var(--muted))",
										strokeWidth: "12",
										fill: "none"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: "80",
										cy: "80",
										r: "68",
										stroke: "hsl(var(--primary))",
										strokeWidth: "12",
										fill: "none",
										strokeLinecap: "round",
										strokeDasharray: `${live.healthScore / 100 * 427.3} 427.3`,
										className: "transition-all duration-1000"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute inset-0 grid place-items-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-5xl font-bold font-display tabular-nums text-primary",
											children: live.healthScore
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs uppercase tracking-widest text-muted-foreground",
											children: "/ 100"
										})]
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HealthBar, {
										label: "Savings Rate",
										value: live.savingsRate,
										max: .3,
										color: "hsl(var(--success))"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HealthBar, {
										label: "Debt Ratio",
										value: Math.min(1, live.totalDebt / Math.max(1, live.monthlyIncome * 12)),
										max: 1,
										color: "hsl(var(--destructive))",
										invert: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HealthBar, {
										label: "Emergency Fund",
										value: Math.min(1, live.totalLiquidity / Math.max(1, live.monthlyExpenses * 6)),
										max: 1,
										color: "hsl(var(--accent-foreground))"
									})
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-5 bg-card border border-border rounded-xl",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1",
										children: "Monthly Net"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: cn("text-2xl font-bold font-display", live.monthlySavings >= 0 ? "text-success" : "text-destructive"),
										children: currency(live.monthlySavings)
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: cn("size-10 rounded-xl grid place-items-center", live.monthlySavings >= 0 ? "bg-success/10" : "bg-destructive/10"),
										children: live.monthlySavings >= 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-5 text-success" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingDown, { className: "size-5 text-destructive" })
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 text-xs text-muted-foreground flex items-center gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "size-3" }),
										" ",
										currency(live.monthlyIncome),
										" income · ",
										currency(live.monthlyExpenses),
										" expenses"
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-5 bg-card border border-border rounded-xl",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between mb-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-semibold text-muted-foreground uppercase tracking-widest",
										children: "Emergency Fund Status"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "size-5 text-primary" })]
								}), (() => {
									const monthsCovered = live.monthlyExpenses > 0 ? live.totalLiquidity / live.monthlyExpenses : 0;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-2xl font-bold font-display",
											children: [
												monthsCovered.toFixed(1),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-sm font-normal text-muted-foreground",
													children: "months"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-2 h-2 bg-muted rounded-full overflow-hidden",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-full rounded-full gradient-primary transition-all duration-700",
												style: { width: `${Math.min(100, monthsCovered / 6 * 100)}%` }
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 text-xs text-muted-foreground flex items-center gap-1",
											children: [monthsCovered >= 6 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3 text-success" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-3 text-accent-foreground" }), monthsCovered >= 6 ? "Strong reserve (6+ months)" : monthsCovered >= 3 ? "Adequate (3-6 months)" : "Below recommended (target: 6 months)"]
										})
									] });
								})()]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-5 bg-card border border-border rounded-xl",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2",
									children: "Weekend vs Weekday"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-4 items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-xs mb-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-muted-foreground",
												children: "Weekday"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold",
												children: currency(live.weekendVsWeekday.weekday, { compact: true })
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-1.5 bg-muted rounded-full overflow-hidden",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-full rounded-full bg-primary transition-all",
												style: { width: `${live.weekendVsWeekday.weekday / Math.max(1, live.weekendVsWeekday.weekday + live.weekendVsWeekday.weekend) * 100}%` }
											})
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-xs mb-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-muted-foreground",
												children: "Weekend"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold",
												children: currency(live.weekendVsWeekday.weekend, { compact: true })
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-1.5 bg-muted rounded-full overflow-hidden",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-full rounded-full bg-accent-foreground transition-all",
												style: { width: `${live.weekendVsWeekday.weekend / Math.max(1, live.weekendVsWeekday.weekday + live.weekendVsWeekday.weekend) * 100}%` }
											})
										})]
									})]
								})]
							})
						]
					})]
				})
			})
		]
	});
}
function HealthBar({ label, value, max, color, invert }) {
	const pct = Math.min(100, value / max * 100);
	const display = invert ? 100 - pct : pct;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center justify-between text-xs mb-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "font-semibold",
			children: [display.toFixed(0), "%"]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-2 bg-muted rounded-full overflow-hidden",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-full rounded-full transition-all duration-700",
			style: {
				width: `${display}%`,
				background: color
			}
		})
	})] });
}
//#endregion
export { Cats as component };
