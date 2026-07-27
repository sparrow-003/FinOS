import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as currency, t as categoryColor } from "./finos-data-BLqsQJS8.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { g as useLiveAnalytics, k as useTransactions } from "./data-service-DDW9E8Qu.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as StatCard, r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { Ft as Calendar, Gt as ArrowUpRight, Tt as Clock, Y as Minus, f as TrendingUp, p as TrendingDown, q as MousePointer2, w as ShoppingBag, zt as BrainCircuit } from "../_libs/lucide-react.mjs";
import { a as SheetTitle, i as SheetHeader, n as SheetContent, o as useDebounce, r as SheetDescription, t as Sheet } from "./use-debounce-Bnv64o9r.mjs";
import { t as useRateLimit } from "./use-rate-limit-CKEqgVY2.mjs";
import { a as LineChart, c as Area, f as Pie, h as Tooltip, l as Line, m as ResponsiveContainer, n as AreaChart, o as YAxis, p as Cell, r as PieChart, s as XAxis, u as CartesianGrid } from "../_libs/recharts+[...].mjs";
import { t as FilterBar } from "./filter-bar-PWa3kiUI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/spending-Oxd7-cqF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TrendIcon = ({ trend }) => trend === "up" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-4 text-destructive" }) : trend === "down" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingDown, { className: "size-4 text-success" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "size-4 text-muted-foreground" });
function Spending() {
	const live = useLiveAnalytics();
	const { data: txs = [] } = useTransactions();
	const cats = live.spendByCategory;
	const merchants = live.spendByMerchant.slice(0, 8);
	const daily = live.dailySpending.slice(-14);
	const ww = live.weekendVsWeekday;
	const total = cats.reduce((s, c) => s + c.amount, 0);
	const avg = Math.round(total / 30);
	const top = cats[0];
	const [detail, setDetail] = (0, import_react.useState)(null);
	const predictionRateLimit = useRateLimit(async () => {
		const { getPrediction } = await import("./ml.functions-B5MLrnpo.mjs");
		return getPrediction({ data: {
			values: [
				total * .9,
				total * .95,
				total,
				total * 1.05
			],
			periods: 3
		} });
	}, 5, 6e4);
	const { data: prediction } = useQuery({
		queryKey: ["spending-prediction", total],
		queryFn: () => predictionRateLimit.call() ?? Promise.resolve(null),
		enabled: total > 0,
		staleTime: 6e4
	});
	const categoryPredRateLimit = useRateLimit(async () => {
		const { getCategoryPredictions } = await import("./ml.functions-B5MLrnpo.mjs");
		return getCategoryPredictions({ data: { transactions: live.monthlyIncomeExpense.flatMap((m) => [{
			amount: -m.expense,
			merchant: "expenses",
			description: "Monthly expenses",
			date: `${m.month}-01`
		}]) } });
	}, 5, 6e4);
	const { data: categoryPreds } = useQuery({
		queryKey: ["category-prediction", live.monthlyIncomeExpense.length],
		queryFn: () => categoryPredRateLimit.call() ?? Promise.resolve(null),
		enabled: live.monthlyIncomeExpense.length > 0,
		staleTime: 6e4
	});
	const openDetail = (0, import_react.useCallback)((kind) => setDetail(kind), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Analytics",
				title: "Spending analysis",
				description: "How you spend — analyzed daily, by merchant, by category."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "monthlySpend",
						label: "Monthly Spend",
						value: currency(total, { compact: true }),
						tone: "primary",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "size-5" }),
						open: openDetail
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "dailyAvg",
						label: "Daily Average",
						value: currency(avg),
						tone: "accent",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "size-5" }),
						open: openDetail
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "topCategory",
						label: "Top Category",
						value: top?.category ?? "—",
						sub: currency(top?.amount ?? 0),
						tone: "success",
						open: openDetail
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "weekendShare",
						label: "Weekend Share",
						value: `${Math.round(ww.weekend / (ww.weekend + ww.weekday) * 100)}%`,
						sub: currency(ww.weekend, { compact: true }),
						tone: "muted",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-5" }),
						open: openDetail
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid lg:grid-cols-2 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 bg-card border border-border rounded-xl shadow-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-bold font-display mb-4",
						children: "Category share"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-72",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PieChart, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pie, {
							data: cats.map((c) => ({
								name: c.category,
								value: c.amount,
								fill: categoryColor(c.category)
							})),
							innerRadius: 50,
							outerRadius: 110,
							paddingAngle: 2,
							dataKey: "value",
							children: cats.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, { fill: categoryColor(c.category) }, i))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
							contentStyle: {
								background: "hsl(var(--card))",
								border: "1px solid hsl(var(--border))",
								borderRadius: 8,
								fontSize: 12
							},
							formatter: (v) => currency(v)
						})] }) })
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 bg-card border border-border rounded-xl shadow-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-bold font-display mb-4",
						children: "Daily trend (14 days)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-72",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LineChart, {
							data: daily,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
									strokeDasharray: "3 3",
									stroke: "hsl(var(--border))"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
									dataKey: "day",
									stroke: "hsl(var(--muted-foreground))",
									fontSize: 11
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
									stroke: "hsl(var(--muted-foreground))",
									fontSize: 11,
									tickFormatter: (n) => `$${n}`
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
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
									type: "monotone",
									dataKey: "amount",
									stroke: "hsl(var(--primary))",
									strokeWidth: 2,
									dot: false
								})
							]
						}) })
					})]
				})]
			}),
			prediction && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 bg-card border border-border rounded-xl shadow-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrainCircuit, { className: "size-5 text-accent-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-bold font-display",
							children: "ML Spending Forecast"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 md:grid-cols-4 gap-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] uppercase text-muted-foreground",
								children: "Next month"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-bold text-lg",
								children: currency(prediction.nextValue)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] uppercase text-muted-foreground",
								children: "Confidence"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-bold",
								children: [(prediction.confidence * 100).toFixed(0), "%"]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] uppercase text-muted-foreground",
								children: "Trend"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-bold inline-flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendIcon, { trend: prediction.trend }), prediction.trend]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] uppercase text-muted-foreground",
								children: "Regime"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-bold capitalize",
								children: prediction.regime
							})] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-1 items-end h-12",
							children: prediction.forecast.map((f, i) => {
								const h = f.predicted ? Math.min(100, f.predicted / (prediction.nextValue || 1) * 90) : 0;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 flex flex-col items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[9px] text-muted-foreground",
										children: ["$", f.predicted?.toFixed(0)]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-full bg-primary/20 rounded-t",
										style: { height: `${Math.max(8, h)}%` }
									})]
								}, i);
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-between text-[10px] text-muted-foreground mt-1",
							children: prediction.forecast.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: new Date(f.date).toLocaleDateString("en", { weekday: "short" }) }, i))
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 bg-card border border-border rounded-xl shadow-card",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-bold font-display mb-4",
					children: "Top merchants"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: merchants.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-muted-foreground w-5",
							children: [i + 1, "."]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between mb-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-medium",
									children: m.merchant
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-semibold tabular-nums",
									children: currency(m.amount)
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-1.5 bg-muted rounded-full overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full gradient-primary",
									style: { width: `${m.amount / total * 100}%` }
								})
							})]
						})]
					}, m.merchant))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonthlySpendSheet, {
				open: detail === "monthlySpend",
				onClose: () => setDetail(null),
				txs,
				cats,
				total
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DailyAvgSheet, {
				open: detail === "dailyAvg",
				onClose: () => setDetail(null),
				txs,
				daily,
				avg
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopCategorySheet, {
				open: detail === "topCategory",
				onClose: () => setDetail(null),
				txs,
				top,
				cats
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeekendShareSheet, {
				open: detail === "weekendShare",
				onClose: () => setDetail(null),
				txs,
				ww,
				total
			})
		]
	});
}
function CardBtn({ kind, label, value, icon, tone, bar, open, sub }) {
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
				sub: sub ?? ""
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
				rows = rows.filter((t) => t.merchant?.toLowerCase().includes(q) || t.category?.toLowerCase().includes(q));
			}
			return rows;
		}, [
			txs,
			dateRange,
			search
		])
	};
}
function MonthlySpendSheet({ open, onClose, txs, cats, total }) {
	const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
	const detailTxs = (0, import_react.useMemo)(() => filtered.filter((t) => t.amount < 0).sort((a, b) => +new Date(b.date) - +new Date(a.date)), [filtered]);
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
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "size-4" }), " Monthly Spend details"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Category breakdown of total monthly spend." })] })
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
										children: "Total"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(total, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Categories"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: cats.length
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Top cat"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5 capitalize",
										children: cats[0]?.category ?? "—"
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
									data: cats,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "mspDtl",
											x1: "0",
											y1: "0",
											x2: "0",
											y2: "1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "0%",
												stopColor: "hsl(var(--primary))",
												stopOpacity: .3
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
											dataKey: "category",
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
											stroke: "hsl(var(--primary))",
											strokeWidth: 2,
											fill: "url(#mspDtl)"
										})
									]
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-border",
							children: cats.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2.5 flex items-center justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "size-7 rounded-lg grid place-items-center text-[10px] font-bold",
										style: {
											background: `${categoryColor(c.category)}20`,
											color: categoryColor(c.category)
										},
										children: c.category.slice(0, 3).toUpperCase()
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium capitalize",
										children: c.category
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs text-muted-foreground",
										children: [Math.round(c.amount / total * 100), "%"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: currency(c.amount)
									})]
								})]
							}, c.category))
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
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "size-3 inline mr-1 text-primary" }),
								" Top category: ",
								cats[0]?.category ?? "—",
								" (",
								cats[0] ? currency(cats[0].amount) : "—",
								") — ",
								cats[0] ? `${Math.round(cats[0].amount / total * 100)}%` : "—",
								" of total spend."
							]
						})
					]
				})
			]
		})
	});
}
function DailyAvgSheet({ open, onClose, txs, daily, avg }) {
	const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
	const detailTxs = (0, import_react.useMemo)(() => filtered.filter((t) => t.amount < 0).sort((a, b) => +new Date(b.date) - +new Date(a.date)), [filtered]);
	const dailyTotal = detailTxs.reduce((s, t) => s + Math.abs(t.amount), 0);
	const dailyAvg = detailTxs.length > 0 ? Math.round(dailyTotal / Math.max(1, [...new Set(detailTxs.map((t) => t.date.slice(0, 10)))].length)) : 0;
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
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "size-4" }), " Daily Average details"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Daily trend chart with averages." })] })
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
									className: "p-3 rounded-xl bg-accent/5 border border-accent/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-accent-foreground font-semibold",
										children: "Avg/day"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(avg)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Filtered avg"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(dailyAvg)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Days"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: daily.length
									})]
								})
							]
						}),
						daily.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
									data: daily,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "avgDtl",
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
											dataKey: "day",
											stroke: "hsl(var(--muted-foreground))",
											fontSize: 10
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
											stroke: "hsl(var(--muted-foreground))",
											fontSize: 10,
											tickFormatter: (n) => `$${n}`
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
											stroke: "hsl(var(--accent-foreground))",
											strokeWidth: 2,
											fill: "url(#avgDtl)"
										})
									]
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "divide-y divide-border",
							children: [daily.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2.5 flex items-center justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: d.day
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: currency(d.amount)
								})]
							}, d.day)), daily.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground py-6 text-center",
								children: "No daily data."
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
									className: "font-semibold text-destructive",
									children: currency(t.amount)
								})]
							}, t.id))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "size-3 inline mr-1 text-accent-foreground" }),
								" Average daily spend: ",
								currency(avg),
								" — ",
								dailyAvg > avg ? "filtered period is above average." : "filtered period is below average."
							]
						})
					]
				})
			]
		})
	});
}
function TopCategorySheet({ open, onClose, txs, top, cats }) {
	const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
	const topCatTxs = (0, import_react.useMemo)(() => filtered.filter((t) => t.amount < 0 && t.category === top?.category).sort((a, b) => +new Date(b.date) - +new Date(a.date)), [filtered, top]);
	const total = cats.reduce((s, c) => s + c.amount, 0);
	const topShare = top ? Math.round(top.amount / total * 100) : 0;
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
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "size-4" }), " Top Category details"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Details on your highest spending category." })] })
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
										children: "Category"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5 capitalize",
										children: top?.category ?? "—"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Amount"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: top ? currency(top.amount) : "—"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Share"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xl font-bold mt-0.5",
										children: [topShare, "%"]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
									data: cats,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "topDtl",
											x1: "0",
											y1: "0",
											x2: "0",
											y2: "1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "0%",
												stopColor: "hsl(var(--success))",
												stopOpacity: .3
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "100%",
												stopColor: "hsl(var(--success))",
												stopOpacity: 0
											})]
										}) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
											strokeDasharray: "3 3",
											stroke: "hsl(var(--border))"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
											dataKey: "category",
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
											stroke: "hsl(var(--success))",
											strokeWidth: 2,
											fill: "url(#topDtl)"
										})
									]
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-border",
							children: cats.slice(0, 8).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2.5 flex items-center justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "size-7 rounded-lg grid place-items-center text-[10px] font-bold",
										style: {
											background: `${categoryColor(c.category)}20`,
											color: categoryColor(c.category)
										},
										children: c.category.slice(0, 3).toUpperCase()
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cn("font-medium capitalize", c.category === top?.category && "font-bold"),
										children: c.category
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs text-muted-foreground",
										children: [Math.round(c.amount / total * 100), "%"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: currency(c.amount)
									})]
								})]
							}, c.category))
						}),
						topCatTxs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "size-3" }),
								" Latest ",
								top?.category,
								" transactions"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-border max-h-48 overflow-y-auto",
							children: topCatTxs.slice(0, 15).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2 flex items-center justify-between text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: t.merchant
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground ml-2",
									children: new Date(t.date).toLocaleDateString()
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-destructive",
									children: currency(t.amount)
								})]
							}, t.id))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "size-3 inline mr-1 text-success" }),
								" ",
								top?.category ?? "—",
								" is your top category at ",
								topShare,
								"% of total spend (",
								top ? currency(top.amount) : "—",
								")."
							]
						})
					]
				})
			]
		})
	});
}
function WeekendShareSheet({ open, onClose, txs, ww, total }) {
	const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
	const detailTxs = (0, import_react.useMemo)(() => filtered.filter((t) => t.amount < 0).sort((a, b) => +new Date(b.date) - +new Date(a.date)), [filtered]);
	const weekendPct = ww.weekend + ww.weekday > 0 ? Math.round(ww.weekend / (ww.weekend + ww.weekday) * 100) : 0;
	const weekdayPct = 100 - weekendPct;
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
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-4" }), " Weekend Share details"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Weekday vs weekend spending comparison." })] })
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
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Weekend"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(ww.weekend, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Weekday"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(ww.weekday, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-primary/5 border border-primary/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-primary font-semibold",
										children: "Weekend %"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xl font-bold mt-0.5",
										children: [weekendPct, "%"]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
									data: [{
										label: "Weekday",
										value: ww.weekday
									}, {
										label: "Weekend",
										value: ww.weekend
									}],
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "wwDtl",
											x1: "0",
											y1: "0",
											x2: "0",
											y2: "1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "0%",
												stopColor: "hsl(var(--primary))",
												stopOpacity: .3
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
											dataKey: "label",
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
											dataKey: "value",
											stroke: "hsl(var(--primary))",
											strokeWidth: 2,
											fill: "url(#wwDtl)"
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
										children: "Weekend spend"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-semibold",
										children: [
											currency(ww.weekend, { compact: true }),
											" (",
											weekendPct,
											"%)"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between p-3 rounded-lg bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Weekday spend"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-semibold",
										children: [
											currency(ww.weekday, { compact: true }),
											" (",
											weekdayPct,
											"%)"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between p-3 rounded-lg bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Weekend/weekday ratio"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-semibold",
										children: [ww.weekday > 0 ? (ww.weekend / ww.weekday).toFixed(2) : "∞", "x"]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "h-3 bg-muted rounded-full overflow-hidden",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-full bg-primary rounded-full",
								style: { width: `${weekendPct}%` }
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between text-[10px] text-muted-foreground mt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Weekday ",
									weekdayPct,
									"%"
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Weekend ",
									weekendPct,
									"%"
								] })]
							})]
						}),
						detailTxs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "size-3" }), " Latest transactions"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-border max-h-48 overflow-y-auto",
							children: detailTxs.slice(0, 15).map((t) => {
								const d = new Date(t.date).getUTCDay();
								const isWeekend = d === 0 || d === 6;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2 flex items-center justify-between text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: t.merchant
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-muted-foreground ml-2",
										children: [
											isWeekend ? "Weekend" : "Weekday",
											" · ",
											new Date(t.date).toLocaleDateString()
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-destructive",
										children: currency(t.amount)
									})]
								}, t.id);
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-3 inline mr-1 text-primary" }),
								" ",
								weekendPct > 40 ? "High weekend spending — consider meal prepping and planning to reduce weekend costs." : weekendPct > 25 ? "Moderate weekend spending within typical range." : "Low weekend spending — great discipline!"
							]
						})
					]
				})
			]
		})
	});
}
//#endregion
export { Spending as component };
