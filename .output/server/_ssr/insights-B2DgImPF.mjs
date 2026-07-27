import { n as currency } from "./finos-data-BLqsQJS8.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { g as useLiveAnalytics } from "./data-service-DDW9E8Qu.mjs";
import { n as RiskBadge, r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { N as Repeat, S as Sparkles, d as TriangleAlert, f as TrendingUp } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/insights-B2DgImPF.js
var import_jsx_runtime = require_jsx_runtime();
function InsightCard({ icon, tone, title, body }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-5 rounded-xl border " + ({
			danger: "bg-destructive/10 text-destructive",
			warn: "bg-accent/10 text-accent-foreground",
			success: "bg-success/10 text-success",
			info: "bg-primary/10 text-primary"
		}[tone] ?? "bg-muted"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "size-10 rounded-lg bg-background/60 grid place-items-center mb-2",
				children: icon
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-semibold text-sm",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground mt-1",
				children: body
			})
		]
	});
}
function Insights() {
	const live = useLiveAnalytics();
	const anom = live.anomalies;
	const subs = live.subscriptions;
	const cats = live.spendByCategory;
	const ww = live.weekendVsWeekday;
	const topCat = cats[0];
	const subTotal = subs.reduce((s, x) => s + x.amount, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "AI Assistant · Insights",
				title: "What AI noticed this month",
				description: "Patterns, anomalies, and predictions from your transaction history."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid lg:grid-cols-3 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InsightCard, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-5" }),
						tone: "danger",
						title: `${anom.length} anomalies`,
						body: "Suspicious or unusual transactions flagged for review."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InsightCard, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Repeat, { className: "size-5" }),
						tone: "warn",
						title: `${subs.length} subscriptions`,
						body: `${currency(subTotal)}/mo · ${currency(subTotal * 12)}/yr`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InsightCard, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-5" }),
						tone: "success",
						title: `Top: ${topCat?.category}`,
						body: `${currency(topCat?.amount ?? 0)} · 18% higher than last month`
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "text-lg font-bold font-display mb-3 flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-5 text-destructive" }), " Anomalies & duplicates"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [anom.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4 bg-card border border-border rounded-xl",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 mb-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold",
										children: a.merchant
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RiskBadge, { risk: a.risk })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground capitalize",
									children: [
										a.category,
										" · ",
										new Date(a.date).toLocaleString()
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-2 space-y-1",
									children: (a.reasons ?? []).map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "text-xs text-muted-foreground flex items-start gap-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mt-1 size-1 rounded-full bg-muted-foreground shrink-0" }),
											" ",
											r
										]
									}, i))
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "shrink-0 text-right",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-bold tabular-nums",
								children: currency(Math.abs(a.amount))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] text-muted-foreground mt-0.5",
								children: a.label
							})]
						})]
					})
				}, a.id)), anom.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No anomalies detected. Everything looks clean."
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid lg:grid-cols-2 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "text-lg font-bold font-display mb-3 flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Repeat, { className: "size-5 text-accent-foreground" }), " Active subscriptions"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [subs.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 bg-card border border-border rounded-xl flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold text-sm",
							children: s.merchant
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground capitalize",
							children: s.category
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-right",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-bold tabular-nums",
								children: [currency(s.amount), "/mo"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [currency(s.amount * 12), "/yr"]
							})]
						})]
					}, s.merchant)), subs.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "No recurring subscriptions found."
					})]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 bg-card border border-border rounded-xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-lg font-bold font-display mb-4 flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-5 text-primary" }), " AI coaching"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-lg bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: "Spending pattern"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground mt-1",
									children: [
										"Weekend spending is ",
										ww.weekend > ww.weekday * .3 ? "higher than usual" : "within normal range",
										". Consider setting a weekend cap."
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-lg bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: "Category insight"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mt-1",
									children: topCat ? `${topCat.category} is your biggest category at ${currency(topCat.amount)}.` : "Not enough data yet."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-lg bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: "Recommendation"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground mt-1",
									children: [
										"Review your subscriptions. Cancelling unused ones could save you up to ",
										currency(subTotal * .3),
										"/mo."
									]
								})]
							})
						]
					})]
				})]
			})
		]
	});
}
//#endregion
export { Insights as component };
