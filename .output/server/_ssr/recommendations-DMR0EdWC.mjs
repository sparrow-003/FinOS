import { c as setPref, u as usePrefs } from "./prefs-Tipdh1SP.mjs";
import { n as currency } from "./finos-data-BLqsQJS8.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { g as useLiveAnalytics, r as useAccounts } from "./data-service-DDW9E8Qu.mjs";
import { r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { B as PiggyBank, S as Sparkles, St as CreditCard, T as Shield, Tt as Clock, Wt as Award, f as TrendingUp, it as LoaderCircle, jt as Check, t as Zap } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/recommendations-DMR0EdWC.js
var import_jsx_runtime = require_jsx_runtime();
var toneMap = {
	danger: "text-destructive from-destructive/15",
	warn: "text-accent-foreground from-accent/15",
	primary: "text-primary from-primary/15",
	success: "text-success from-success/15"
};
function Recs() {
	const { data: accounts = [] } = useAccounts();
	const live = useLiveAnalytics();
	const prefs = usePrefs();
	if (accounts.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
			eyebrow: "AI Assistant · Recommendations",
			title: "Personalized recommendations",
			description: "AI-curated actions ranked by impact on your bottom line."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-12 text-center text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-6 mx-auto mb-2 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: "Loading your financial data..."
			})]
		})]
	});
	const savingsRate = live.monthlyIncome > 0 ? live.monthlySavings / live.monthlyIncome : 0;
	const lowSavings = savingsRate < .1;
	const recs = [];
	if (lowSavings && live.monthlySavings > 0) {
		const amount = Math.round(live.monthlyIncome * .05);
		recs.push({
			id: "savings-rate",
			icon: PiggyBank,
			tone: "primary",
			title: "Boost your savings rate",
			save: `${currency(amount, { compact: true })}/mo`,
			saveAmount: amount,
			body: `You're saving ${Math.round(savingsRate * 100)}% of income. Moving just 5% more adds ${currency(amount)}/mo — that's ${currency(amount * 12)}/year.`
		});
	}
	if (live.totalDebt > 0) {
		const amount = Math.round(live.totalDebt * .03);
		recs.push({
			id: "debt-paydown",
			icon: CreditCard,
			tone: "warn",
			title: "Pay down high-interest debt first",
			save: `~${currency(amount, { compact: true })}/mo`,
			saveAmount: amount,
			body: `You have ${currency(live.totalDebt)} in debt. At ~3% monthly interest, paying it down aggressively saves compounding costs.`
		});
	}
	recs.push({
		id: accounts.length > 1 ? "consolidate-cash" : "emergency-fund",
		icon: TrendingUp,
		tone: "success",
		title: accounts.length > 1 ? "Consolidate idle cash" : "Build an emergency fund",
		save: `Up to ${currency(live.monthlyExpenses * 3, { compact: true })}`,
		saveAmount: 0,
		body: accounts.length > 1 ? `Spread across ${accounts.length} accounts. Consolidating idle balances into a single high-yield account maximizes interest.` : `Aim for 3-6 months of expenses (${currency(live.monthlyExpenses * 3, { compact: true })}–${currency(live.monthlyExpenses * 6, { compact: true })}).`
	});
	recs.push({
		id: "fraud-alerts",
		icon: Shield,
		tone: "primary",
		title: "Enable fraud alerts on all accounts",
		save: "Peace of mind",
		saveAmount: 0,
		body: "Real-time alerts catch unusual spending patterns before they become problems. Enable push + email notifications."
	});
	if (live.flaggedTransactions.length > 0) recs.push({
		id: "review-flagged",
		icon: Zap,
		tone: "warn",
		title: `${live.flaggedTransactions.length} flagged transaction${live.flaggedTransactions.length > 1 ? "s" : ""} need review`,
		save: "Risk reduction",
		saveAmount: 0,
		body: `Review flagged transactions in Fraud Detection. ${live.flaggedTransactions.length} transaction${live.flaggedTransactions.length > 1 ? "s" : ""} scored with unusual patterns.`
	});
	{
		const amount = Math.round(live.monthlyExpenses * .15);
		recs.push({
			id: "cook-at-home",
			icon: Sparkles,
			tone: "primary",
			title: "Cook 2 more nights per week",
			save: `~${currency(amount, { compact: true })}/mo`,
			saveAmount: amount,
			body: `You spend ~${currency(live.monthlyExpenses)}/mo in total. Cutting 15% on dining translates to ~${currency(amount)}/mo in savings.`
		});
	}
	{
		const amount = Math.round(live.monthlyExpenses * .05);
		recs.push({
			id: "audit-subscriptions",
			icon: Award,
			tone: "success",
			title: "Track subscriptions and auto-renewals",
			save: `~${currency(amount, { compact: true })}/mo`,
			saveAmount: amount,
			body: "Audit recurring charges. Cancelling unused subscriptions saves an average of 5% on monthly expenses."
		});
	}
	const decisions = prefs.recommendations;
	const decide = (id, title, status) => {
		setPref("recommendations", {
			...decisions,
			[id]: {
				status,
				at: Date.now()
			}
		});
		toast.success(status === "applied" ? `Marked "${title}" as applied` : `"${title}" snoozed for 7 days`);
	};
	const undecide = (id) => {
		const next = { ...decisions };
		delete next[id];
		setPref("recommendations", next);
	};
	const SNOOZE_MS = 7 * 864e5;
	const statusOf = (id) => {
		const d = decisions[id];
		if (!d) return null;
		if (d.status === "snoozed" && Date.now() - d.at > SNOOZE_MS) return null;
		return d.status;
	};
	const open = recs.filter((r) => statusOf(r.id) === null);
	const applied = recs.filter((r) => statusOf(r.id) === "applied");
	const snoozed = recs.filter((r) => statusOf(r.id) === "snoozed");
	const totalSave = open.reduce((s, r) => s + r.saveAmount, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "AI Assistant · Recommendations",
				title: "Personalized recommendations",
				description: "AI-curated actions ranked by impact on your bottom line."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs uppercase tracking-widest text-primary font-semibold",
						children: "Estimated remaining savings"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-4xl font-bold font-display mt-1",
						children: [currency(totalSave), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-lg text-muted-foreground",
							children: "/month"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground mt-2",
						children: [
							"Based on your ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-bold",
								children: [
									accounts.length,
									" account",
									accounts.length > 1 ? "s" : ""
								]
							}),
							" and",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-bold",
								children: [currency(live.monthlyIncome), "/mo income"]
							}),
							applied.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" · ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-bold text-success",
								children: [applied.length, " applied"]
							})] })
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid md:grid-cols-2 gap-4",
				children: open.map((r) => {
					const Icon = r.icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-5 bg-card border border-border rounded-xl shadow-card hover-lift",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-3 mb-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "size-10 rounded-xl bg-gradient-to-br to-transparent grid place-items-center " + toneMap[r.tone],
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] uppercase text-muted-foreground",
										children: "Impact"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold text-primary",
										children: r.save
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: r.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground mt-1",
								children: r.body
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => decide(r.id, r.title, "applied"),
									className: "flex-1 h-9 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90",
									children: "Apply"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => decide(r.id, r.title, "snoozed"),
									className: "h-9 px-4 rounded-lg border border-border text-xs font-semibold hover:bg-muted",
									children: "Later"
								})]
							})
						]
					}, r.id);
				})
			}),
			open.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-12 text-center border border-dashed border-border rounded-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: "size-8 mx-auto mb-2 text-success" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: "Nothing outstanding"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "You've actioned every recommendation. New ones appear as your spending changes."
					})
				]
			}),
			(applied.length > 0 || snoozed.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs uppercase tracking-widest text-muted-foreground font-semibold",
					children: [
						applied.length,
						" applied · ",
						snoozed.length,
						" snoozed"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y divide-border border border-border rounded-xl overflow-hidden",
					children: [...applied, ...snoozed].map((r) => {
						const status = statusOf(r.id);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 flex items-center justify-between gap-3 bg-card",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 min-w-0",
								children: [status === "applied" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5 text-success shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "size-3.5 text-muted-foreground shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm truncate",
									children: r.title
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => undecide(r.id),
								className: "text-xs text-primary hover:underline shrink-0",
								children: status === "applied" ? "Undo" : "Restore"
							})]
						}, r.id);
					})
				})]
			})
		]
	});
}
//#endregion
export { Recs as component };
