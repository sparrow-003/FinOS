import { i as __toESM } from "../_runtime.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as currency, t as categoryColor } from "./finos-data-BLqsQJS8.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { g as useLiveAnalytics, k as useTransactions, m as useGoals, r as useAccounts } from "./data-service-DDW9E8Qu.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as StatCard, r as SectionHeading, t as AnimatedNumber } from "./finos-ui-CkHhNoqx.mjs";
import { B as PiggyBank, Ft as Calendar, Gt as ArrowUpRight, Pt as ChartColumn, S as Sparkles, St as CreditCard, Xt as Activity, Yt as ArrowDownRight, ct as Landmark, f as TrendingUp, o as Wallet, p as TrendingDown, zt as BrainCircuit } from "../_libs/lucide-react.mjs";
import { c as Area, h as Tooltip, m as ResponsiveContainer, n as AreaChart, o as YAxis, s as XAxis, u as CartesianGrid } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-r4WsMBqC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Dashboard() {
	const { data: accounts = [] } = useAccounts();
	const { data: allTxns = [] } = useTransactions();
	const live = useLiveAnalytics();
	const { data: goals = [] } = useGoals();
	const [timeRange, setTimeRange] = (0, import_react.useState)("30d");
	const { data: prediction } = useQuery({
		queryKey: ["dash-pred", live.monthlyExpenses],
		queryFn: async () => {
			const { getPrediction } = await import("./ml.functions-B5MLrnpo.mjs");
			return getPrediction({ data: {
				values: Array.from({ length: 30 }, (_, i) => (live.monthlyExpenses || 1e3) * (1 + Math.sin(i / 7) * .1 + i / 30 * .05)),
				periods: 7
			} });
		},
		enabled: live.monthlyExpenses > 0,
		staleTime: 6e4
	});
	const { data: recs } = useQuery({
		queryKey: ["dash-rec", allTxns.length],
		queryFn: async () => {
			const { getRecurringTxns } = await import("./ml.functions-B5MLrnpo.mjs");
			return getRecurringTxns({ data: { transactions: allTxns.map((t) => ({
				merchant: t.merchant,
				amount: Math.abs(t.amount),
				date: t.date
			})) } });
		},
		enabled: allTxns.length > 0,
		staleTime: 6e4
	});
	const cats = live.spendByCategory.slice(0, 6);
	const forecastData = live.cashflowForecast;
	const cc = accounts.filter((a) => a.type === "credit");
	const loans = accounts.filter((a) => a.type === "loan");
	const invest = accounts.filter((a) => a.type === "investment");
	const now = Date.now();
	const rangeMs = timeRange === "7d" ? 6048e5 : timeRange === "30d" ? 2592e6 : 7776e6;
	const filteredTxns = allTxns.filter((t) => now - new Date(t.date).getTime() < rangeMs);
	const recentTx = filteredTxns.slice(0, 8);
	const inflow = filteredTxns.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
	const outflow = Math.abs(filteredTxns.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0));
	const dailyData = (0, import_react.useMemo)(() => {
		const days = [];
		for (let i = 6; i >= 0; i--) {
			const d = /* @__PURE__ */ new Date(now - i * 864e5);
			const dayStr = d.toLocaleDateString("en", { weekday: "short" });
			const total = allTxns.filter((t) => new Date(t.date).toDateString() === d.toDateString()).reduce((s, t) => s + Math.abs(t.amount), 0);
			const prevTotal = allTxns.filter((t) => new Date(t.date).toDateString() === (/* @__PURE__ */ new Date(now - (i + 1) * 864e5)).toDateString()).reduce((s, t) => s + Math.abs(t.amount), 0);
			days.push({
				day: dayStr,
				amount: total,
				color: total >= prevTotal ? "hsl(var(--success))" : "hsl(var(--destructive))"
			});
		}
		return days;
	}, [allTxns]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
					eyebrow: "Command Center",
					title: "Live Dashboard",
					description: "Real-time market-style financial data."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-2 text-xs",
					children: [
						"7d",
						"30d",
						"90d"
					].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setTimeRange(r),
						className: cn("px-3 py-1.5 rounded-lg font-semibold border transition-all", timeRange === r ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover:border-primary/40"),
						children: r
					}, r))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-4 rounded-xl bg-card border border-border overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-6 animate-fade-in",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-widest",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "size-3" }), " LIVE"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-px bg-border" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: "Net Worth"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-lg font-bold font-display tabular-nums",
								children: currency(live.netWorth, { compact: true })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-1 items-end h-6 ml-auto",
							children: dailyData.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-3 rounded-t",
								style: {
									height: `${Math.max(4, d.amount / Math.max(...dailyData.map((x) => x.amount)) * 24)}px`,
									background: d.color,
									opacity: .7
								},
								title: `${d.day}: $${d.amount.toFixed(0)}`
							}, i))
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Net Worth",
						tone: "primary",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "size-5" }),
						value: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
							value: live.netWorth,
							format: (n) => currency(n, { compact: true })
						}),
						sub: "Assets − liabilities"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Available Cash",
						tone: "success",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PiggyBank, { className: "size-5" }),
						value: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
							value: live.totalLiquidity,
							format: (n) => currency(n, { compact: true })
						}),
						sub: "Checking + savings"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Monthly Income",
						tone: "accent",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-5" }),
						value: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
							value: live.monthlyIncome,
							format: (n) => currency(n, { compact: true })
						}),
						sub: "Salary + freelance"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Monthly Expenses",
						tone: "muted",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingDown, { className: "size-5" }),
						value: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
							value: live.monthlyExpenses,
							format: (n) => currency(n, { compact: true })
						}),
						sub: `Savings: ${currency(live.monthlySavings, { compact: true })}/mo`
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid lg:grid-cols-3 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-2 p-6 bg-card border border-border rounded-xl shadow-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-widest text-primary mb-1",
							children: "AI Cash Flow Forecast"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold font-display",
							children: "Next 6 months"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/cashflow",
							className: "text-xs text-primary hover:underline",
							children: "Open →"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-64",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
							width: "100%",
							height: "100%",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
								data: forecastData,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
										id: "dashArea",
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
										dataKey: "m",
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
										formatter: (v) => currency(v, { compact: true })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
										type: "monotone",
										dataKey: "actual",
										stroke: "hsl(var(--primary))",
										strokeWidth: 2,
										fill: "url(#dashArea)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
										type: "monotone",
										dataKey: "projected",
										stroke: "hsl(var(--accent))",
										strokeWidth: 2,
										strokeDasharray: "4 4",
										fill: "url(#dashArea)",
										fillOpacity: .3
									})
								]
							})
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 bg-card border border-border rounded-xl shadow-card",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between mb-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-widest text-primary mb-1",
								children: "Financial Health"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-lg font-bold font-display",
								children: "Your score"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/health",
								className: "text-xs text-primary hover:underline",
								children: "Details →"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative grid place-items-center py-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
								viewBox: "0 0 120 120",
								className: "size-40 -rotate-90",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "60",
									cy: "60",
									r: "52",
									stroke: "hsl(var(--muted))",
									strokeWidth: "10",
									fill: "none"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "60",
									cy: "60",
									r: "52",
									stroke: "hsl(var(--primary))",
									strokeWidth: "10",
									fill: "none",
									strokeLinecap: "round",
									strokeDasharray: `${live.healthScore / 100 * 326.7} 326.7`,
									className: "transition-all duration-1000"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute inset-0 grid place-items-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-4xl font-bold font-display tabular-nums",
										children: live.healthScore
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground",
										children: "/ 100"
									})]
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 space-y-1.5 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
									label: "Savings rate",
									value: live.savingsRate >= .2 ? "Excellent" : live.savingsRate >= .1 ? "Good" : "Fair",
									tone: live.savingsRate >= .2 ? "success" : live.savingsRate >= .1 ? "warn" : "danger"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
									label: "Debt ratio",
									value: live.totalDebt > 0 ? `${Math.round(live.totalDebt / (live.netWorth || 1) * 100)}%` : "None",
									tone: live.totalDebt > live.totalLiquidity ? "danger" : live.totalDebt > 0 ? "warn" : "success"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
									label: "Monthly net",
									value: currency(live.monthlyIncome - live.monthlyExpenses),
									tone: live.monthlyIncome > live.monthlyExpenses ? "success" : "danger"
								})
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid lg:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MiniCard, {
						title: "Credit Cards",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "size-4" }),
						link: "/accounts",
						children: [cc.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "No credit cards linked"
						}), cc.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs py-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-medium",
								children: c.bank
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-muted-foreground",
								children: ["•••• ", c.last4]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-destructive",
									children: currency(c.balance)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-muted-foreground",
									children: ["/ ", currency(c.limit ?? 0, { compact: true })]
								})]
							})]
						}, c.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MiniCard, {
						title: "Loans",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Landmark, { className: "size-4" }),
						link: "/accounts",
						children: [
							loans.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "No loans"
							}),
							loans.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs py-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-medium",
									children: l.bank
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-muted-foreground",
									children: [l.apr, "% APR"]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-destructive",
									children: currency(l.balance)
								})]
							}, l.id)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 pt-3 border-t border-border text-xs text-muted-foreground",
								children: ["Total debt: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-foreground",
									children: currency(live.totalDebt, { compact: true })
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MiniCard, {
						title: "Investments",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-4" }),
						link: "/accounts",
						children: [
							invest.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "No investments linked"
							}),
							invest.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs py-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-medium",
									children: i.bank
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-muted-foreground",
									children: i.name
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-primary",
										children: currency(i.balance, { compact: true })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-success",
										children: "+2.4% MTD"
									})]
								})]
							}, i.id)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 pt-3 border-t border-border text-xs text-muted-foreground",
								children: ["Total invested: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-foreground",
									children: currency(live.totalInvestments, { compact: true })
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniCard, {
						title: "Spending Prediction",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrainCircuit, { className: "size-4 text-accent-foreground" }),
						link: "/insights",
						children: prediction ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Next month"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: prediction.nextValue ? `$${Math.round(prediction.nextValue)}` : "—"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Confidence"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-semibold",
										children: [(prediction.confidence * 100).toFixed(0), "%"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Trend"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cn("font-semibold capitalize", prediction.trend === "up" ? "text-destructive" : prediction.trend === "down" ? "text-success" : ""),
										children: prediction.trend
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2 pt-2 border-t border-border",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex gap-1 items-end h-8",
										children: prediction.forecast.slice(0, 7).map((f, i) => {
											const h = f.predicted ? Math.min(100, f.predicted / (prediction.nextValue || 1) * 80) : 0;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex-1 bg-primary/20 rounded-t transition-all duration-500",
												style: { height: `${Math.max(8, h)}%` }
											}, i);
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-[10px] text-muted-foreground mt-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Now" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+7 days" })]
									})]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Sync to see ML predictions."
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-5 bg-card border border-border rounded-xl",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between mb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-bold font-display text-sm",
						children: "Daily spending (last 7 days)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "size-4 text-muted-foreground" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-end gap-2 h-24",
					children: dailyData.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 flex flex-col items-center gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[9px] text-muted-foreground",
								children: ["$", d.amount.toFixed(0)]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-full rounded-t transition-all duration-300",
								style: {
									height: `${Math.max(4, d.amount / Math.max(...dailyData.map((x) => x.amount)) * 80)}%`,
									background: d.color
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] text-muted-foreground",
								children: d.day
							})
						]
					}, i))
				})]
			}),
			recs && recs.filter((r) => r.isRecurring).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-5 bg-card border border-border rounded-xl",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-bold font-display text-sm mb-3",
					children: "Detected recurring payments"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid md:grid-cols-3 gap-3",
					children: recs.filter((r) => r.isRecurring).slice(0, 6).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 rounded-lg bg-muted/50 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold truncate",
								children: r.merchant
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-muted-foreground",
								children: [
									currency(r.avgAmount),
									" · ",
									r.frequency.toFixed(1),
									"/mo"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-1 h-1 bg-muted rounded-full overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full rounded-full",
									style: {
										width: `${r.confidence * 100}%`,
										background: r.confidence > .8 ? "hsl(var(--success))" : "hsl(var(--accent-foreground))"
									}
								})
							})
						]
					}, r.merchant))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid lg:grid-cols-3 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-2 p-6 bg-card border border-border rounded-xl shadow-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold font-display",
							children: "Recent transactions"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/transactions",
							className: "text-xs text-primary hover:underline",
							children: "See all →"
						})]
					}), recentTx.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-border",
						children: recentTx.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-2.5 flex items-center gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "size-9 rounded-lg grid place-items-center text-xs font-bold",
									style: {
										background: `${categoryColor(t.category)}20`,
										color: categoryColor(t.category)
									},
									children: t.merchant.slice(0, 2).toUpperCase()
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-sm font-medium truncate",
										children: t.merchant
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-muted-foreground capitalize",
										children: [
											t.category,
											" · ",
											new Date(t.date).toLocaleDateString()
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-sm font-semibold tabular-nums " + (t.amount > 0 ? "text-success" : ""),
									children: [t.amount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "inline size-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDownRight, { className: "inline size-3" }), currency(t.amount)]
								})
							]
						}, t.id))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground py-4 text-center",
						children: "No transactions in this range."
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-6 bg-card border border-border rounded-xl shadow-card",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-sm font-bold font-display flex items-center gap-2 mb-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "size-4 text-primary" }),
								" ",
								timeRange,
								" summary"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Inflow"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-success",
										children: currency(inflow)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Outflow"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-destructive",
										children: currency(outflow)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between border-t border-border pt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Net"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold " + (inflow - outflow >= 0 ? "text-success" : "text-destructive"),
										children: currency(inflow - outflow)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Transactions"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: filteredTxns.length
									})]
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-6 bg-card border border-border rounded-xl shadow-card",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "text-sm font-bold font-display flex items-center gap-2 mb-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4 text-accent" }), " Savings goals"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/goals",
								className: "text-xs text-primary hover:underline block mb-2",
								children: "Open →"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-3",
								children: goals.slice(0, 3).map((g) => {
									const pct = Math.round(g.saved / g.target * 100);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between text-xs mb-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-medium",
											children: [
												g.emoji,
												" ",
												g.name
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-muted-foreground tabular-nums",
											children: [pct, "%"]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-1.5 bg-muted rounded-full overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-full gradient-primary transition-all duration-700",
											style: { width: `${pct}%` }
										})
									})] }, g.id);
								})
							})
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-6 rounded-2xl bg-gradient-to-br from-primary/10 via-accent/5 to-transparent border border-primary/20",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "size-10 rounded-xl gradient-primary grid place-items-center shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-5 text-primary-foreground" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-widest text-primary mb-1",
								children: "AI Insight"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm",
								children: [
									"You spend approximately ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold",
										children: currency(cats.find((c) => c.category === "Food & Dining")?.amount ?? cats.find((c) => c.category === "dining")?.amount ?? 380)
									}),
									" per month on dining. Cooking at home 2 extra days each week could save around ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold text-primary",
										children: "$80/mo"
									}),
									"."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/assistant",
									className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90",
									children: "Ask the assistant"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/recommendations",
									className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-semibold hover:bg-muted",
									children: "See recommendations"
								})]
							})
						]
					})]
				})
			})
		]
	});
}
function Row({ label, value, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center justify-between",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-semibold " + (tone === "success" ? "text-success" : tone === "warn" ? "text-accent-foreground" : "text-destructive"),
			children: value
		})]
	});
}
function MiniCard({ title, icon, link, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-5 bg-card border border-border rounded-xl shadow-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between mb-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 text-sm font-bold font-display",
				children: [icon, title]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: link,
				className: "text-xs text-primary hover:underline",
				children: "Open"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children })]
	});
}
//#endregion
export { Dashboard as component };
