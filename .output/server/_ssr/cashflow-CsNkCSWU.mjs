import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as currency } from "./finos-data-BLqsQJS8.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { g as useLiveAnalytics, k as useTransactions } from "./data-service-DDW9E8Qu.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as StatCard, r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { B as PiggyBank, Tt as Clock, d as TriangleAlert, f as TrendingUp, q as MousePointer2 } from "../_libs/lucide-react.mjs";
import { a as SheetTitle, i as SheetHeader, n as SheetContent, o as useDebounce, r as SheetDescription, t as Sheet } from "./use-debounce-Bnv64o9r.mjs";
import { c as Area, h as Tooltip, m as ResponsiveContainer, n as AreaChart, o as YAxis, s as XAxis, u as CartesianGrid } from "../_libs/recharts+[...].mjs";
import { c as useConfirm } from "./use-confirm-CC_7hGHf.mjs";
import { t as FilterBar } from "./filter-bar-PWa3kiUI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/cashflow-CsNkCSWU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Cash() {
	const [savingsRaw, setSavingsRaw] = (0, import_react.useState)(0);
	const savings = useDebounce(savingsRaw, 300);
	const { confirm, ConfirmDialog } = useConfirm();
	const live = useLiveAnalytics();
	const { data: txs = [] } = useTransactions();
	const data = live.cashflowForecast.map((r) => ({
		...r,
		projected: r.projected == null ? null : r.projected + savings * 1e3
	}));
	const end = data[data.length - 1].projected ?? 0;
	const lowBal = Math.min(...data.filter((d) => d.projected != null).map((d) => d.projected));
	const [detail, setDetail] = (0, import_react.useState)(null);
	const openDetail = (0, import_react.useCallback)((kind) => setDetail(kind), []);
	const balanceToday = live.totalLiquidity;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Analytics",
				title: "Cash Flow Forecast",
				description: "AI-projected balance, factoring in salary, bills, and recurring spend."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "balanceToday",
						label: "Balance today",
						value: currency(balanceToday, { compact: true }),
						tone: "primary",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-5" }),
						open: openDetail
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "balance6mo",
						label: "Balance in 6 mo",
						value: currency(end, { compact: true }),
						tone: "success",
						open: openDetail
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "monthlyNet",
						label: "Monthly net",
						value: currency(live.monthlyIncome - live.monthlyExpenses, { compact: true }),
						tone: "accent",
						open: openDetail
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "projectedLow",
						label: "Projected low",
						value: currency(lowBal, { compact: true }),
						tone: "muted",
						open: openDetail
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 bg-card border border-border rounded-xl shadow-card",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-4 mb-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-bold font-display",
						children: "12-month view"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-xs text-muted-foreground",
							children: ["Extra savings: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-bold text-foreground",
								children: [
									"$",
									savingsRaw,
									"k/mo"
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 0,
							max: 2,
							step: .1,
							value: savingsRaw,
							onChange: (e) => setSavingsRaw(+e.target.value),
							className: "w-40 accent-primary"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-96",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
						data,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
								id: "cfArea",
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
								formatter: (v) => currency(v)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
								type: "monotone",
								dataKey: "actual",
								stroke: "hsl(var(--muted-foreground))",
								strokeWidth: 2,
								strokeDasharray: "4 4",
								fill: "none"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
								type: "monotone",
								dataKey: "projected",
								stroke: "hsl(var(--primary))",
								strokeWidth: 2,
								fill: "url(#cfArea)"
							})
						]
					}) })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs uppercase tracking-widest text-primary font-semibold",
					children: "What-if simulation"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm",
					children: [
						"Drag the slider to see how extra monthly savings changes your 6-month outlook. Even ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-bold",
							children: "$500/mo"
						}),
						" extra changes the trajectory significantly."
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BalanceTodaySheet, {
				open: detail === "balanceToday",
				onClose: () => setDetail(null),
				txs,
				balanceToday,
				live
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Balance6moSheet, {
				open: detail === "balance6mo",
				onClose: () => setDetail(null),
				txs,
				end,
				live
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonthlyNetSheet, {
				open: detail === "monthlyNet",
				onClose: () => setDetail(null),
				txs,
				live
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectedLowSheet, {
				open: detail === "projectedLow",
				onClose: () => setDetail(null),
				txs,
				lowBal,
				live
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
function BalanceTodaySheet({ open, onClose, txs, balanceToday, live }) {
	const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
	const incTxs = (0, import_react.useMemo)(() => filtered.filter((t) => t.amount > 0).sort((a, b) => +new Date(b.date) - +new Date(a.date)), [filtered]);
	const expTxs = (0, import_react.useMemo)(() => filtered.filter((t) => t.amount < 0).sort((a, b) => +new Date(b.date) - +new Date(a.date)), [filtered]);
	const totalIn = incTxs.reduce((s, t) => s + t.amount, 0);
	const totalOut = Math.abs(expTxs.reduce((s, t) => s + t.amount, 0));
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
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-4" }), " Balance today details"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Daily balance breakdown with income/expense split." })] })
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
										children: "Balance"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(balanceToday, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-success/5 border border-success/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-success font-semibold",
										children: "Inflows"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(totalIn, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-destructive/5 border border-destructive/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-destructive font-semibold",
										children: "Outflows"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(totalOut, { compact: true })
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
											label: "Inflows",
											value: totalIn
										},
										{
											label: "Outflows",
											value: -totalOut
										},
										{
											label: "Net",
											value: totalIn - totalOut
										}
									],
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "balDtl",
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
											fill: "url(#balDtl)"
										})
									]
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-lg bg-success/5 border border-success/20",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-widest text-muted-foreground",
									children: "Income"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold mt-0.5",
									children: [currency(live.monthlyIncome, { compact: true }), "/mo"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-lg bg-destructive/5 border border-destructive/20",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-widest text-muted-foreground",
									children: "Expenses"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold mt-0.5",
									children: [currency(live.monthlyExpenses, { compact: true }), "/mo"]
								})]
							})]
						}),
						incTxs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "size-3" }), " Recent income"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-border max-h-40 overflow-y-auto",
							children: incTxs.slice(0, 10).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2 flex items-center justify-between text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: t.merchant
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-success",
									children: currency(t.amount)
								})]
							}, t.id))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-3 inline mr-1 text-primary" }),
								" Monthly net: ",
								currency(live.monthlyIncome - live.monthlyExpenses, { compact: true }),
								" — ",
								live.monthlyIncome > 0 ? `${Math.round((live.monthlyIncome - live.monthlyExpenses) / live.monthlyIncome * 100)}%` : "—",
								" of income"
							]
						})
					]
				})
			]
		})
	});
}
function Balance6moSheet({ open, onClose, txs, end, live }) {
	const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
	const projData = live.cashflowForecast.filter((r) => r.projected != null);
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
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-4" }), " Balance in 6 months details"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Monthly projection chart and trajectory." })] })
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
										children: "Projected"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(end, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Months"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: projData.length
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Monthly net"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(live.monthlyIncome - live.monthlyExpenses, { compact: true })
									})]
								})
							]
						}),
						projData.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
									data: projData,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "projDtl",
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
											dataKey: "m",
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
											dataKey: "projected",
											stroke: "hsl(var(--success))",
											strokeWidth: 2,
											fill: "url(#projDtl)"
										})
									]
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-border",
							children: projData.map((r) => {
								const net = live.monthlyIncome - live.monthlyExpenses;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2.5 flex items-center justify-between text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: r.m
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold",
											children: currency(r.projected)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: cn("text-xs", net >= 0 ? "text-success" : "text-destructive"),
											children: [
												net >= 0 ? "+" : "",
												currency(net, { compact: true }),
												"/mo"
											]
										})]
									})]
								}, r.m);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-3 inline mr-1 text-success" }),
								" At current trajectory, balance in 6 months is projected at ",
								currency(end, { compact: true }),
								"."
							]
						})
					]
				})
			]
		})
	});
}
function MonthlyNetSheet({ open, onClose, txs, live }) {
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
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PiggyBank, { className: "size-4" }), " Monthly net details"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Income vs expense split with net result." })] })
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
										children: "Income"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(inc, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-destructive/5 border border-destructive/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-destructive font-semibold",
										children: "Expenses"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(exp, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-accent/5 border border-accent/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-accent-foreground font-semibold",
										children: "Net"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: cn("text-xl font-bold mt-0.5", net >= 0 ? "text-success" : "text-destructive"),
										children: currency(net, { compact: true })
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
											value: inc
										},
										{
											label: "Expenses",
											value: -exp
										},
										{
											label: "Net",
											value: net
										}
									],
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "netDtl",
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
											stroke: "hsl(var(--accent-foreground))",
											strokeWidth: 2,
											fill: "url(#netDtl)"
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
										children: currency(live.monthlyIncome, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between p-3 rounded-lg bg-destructive/5 border border-destructive/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Monthly Expenses"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-destructive",
										children: currency(live.monthlyExpenses, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between p-3 rounded-lg bg-accent/5 border border-accent/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Net"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cn("font-semibold", net >= 0 ? "text-success" : "text-destructive"),
										children: currency(net, { compact: true })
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
									children: "Income/Expense"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-lg",
									children: [exp > 0 ? (inc / exp).toFixed(2) : "∞", "x"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-lg bg-destructive/5 border border-destructive/20 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase text-muted-foreground",
									children: "Savings rate"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-lg",
									children: [rate, "%"]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PiggyBank, { className: "size-3 inline mr-1 text-accent-foreground" }),
								" ",
								net >= 0 ? `Positive cash flow of ${currency(net, { compact: true })}/mo — savings rate of ${rate}%.` : `Negative cash flow of ${currency(Math.abs(net), { compact: true })}/mo — consider cutting expenses.`
							]
						})
					]
				})
			]
		})
	});
}
function ProjectedLowSheet({ open, onClose, txs, lowBal, live }) {
	const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
	const projData = live.cashflowForecast.filter((r) => r.projected != null);
	const lowMonth = projData.find((r) => r.projected === lowBal)?.m ?? "—";
	const risky = lowBal < live.monthlyExpenses * 2;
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
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-4" }), " Projected low details"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Risk analysis on projected minimum balance." })] })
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
										children: "Projected low"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: currency(lowBal, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Occurs"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: lowMonth
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: cn("p-3 rounded-xl", risky ? "bg-destructive/5 border border-destructive/20" : "bg-success/5 border border-success/20"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: cn("text-[10px] uppercase tracking-widest font-semibold", risky ? "text-destructive" : "text-success"),
										children: "Risk"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: risky ? "High" : "Low"
									})]
								})
							]
						}),
						projData.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
									data: projData,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "lowDtl",
											x1: "0",
											y1: "0",
											x2: "0",
											y2: "1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "0%",
												stopColor: risky ? "hsl(var(--destructive))" : "hsl(var(--success))",
												stopOpacity: .3
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "100%",
												stopColor: risky ? "hsl(var(--destructive))" : "hsl(var(--success))",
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
											dataKey: "projected",
											stroke: risky ? "hsl(var(--destructive))" : "hsl(var(--success))",
											strokeWidth: 2,
											fill: "url(#lowDtl)"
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
										children: "Low point"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-semibold",
										children: [
											currency(lowBal, { compact: true }),
											" (",
											lowMonth,
											")"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between p-3 rounded-lg bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Monthly expenses"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: currency(live.monthlyExpenses, { compact: true })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between p-3 rounded-lg bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Coverage ratio"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cn("font-semibold", risky ? "text-destructive" : "text-success"),
										children: live.monthlyExpenses > 0 ? `${(lowBal / live.monthlyExpenses).toFixed(1)}x` : "∞"
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-3 inline mr-1" }),
								" ",
								risky ? `Low balance of ${currency(lowBal, { compact: true })} only covers ${(lowBal / live.monthlyExpenses).toFixed(1)} months of expenses — below the recommended 3-6 month emergency fund.` : `Low balance of ${currency(lowBal, { compact: true })} provides adequate cushion.`
							]
						})
					]
				})
			]
		})
	});
}
//#endregion
export { Cash as component };
