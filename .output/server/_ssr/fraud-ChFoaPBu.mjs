import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as currency } from "./finos-data-BLqsQJS8.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { k as useTransactions, r as useAccounts } from "./data-service-DDW9E8Qu.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as StatCard, r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { Dt as CircleCheck, T as Shield, Tt as Clock, Y as Minus, _t as Eye, d as TriangleAlert, f as TrendingUp, it as LoaderCircle, p as TrendingDown, q as MousePointer2 } from "../_libs/lucide-react.mjs";
import { a as SheetTitle, i as SheetHeader, n as SheetContent, o as useDebounce, r as SheetDescription, t as Sheet } from "./use-debounce-Bnv64o9r.mjs";
import { t as useRateLimit } from "./use-rate-limit-CKEqgVY2.mjs";
import { c as Area, h as Tooltip, m as ResponsiveContainer, n as AreaChart, o as YAxis, s as XAxis, u as CartesianGrid } from "../_libs/recharts+[...].mjs";
import { t as FilterBar } from "./filter-bar-PWa3kiUI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/fraud-ChFoaPBu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TrendIcon = ({ trend }) => trend === "up" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-4 text-destructive" }) : trend === "down" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingDown, { className: "size-4 text-success" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "size-4 text-muted-foreground" });
function FraudPage() {
	const { data: accounts = [] } = useAccounts();
	const { data: txs = [] } = useTransactions();
	const fraudRateLimit = useRateLimit(async () => {
		const { detectFraud } = await import("./ml.functions-B5MLrnpo.mjs");
		return detectFraud({ data: {
			userId: "demo-user",
			transactions: txs.map((t) => ({
				id: t.id,
				amount: Math.abs(t.amount),
				merchant: t.merchant,
				category: t.category,
				hour: new Date(t.date).getHours(),
				date: t.date
			}))
		} });
	}, 3, 6e4);
	const qk = (0, import_react.useMemo)(() => [
		"fraud-detection",
		accounts.length,
		txs.length
	], [accounts.length, txs.length]);
	const { data: fraudData, isLoading } = useQuery({
		queryKey: qk,
		queryFn: () => fraudRateLimit.call() ?? Promise.resolve(null),
		enabled: txs.length > 0
	});
	const [detail, setDetail] = (0, import_react.useState)(null);
	const qc = useQueryClient();
	const review = useMutation({
		mutationFn: async ({ alertId, status }) => {
			const { reviewFraudAlert } = await import("./ml.functions-B5MLrnpo.mjs");
			return reviewFraudAlert({ data: {
				userId: "demo-user",
				alertId,
				status
			} });
		},
		onMutate: ({ alertId, status }) => {
			qc.setQueryData(qk, (old) => old ? {
				...old,
				alerts: old.alerts.map((a) => a.id === alertId ? {
					...a,
					status,
					reviewedAt: (/* @__PURE__ */ new Date()).toISOString()
				} : a)
			} : old);
		}
	});
	const openAlerts = (0, import_react.useMemo)(() => (fraudData?.alerts ?? []).filter((a) => a.status === "open"), [fraudData]);
	const highRisk = (0, import_react.useMemo)(() => openAlerts.filter((a) => a.score > .7), [openAlerts]);
	const medRisk = (0, import_react.useMemo)(() => openAlerts.filter((a) => a.score > .4 && a.score <= .7), [openAlerts]);
	const openDetail = (0, import_react.useCallback)((kind) => setDetail(kind), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-4 flex-wrap",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
					eyebrow: "Security",
					title: "Fraud Detection",
					description: "ML-powered anomaly detection scoring every transaction in real time."
				}), fraudData && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					title: fraudData.engine === "python" ? "Scored by py/fraud_service.py" : "Python engine offline — run: npm run fraud",
					className: cn("px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border", fraudData.engine === "python" ? "bg-success/10 text-success border-success/20" : "bg-muted text-muted-foreground border-border"),
					children: fraudData.engine === "python" ? "Python engine" : "TS fallback"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "shield",
						label: "Shield status",
						value: fraudData ? "Active" : "Monitoring",
						tone: "success",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "size-5" }),
						sub: fraudData ? `${fraudData.stats.totalScored} transactions scored` : "Waiting for data",
						open: openDetail
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "highRisk",
						label: "High-risk",
						value: String(highRisk.length),
						tone: "accent",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-5" }),
						sub: fraudData ? `Avg score ${(fraudData.stats.avgScore * 100).toFixed(0)}%` : "",
						open: openDetail
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "underReview",
						label: "Under review",
						value: String(medRisk.length),
						tone: "muted",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-5" }),
						sub: fraudData ? `${fraudData.stats.dailyCount} today` : "",
						open: openDetail
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardBtn, {
						kind: "weeklyTrend",
						label: "Weekly trend",
						value: fraudData ? fraudData.stats.weeklyTrend : "Stable",
						tone: "primary",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendIcon, { trend: fraudData?.stats.weeklyTrend ?? "stable" }),
						sub: fraudData ? `Top: ${fraudData.stats.topReason.slice(0, 20)}` : "",
						open: openDetail
					})
				]
			}),
			fraudData && fraudData.stats.topSignals.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-5 bg-card border border-border rounded-xl",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-3",
					children: "Top Triggering Signals"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 md:grid-cols-4 gap-4",
					children: fraudData.stats.topSignals.slice(0, 4).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-lg font-bold font-display",
								children: s.count
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] text-muted-foreground uppercase mt-0.5",
								children: s.name.replace(/_/g, " ")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-1 h-1 bg-muted rounded-full overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full bg-primary rounded-full",
									style: { width: `${Math.min(100, s.totalWeight * 100)}%` }
								})
							})
						]
					}, s.name))
				})]
			}),
			isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-12 text-center text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-6 mx-auto mb-2 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: "Analyzing transactions with anomaly detection..."
				})]
			}),
			!isLoading && openAlerts.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-12 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-10 mx-auto mb-3 text-success" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: "All clear"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							"No suspicious activity detected across your ",
							accounts.length,
							" account",
							accounts.length !== 1 ? "s" : "",
							"."
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: openAlerts.map((alert) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-5 bg-card border border-border rounded-xl",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-4 flex-1 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "size-10 rounded-xl grid place-items-center shrink-0 " + (alert.score > .7 ? "bg-destructive/10" : "bg-accent/10"),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-5 " + (alert.score > .7 ? "text-destructive" : "text-accent-foreground") })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 flex-wrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold",
											children: alert.merchant
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "px-2 py-0.5 rounded text-[10px] font-bold " + (alert.score > .7 ? "bg-destructive/10 text-destructive" : "bg-accent/10 text-accent-foreground"),
											children: [(alert.score * 100).toFixed(0), "% risk"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground mt-1",
										children: [
											currency(alert.amount),
											" · ",
											new Date(alert.date).toLocaleString()
										]
									}),
									alert.reason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "mt-2 space-y-1",
										children: alert.reason.split(";").map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "text-[11px] text-muted-foreground flex items-start gap-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-destructive mt-0.5",
													children: "▶"
												}),
												" ",
												r.trim()
											]
										}, i))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
										className: "mt-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
											className: "text-[10px] text-muted-foreground cursor-pointer hover:text-foreground",
											children: "Signals"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-1 space-y-0.5",
											children: alert.signals.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[10px] text-muted-foreground font-mono",
												children: [
													s.name,
													": ",
													s.value.toFixed(2),
													" / threshold ",
													s.threshold
												]
											}, i))
										})]
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "shrink-0 flex flex-col gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => review.mutate({
									alertId: alert.id,
									status: "reviewed"
								}),
								disabled: review.isPending,
								className: "h-8 px-3 rounded-lg bg-destructive/10 text-destructive text-xs font-semibold hover:bg-destructive/20 transition-colors disabled:opacity-50",
								children: "Confirm fraud"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => review.mutate({
									alertId: alert.id,
									status: "dismissed"
								}),
								disabled: review.isPending,
								className: "h-8 px-3 rounded-lg bg-muted text-muted-foreground text-xs font-semibold hover:bg-muted/70 transition-colors disabled:opacity-50",
								children: "Not fraud"
							})]
						})]
					})
				}, alert.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 rounded-2xl bg-gradient-to-br from-accent/10 to-transparent border border-accent/20",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs uppercase tracking-widest text-accent-foreground font-semibold",
					children: "How it works"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: [
						"A Python engine (",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "text-foreground",
							children: "py/fraud_service.py"
						}),
						") scores every transaction on",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-foreground",
							children: "9 statistical signals"
						}),
						": amount deviation (z-score), merchant novelty, duplicate-charge detection, high-amount ratio, transaction-hour anomaly, rare merchant, spend velocity, unusual weekend activity, and category deviation. Each transaction is scored against a baseline built from every ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "other" }),
						" transaction, so a first-time merchant actually reads as new. The alerting bar adapts as your history grows."
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldSheet, {
				open: detail === "shield",
				onClose: () => setDetail(null),
				fraudData,
				txs
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HighRiskSheet, {
				open: detail === "highRisk",
				onClose: () => setDetail(null),
				alerts: highRisk,
				fraudData
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnderReviewSheet, {
				open: detail === "underReview",
				onClose: () => setDetail(null),
				alerts: medRisk,
				fraudData
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeeklyTrendSheet, {
				open: detail === "weeklyTrend",
				onClose: () => setDetail(null),
				fraudData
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
function ShieldSheet({ open, onClose, fraudData, txs }) {
	const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
	const shieldTxs = (0, import_react.useMemo)(() => filtered.sort((a, b) => +new Date(b.date) - +new Date(a.date)), [filtered]);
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
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "size-4" }), " Shield status details"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Recent scoring activity and coverage." })] })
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
										children: "Status"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: fraudData ? "Active" : "Monitoring"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Scored"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: fraudData?.stats.totalScored ?? 0
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-muted/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
										children: "Avg score"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xl font-bold mt-0.5",
										children: fraudData ? `${(fraudData.stats.avgScore * 100).toFixed(0)}%` : "—"
									})]
								})
							]
						}),
						fraudData && fraudData.stats.topSignals.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
									data: fraudData.stats.topSignals,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "shieldDtl",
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
											dataKey: "name",
											stroke: "hsl(var(--muted-foreground))",
											fontSize: 10,
											angle: -15,
											textAnchor: "end",
											height: 50
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
											stroke: "hsl(var(--muted-foreground))",
											fontSize: 10
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { contentStyle: {
											background: "hsl(var(--card))",
											border: "1px solid hsl(var(--border))",
											borderRadius: 8,
											fontSize: 12
										} }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
											type: "monotone",
											dataKey: "count",
											stroke: "hsl(var(--success))",
											strokeWidth: 2,
											fill: "url(#shieldDtl)"
										})
									]
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-border",
							children: fraudData?.stats.topSignals.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2.5 flex items-center justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "size-7 rounded-lg bg-success/10 grid place-items-center text-success text-[10px] font-bold",
										children: s.count
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium capitalize",
										children: s.name.replace(/_/g, " ")
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-semibold",
									children: [(s.totalWeight * 100).toFixed(0), "%"]
								})]
							}, s.name))
						}),
						shieldTxs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "size-3" }), " Latest transactions"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-border max-h-48 overflow-y-auto",
							children: shieldTxs.slice(0, 15).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2 flex items-center justify-between text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: t.merchant
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground ml-2",
									children: new Date(t.date).toLocaleDateString()
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: currency(t.amount)
								})]
							}, t.id))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "size-3 inline mr-1 text-success" }),
								" ",
								fraudData ? `${fraudData.stats.totalScored} transactions scored with avg risk ${(fraudData.stats.avgScore * 100).toFixed(0)}%` : "Monitoring enabled — waiting for transaction data."
							]
						})
					]
				})
			]
		})
	});
}
function HighRiskSheet({ open, onClose, alerts }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange: (o) => !o && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "right",
			className: "w-full sm:max-w-lg p-0 overflow-y-auto",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-6 border-b border-border sticky top-0 bg-card z-10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetTitle, {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-4" }), " High-risk details"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "High-risk alerts requiring immediate attention." })] })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-6 pb-6 space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-3 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl bg-destructive/5 border border-destructive/20",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-widest text-destructive font-semibold",
									children: "High-risk"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold mt-0.5",
									children: alerts.length
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
									children: "Max score"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold mt-0.5",
									children: alerts.length > 0 ? `${(Math.max(...alerts.map((a) => a.score)) * 100).toFixed(0)}%` : "—"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
									children: "Avg amount"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold mt-0.5",
									children: alerts.length > 0 ? currency(alerts.reduce((s, a) => s + Math.abs(a.amount), 0) / alerts.length) : "—"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "divide-y divide-border",
						children: [alerts.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-2.5 flex items-center justify-between text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "size-7 rounded-lg bg-destructive/10 grid place-items-center text-destructive text-[10px] font-bold",
									children: a.merchant.slice(0, 2).toUpperCase()
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: a.merchant
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-muted-foreground ml-2",
									children: [(a.score * 100).toFixed(0), "% risk"]
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-destructive",
								children: currency(a.amount)
							})]
						}, a.id)), alerts.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground py-6 text-center",
							children: "No high-risk alerts."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-3 inline mr-1 text-destructive" }),
							" ",
							alerts.length > 0 ? `${alerts.length} high-risk alert(s) — review immediately.` : "All clear — no high-risk activity detected."
						]
					})
				]
			})]
		})
	});
}
function UnderReviewSheet({ open, onClose, alerts }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange: (o) => !o && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "right",
			className: "w-full sm:max-w-lg p-0 overflow-y-auto",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-6 border-b border-border sticky top-0 bg-card z-10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetTitle, {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-4" }), " Under review details"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Medium-risk alerts being monitored." })] })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-6 pb-6 space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-3 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl bg-accent/5 border border-accent/20",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-widest text-accent-foreground font-semibold",
									children: "Under review"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold mt-0.5",
									children: alerts.length
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
									children: "Avg score"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold mt-0.5",
									children: alerts.length > 0 ? `${(alerts.reduce((s, a) => s + a.score, 0) / alerts.length * 100).toFixed(0)}%` : "—"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
									children: "Total amount"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold mt-0.5",
									children: alerts.length > 0 ? currency(alerts.reduce((s, a) => s + Math.abs(a.amount), 0), { compact: true }) : "—"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "divide-y divide-border",
						children: [alerts.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-2.5 flex items-center justify-between text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "size-7 rounded-lg bg-accent/10 grid place-items-center text-accent-foreground text-[10px] font-bold",
									children: a.merchant.slice(0, 2).toUpperCase()
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: a.merchant
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-muted-foreground ml-2",
									children: [(a.score * 100).toFixed(0), "% risk"]
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold",
								children: currency(a.amount)
							})]
						}, a.id)), alerts.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground py-6 text-center",
							children: "No items under review."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-3 inline mr-1 text-accent-foreground" }),
							" ",
							alerts.length > 0 ? `${alerts.length} alert(s) under review — monitoring for escalation.` : "No medium-risk activity to review."
						]
					})
				]
			})]
		})
	});
}
function WeeklyTrendSheet({ open, onClose, fraudData }) {
	const trendChart = (0, import_react.useMemo)(() => {
		if (!fraudData?.alerts) return [];
		const map = /* @__PURE__ */ new Map();
		for (const a of fraudData.alerts) {
			const d = a.date.slice(0, 10);
			map.set(d, (map.get(d) ?? 0) + 1);
		}
		return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, count]) => ({
			date,
			count
		}));
	}, [fraudData]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange: (o) => !o && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "right",
			className: "w-full sm:max-w-lg p-0 overflow-y-auto",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-6 border-b border-border sticky top-0 bg-card z-10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetTitle, {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-4" }), " Weekly trend details"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Alert frequency over time." })] })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-6 pb-6 space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-3 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl bg-primary/5 border border-primary/20",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-widest text-primary font-semibold",
									children: "Trend"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold mt-0.5 capitalize",
									children: fraudData?.stats.weeklyTrend ?? "Stable"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
									children: "Total alerts"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold mt-0.5",
									children: fraudData?.alerts?.length ?? 0
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-widest text-muted-foreground font-semibold",
									children: "Days"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold mt-0.5",
									children: trendChart.length
								})]
							})
						]
					}),
					trendChart.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-40",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
							width: "100%",
							height: "100%",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
								data: trendChart,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
										id: "trendDtl",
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
										dataKey: "date",
										stroke: "hsl(var(--muted-foreground))",
										fontSize: 10,
										angle: -15,
										textAnchor: "end",
										height: 50
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
										stroke: "hsl(var(--muted-foreground))",
										fontSize: 10
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { contentStyle: {
										background: "hsl(var(--card))",
										border: "1px solid hsl(var(--border))",
										borderRadius: 8,
										fontSize: 12
									} }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
										type: "monotone",
										dataKey: "count",
										stroke: "hsl(var(--primary))",
										strokeWidth: 2,
										fill: "url(#trendDtl)"
									})
								]
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-border",
						children: trendChart.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-2.5 flex items-center justify-between text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: new Date(d.date).toLocaleDateString()
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-semibold",
								children: [
									d.count,
									" alert",
									d.count !== 1 ? "s" : ""
								]
							})]
						}, d.date))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-3 inline mr-1 text-primary" }),
							" ",
							fraudData?.stats.weeklyTrend === "up" ? "Alert frequency is increasing — stay vigilant." : fraudData?.stats.weeklyTrend === "down" ? "Alert frequency is decreasing — good trend." : "Alert frequency is stable."
						]
					})
				]
			})]
		})
	});
}
//#endregion
export { FraudPage as component };
