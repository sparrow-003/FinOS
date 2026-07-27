import { n as currency } from "./finos-data-BLqsQJS8.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { g as useLiveAnalytics, r as useAccounts } from "./data-service-DDW9E8Qu.mjs";
import { r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { Dt as CircleCheck, Et as CircleX, Ot as CircleAlert } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/health-5GUF48Zg.js
var import_jsx_runtime = require_jsx_runtime();
function Metric({ label, value, target, ok, ideal }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-5 bg-card border border-border rounded-xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between mb-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-widest text-muted-foreground",
					children: label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ok === "good" ? CircleCheck : ok === "fair" ? CircleAlert : CircleX, { className: "size-5 " + (ok === "good" ? "text-success" : ok === "fair" ? "text-accent-foreground" : "text-destructive") })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-2xl font-bold font-display tabular-nums",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-xs text-muted-foreground",
				children: ["Target: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-semibold text-foreground",
					children: target
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-muted-foreground",
				children: ideal
			})
		]
	});
}
function Health() {
	const live = useLiveAnalytics();
	const { data: accounts = [] } = useAccounts();
	const score = live.healthScore;
	const sr = live.savingsRate;
	const debtRatio = Math.round(live.totalDebt / (live.monthlyIncome * 12) * 100);
	const checking = accounts.filter((a) => a.type === "checking" || a.type === "savings");
	const emergencyMonths = Math.round(checking.reduce((s, a) => s + (a.balance ?? 0), 0) / live.monthlyExpenses * 10) / 10;
	const tier = score >= 80 ? {
		label: "Excellent",
		color: "text-success"
	} : score >= 60 ? {
		label: "Good",
		color: "text-primary"
	} : score >= 40 ? {
		label: "Fair",
		color: "text-accent-foreground"
	} : {
		label: "Needs work",
		color: "text-destructive"
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Analytics",
				title: "Financial health",
				description: `Score: ${score}/100 · ${tier.label}`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-10 bg-card border border-border rounded-2xl text-center space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs uppercase tracking-widest text-muted-foreground",
						children: "Financial Health Score"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-7xl font-bold font-display " + tier.color,
						children: score
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-lg font-semibold " + tier.color,
						children: tier.label
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "max-w-md mx-auto h-3 bg-muted rounded-full overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full rounded-full transition-all duration-1000 " + (score >= 60 ? "gradient-primary" : "bg-destructive"),
							style: { width: `${score}%` }
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid md:grid-cols-2 lg:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Savings Rate",
						value: `${sr}%`,
						target: "≥ 20%",
						ok: sr >= 20 ? "good" : sr >= 10 ? "fair" : "poor",
						ideal: "Aim to save at least 20% of monthly income. Auto-transfers help."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Debt-to-Income",
						value: `${debtRatio}%`,
						target: "≤ 36%",
						ok: debtRatio <= 36 ? "good" : debtRatio <= 43 ? "fair" : "poor",
						ideal: "Keep total debt payments below 36% of gross monthly income."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Emergency Fund",
						value: `${emergencyMonths}x`,
						target: "≥ 6 months",
						ok: emergencyMonths >= 6 ? "good" : emergencyMonths >= 3 ? "fair" : "poor",
						ideal: "Your emergency fund should cover 3–6 months of essential expenses."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Net Worth",
						value: currency(live.netWorth, { compact: true }),
						target: "Positive & growing",
						ok: live.netWorth > 0 ? "good" : "poor",
						ideal: "Track net worth monthly. Aim for 10%+ annual growth."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs uppercase tracking-widest text-primary font-semibold",
					children: "AI coaching tips"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 space-y-4",
					children: [].map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "size-6 rounded-full gradient-primary text-primary-foreground text-xs font-bold grid place-items-center shrink-0 mt-0.5",
							children: i + 1
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold",
								children: t.h
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-0.5",
								children: t.body
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-success font-semibold mt-0.5",
								children: [
									"Could save $",
									t.saved,
									"/mo"
								]
							})
						] })]
					}, i))
				})]
			})
		]
	});
}
//#endregion
export { Health as component };
