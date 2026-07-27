import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as currency, t as categoryColor } from "./finos-data-BLqsQJS8.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { S as useRemoteBudgets, g as useLiveAnalytics, k as useTransactions } from "./data-service-DDW9E8Qu.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as StatCard, r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { B as PiggyBank, Dt as CircleCheck, Tt as Clock, Yt as ArrowDownRight, d as TriangleAlert, q as MousePointer2, v as Target } from "../_libs/lucide-react.mjs";
import { a as SheetTitle, i as SheetHeader, n as SheetContent, o as useDebounce, r as SheetDescription, t as Sheet } from "./use-debounce-Bnv64o9r.mjs";
import { c as Area, h as Tooltip, m as ResponsiveContainer, n as AreaChart, o as YAxis, s as XAxis, u as CartesianGrid } from "../_libs/recharts+[...].mjs";
import { c as useConfirm } from "./use-confirm-CC_7hGHf.mjs";
import { t as FilterBar } from "./filter-bar-PWa3kiUI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/budget-CCIlag4K.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Budget() {
	const { data: budgets = [] } = useRemoteBudgets();
	const { data: txs = [] } = useTransactions();
	const analytics = useLiveAnalytics();
	const spent = analytics.spendByCategory;
	const totalBudget = budgets.reduce((s, b) => s + b.monthly, 0);
	const totalSpent = spent.reduce((s, x) => s + x.amount, 0);
	const income = analytics.monthlyIncome;
	const [detail, setDetail] = (0, import_react.useState)(null);
	const { confirm, ConfirmDialog } = useConfirm();
	const openDetail = (0, import_react.useCallback)((kind) => setDetail(kind), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Budget & Savings",
				title: "Budget planner",
				description: "AI creates budgets from your history; you tweak and track."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "totalBudget",
						label: "Total Budget",
						value: currency(totalBudget, { compact: true }),
						tone: "primary",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, { className: "size-5" }),
						open: openDetail
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "spentMonth",
						label: "Spent This Month",
						value: currency(totalSpent, { compact: true }),
						tone: "accent",
						bar: Math.min(1, totalSpent / totalBudget),
						open: openDetail
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "remaining",
						label: "Remaining",
						value: currency(Math.max(0, totalBudget - totalSpent), { compact: true }),
						tone: "success",
						open: openDetail
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "afterIncome",
						label: "After Income",
						value: currency(income - totalSpent, { compact: true }),
						tone: "muted",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PiggyBank, { className: "size-5" }),
						sub: "Available to save",
						open: openDetail
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: budgets.map((b) => {
					const s = spent.find((x) => x.category === b.category)?.amount ?? 0;
					const pct = s / b.monthly * 100;
					const over = pct > 100;
					const near = pct > 80 && !over;
					const color = categoryColor(b.category);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-5 bg-card border border-border rounded-xl",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between mb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "size-10 rounded-lg text-lg grid place-items-center",
									style: { background: `${color}20` },
									children: b.icon ?? "💰"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold capitalize",
									children: b.category
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										currency(s),
										" of ",
										currency(b.monthly)
									]
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [
									over && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 text-xs text-destructive",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-3" }), " Over"]
									}),
									near && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 text-xs text-accent-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-3" }), " Near limit"]
									}),
									!over && !near && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 text-xs text-success",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-3" }), " On track"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-sm font-bold tabular-nums w-14 text-right",
										children: [Math.round(pct), "%"]
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-2 bg-muted rounded-full overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-full rounded-full transition-all duration-700",
								style: {
									width: `${Math.min(100, pct)}%`,
									background: over ? "hsl(var(--destructive))" : color
								}
							})
						})]
					}, b.category);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs uppercase tracking-widest text-primary font-semibold",
						children: "AI budget suggestion"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm",
						children: [
							"Based on your last 3 months, a healthier split would be ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-bold",
								children: "50% needs / 30% wants / 20% savings"
							}),
							". That means moving ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-bold",
								children: [currency(Math.round(analytics.monthlyExpenses * .05)), "/mo"]
							}),
							" from dining and shopping into your Emergency Fund."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: async () => {
							if (!await confirm("Apply budget suggestion?", "This will update your budget allocations.")) return;
						},
						className: "mt-4 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90",
						children: "Apply suggestion"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TotalBudgetSheet, {
				open: detail === "totalBudget",
				onClose: () => setDetail(null),
				budgets,
				totalBudget,
				spent,
				totalSpent,
				txs
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpentMonthSheet, {
				open: detail === "spentMonth",
				onClose: () => setDetail(null),
				budgets,
				totalBudget,
				spent,
				totalSpent,
				txs
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RemainingSheet, {
				open: detail === "remaining",
				onClose: () => setDetail(null),
				budgets,
				totalBudget,
				spent,
				totalSpent,
				txs
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AfterIncomeSheet, {
				open: detail === "afterIncome",
				onClose: () => setDetail(null),
				budgets,
				totalBudget,
				spent,
				totalSpent,
				txs,
				income,
				analytics
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {})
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
function TotalBudgetSheet({ open, onClose, budgets, totalBudget, spent, totalSpent, txs }) {
	const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
	const budgetChart = (0, import_react.useMemo)(() => {
		return budgets.map((b) => {
			const s = spent.find((x) => x.category === b.category)?.amount ?? 0;
			return {
				category: b.category,
				budget: b.monthly,
				spent: s
			};
		});
	}, [budgets, spent]);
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
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, { className: "size-4" }), " Total Budget details"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Category budget breakdown vs actuals." })] })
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
										children: "Budget"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(totalBudget, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Categories"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: budgets.length
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Utilization"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: totalBudget > 0 ? `${Math.round(totalSpent / totalBudget * 100)}%` : "—"
									})]
								})
							]
						}),
						budgetChart.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
									data: budgetChart,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "budDtl",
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
											dataKey: "budget",
											stroke: "hsl(var(--primary))",
											strokeWidth: 2,
											fill: "url(#budDtl)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
											type: "monotone",
											dataKey: "spent",
											stroke: "hsl(var(--destructive))",
											strokeWidth: 1.5,
											fill: "none",
											strokeDasharray: "4 3"
										})
									]
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-border",
							children: budgetChart.map((b) => {
								const over = b.spent > b.budget;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2.5 flex items-center justify-between text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "size-7 rounded-lg bg-muted grid place-items-center text-[10px] font-bold",
											children: b.category.slice(0, 2).toUpperCase()
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium capitalize",
											children: b.category
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold",
											children: currency(b.budget)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: cn("font-semibold", over ? "text-destructive" : "text-success"),
											children: currency(b.spent)
										})]
									})]
								}, b.category);
							})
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
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, { className: "size-3 inline mr-1 text-primary" }),
								" ",
								totalBudget > 0 ? `${Math.round(totalSpent / totalBudget * 100)}% of total budget used${totalSpent > totalBudget ? " — over budget!" : "."}` : "No budgets set."
							]
						})
					]
				})
			]
		})
	});
}
function SpentMonthSheet({ open, onClose, budgets, totalBudget, spent, totalSpent, txs }) {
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
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, { className: "size-4" }), " Spent This Month details"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Spending by category this month." })] })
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
										children: "Spent"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(totalSpent, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Categories"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: spent.length
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "vs Budget"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: totalBudget > 0 ? `${Math.round(totalSpent / totalBudget * 100)}%` : "—"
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
									data: spent,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "spentDtl",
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
											stroke: "hsl(var(--accent-foreground))",
											strokeWidth: 2,
											fill: "url(#spentDtl)"
										})
									]
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-border",
							children: spent.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2.5 flex items-center justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "size-7 rounded-lg bg-accent/10 grid place-items-center text-accent-foreground text-[10px] font-bold uppercase",
										children: s.category.slice(0, 3)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium capitalize",
										children: s.category
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: currency(s.amount)
								})]
							}, s.category))
						}),
						detailTxs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "size-3" }), " Latest spending"]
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
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDownRight, { className: "size-3 inline mr-1 text-accent-foreground" }),
								" Top category: ",
								spent[0]?.category ?? "—",
								" (",
								spent[0] ? currency(spent[0].amount) : "—",
								")"
							]
						})
					]
				})
			]
		})
	});
}
function RemainingSheet({ open, onClose, budgets, totalBudget, spent, totalSpent, txs }) {
	const remaining = Math.max(0, totalBudget - totalSpent);
	const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
	const detailTxs = (0, import_react.useMemo)(() => filtered.filter((t) => t.amount < 0).sort((a, b) => +new Date(b.date) - +new Date(a.date)), [filtered]);
	const recommendation = (0, import_react.useMemo)(() => {
		return {
			overBudget: budgets.filter((b) => {
				return (spent.find((x) => x.category === b.category)?.amount ?? 0) > b.monthly;
			}),
			underBudget: budgets.filter((b) => {
				return (spent.find((x) => x.category === b.category)?.amount ?? 0) < b.monthly * .5;
			})
		};
	}, [budgets, spent]);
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
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PiggyBank, { className: "size-4" }), " Remaining details"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Recommended allocation of remaining budget." })] })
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
										children: "Remaining"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(remaining, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Over budget"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: recommendation.overBudget.length
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Under budget"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: recommendation.underBudget.length
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between p-3 rounded-lg bg-success/5 border border-success/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Total Budget"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: currency(totalBudget, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between p-3 rounded-lg bg-destructive/5 border border-destructive/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Spent"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-destructive",
										children: currency(totalSpent, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between p-3 rounded-lg bg-success/5 border border-success/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Remaining"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-success",
										children: currency(remaining, { compact: true })
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "divide-y divide-border",
							children: [recommendation.overBudget.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2.5 flex items-center justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "size-7 rounded-lg bg-destructive/10 grid place-items-center text-destructive text-[10px] font-bold uppercase",
											children: b.category.slice(0, 2)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium capitalize",
											children: b.category
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-destructive",
											children: "Over"
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: currency(b.monthly)
								})]
							}, b.category)), recommendation.underBudget.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2.5 flex items-center justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "size-7 rounded-lg bg-success/10 grid place-items-center text-success text-[10px] font-bold uppercase",
											children: b.category.slice(0, 2)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium capitalize",
											children: b.category
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-success",
											children: "Under"
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: currency(b.monthly)
								})]
							}, b.category))]
						}),
						detailTxs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "size-3" }), " Latest spending"]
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
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PiggyBank, { className: "size-3 inline mr-1 text-success" }),
								" ",
								remaining > 0 ? `You have ${currency(remaining, { compact: true })} remaining — consider saving or reallocating to over-budget categories.` : "No remaining budget — you've used it all."
							]
						})
					]
				})
			]
		})
	});
}
function AfterIncomeSheet({ open, onClose, budgets, totalBudget, spent, totalSpent, txs, income, analytics }) {
	const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
	const detailTxs = (0, import_react.useMemo)(() => filtered.sort((a, b) => +new Date(b.date) - +new Date(a.date)), [filtered]);
	const afterIncome = income - totalSpent;
	const potentialSavings = afterIncome * 12;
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
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PiggyBank, { className: "size-4" }), " After Income details"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Savings projection after expenses." })] })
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
										children: "After income"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(afterIncome, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-success/5 border border-success/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-success font-semibold",
										children: "Annual projection"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(potentialSavings, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Savings rate"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: income > 0 ? `${Math.round(afterIncome / income * 100)}%` : "—"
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
									data: [
										{
											label: "Income",
											value: income
										},
										{
											label: "Spent",
											value: -totalSpent
										},
										{
											label: "Remaining",
											value: afterIncome
										}
									],
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "afterDtl",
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
											stroke: "hsl(var(--success))",
											strokeWidth: 2,
											fill: "url(#afterDtl)"
										})
									]
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between p-3 rounded-lg bg-success/5 border border-success/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Monthly Income"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-success",
										children: currency(income, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between p-3 rounded-lg bg-destructive/5 border border-destructive/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Total Spent"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-destructive",
										children: currency(totalSpent, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between p-3 rounded-lg bg-success/5 border border-success/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Available to Save"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-success",
										children: currency(afterIncome, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between p-3 rounded-lg bg-primary/5 border border-primary/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Annual Projection"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: currency(potentialSavings, { compact: true })
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-lg bg-success/5 border border-success/20 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase text-muted-foreground",
									children: "Expense ratio"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold text-lg",
									children: income > 0 ? `${Math.round(totalSpent / income * 100)}%` : "—"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-lg bg-primary/5 border border-primary/20 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase text-muted-foreground",
									children: "Target 50/30/20"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold text-lg",
									children: income > 0 ? currency(income * .2, { compact: true }) : "—"
								})]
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
									className: cn("font-semibold", t.amount >= 0 ? "text-success" : "text-destructive"),
									children: currency(t.amount)
								})]
							}, t.id))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PiggyBank, { className: "size-3 inline mr-1 text-success" }),
								" At this rate, you could save ",
								currency(potentialSavings, { compact: true }),
								" annually — ",
								afterIncome > 0 ? "great progress!" : "consider reducing expenses."
							]
						})
					]
				})
			]
		})
	});
}
//#endregion
export { Budget as component };
