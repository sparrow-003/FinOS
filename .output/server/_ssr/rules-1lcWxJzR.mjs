import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { D as useToggleRule, f as useDeleteRule, k as useTransactions, m as useGoals, s as useCreateRule, w as useRemoteRules, x as usePreviewRule } from "./data-service-DDW9E8Qu.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as StatCard, r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { A as Search, Dt as CircleCheck, Ht as Beaker, L as Plus, O as Settings2, R as Play, T as Shield, at as Lightbulb, d as TriangleAlert, it as LoaderCircle, m as Trash2, mt as GitBranch, n as X, st as Layers, y as Tag } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { c as useConfirm } from "./use-confirm-CC_7hGHf.mjs";
import { t as FilterBar } from "./filter-bar-PWa3kiUI.mjs";
import { actionSpec, describeRule, validateConfig } from "./schema-cxp4VYf3.mjs";
import { n as planRule } from "./engine-DHHg31ys.mjs";
import { n as BuilderPreview, r as ConditionRows, t as ActionRows } from "./automation-builder-qQpraBIW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rules-1lcWxJzR.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CATEGORIES = [
	{
		key: "all",
		label: "All Rules",
		icon: Layers
	},
	{
		key: "categorization",
		label: "Categorization",
		icon: Tag
	},
	{
		key: "alerts",
		label: "Alerts",
		icon: TriangleAlert
	},
	{
		key: "automation",
		label: "Automation",
		icon: Settings2
	},
	{
		key: "controls",
		label: "Controls",
		icon: Shield
	}
];
var SUGGESTIONS = [
	{
		label: "Large grocery spend",
		description: "Flag grocery trips over $200",
		category: "alerts",
		config: {
			conditions: [{
				field: "amount",
				op: "gt",
				value: 200
			}, {
				field: "category",
				op: "eq",
				value: "groceries"
			}],
			logic: "and",
			actions: [{
				type: "alert",
				params: {
					message: "Big grocery run at {merchant}: ${amount}",
					severity: "warning"
				}
			}]
		}
	},
	{
		label: "Subscription catcher",
		description: "Tag every recurring charge so none go unnoticed",
		category: "categorization",
		config: {
			conditions: [{
				field: "isSubscription",
				op: "isTrue"
			}],
			logic: "and",
			actions: [{
				type: "tag",
				params: { tag: "recurring" }
			}]
		}
	},
	{
		label: "High-risk blocker",
		description: "Block anything the fraud engine scores above 80",
		category: "controls",
		config: {
			conditions: [{
				field: "risk",
				op: "gt",
				value: 80
			}],
			logic: "and",
			actions: [{
				type: "block",
				params: {}
			}, {
				type: "alert",
				params: {
					message: "Blocked {merchant} — risk too high",
					severity: "critical"
				}
			}]
		}
	},
	{
		label: "Payday saver",
		description: "Move 10% of every incoming payment into savings",
		category: "automation",
		config: {
			conditions: [{
				field: "isIncome",
				op: "isTrue"
			}, {
				field: "amount",
				op: "gt",
				value: 500
			}],
			logic: "and",
			actions: [{
				type: "transferPercentToGoal",
				params: {
					goal: "Emergency Fund",
					percent: 10
				}
			}]
		}
	},
	{
		label: "Weekend spending watch",
		description: "Alert on large Saturday purchases",
		category: "alerts",
		config: {
			conditions: [{
				field: "dayOfWeek",
				op: "eq",
				value: "Saturday"
			}, {
				field: "amount",
				op: "gt",
				value: 300
			}],
			logic: "and",
			actions: [{
				type: "alert",
				params: {
					message: "Weekend spend: {merchant} ${amount}",
					severity: "info"
				}
			}]
		}
	},
	{
		label: "Rent guard",
		description: "Hold anything that looks like rent until you approve it",
		category: "controls",
		config: {
			conditions: [{
				field: "merchant",
				op: "contains",
				value: "rent"
			}],
			logic: "or",
			actions: [{
				type: "requireApproval",
				params: {}
			}]
		}
	},
	{
		label: "Coffee tracker",
		description: "File every coffee shop run under dining",
		category: "categorization",
		config: {
			conditions: [{
				field: "merchant",
				op: "contains",
				value: "starbucks"
			}],
			logic: "or",
			actions: [{
				type: "categorize",
				params: { category: "dining" }
			}]
		}
	},
	{
		label: "Round-up savings",
		description: "Round every purchase up and bank the difference",
		category: "automation",
		config: {
			conditions: [{
				field: "isIncome",
				op: "isFalse"
			}],
			logic: "and",
			actions: [{
				type: "roundUpToGoal",
				params: {
					goal: "Emergency Fund",
					multiplier: 1
				}
			}]
		}
	},
	{
		label: "Late-night purchases",
		description: "Flag anything bought after midnight",
		category: "alerts",
		config: {
			conditions: [{
				field: "hour",
				op: "between",
				value: 0,
				value2: 5
			}, {
				field: "amount",
				op: "gt",
				value: 100
			}],
			logic: "and",
			actions: [{
				type: "flagForReview",
				params: {}
			}]
		}
	}
];
var EMPTY_CONFIG = {
	conditions: [{
		field: "amount",
		op: "gt",
		value: ""
	}],
	logic: "and",
	actions: [{
		type: "alert",
		params: {
			message: "{merchant} charged ${amount}",
			severity: "warning"
		}
	}]
};
function RulesPage() {
	const { data: rules = [] } = useRemoteRules();
	const toggleRule = useToggleRule();
	const createRule = useCreateRule();
	const deleteRule = useDeleteRule();
	const { data: transactions = [] } = useTransactions();
	const { confirm, ConfirmDialog } = useConfirm();
	const [search, setSearch] = (0, import_react.useState)("");
	const [activeCategory, setActiveCategory] = (0, import_react.useState)("all");
	const [showForm, setShowForm] = (0, import_react.useState)(false);
	const [showSuggestions, setShowSuggestions] = (0, import_react.useState)(false);
	const [showTest, setShowTest] = (0, import_react.useState)(null);
	const [testAmount, setTestAmount] = (0, import_react.useState)("150");
	const [testMerchant, setTestMerchant] = (0, import_react.useState)("Amazon");
	const [testResult, setTestResult] = (0, import_react.useState)(null);
	const [config, setConfig] = (0, import_react.useState)(EMPTY_CONFIG);
	const [formCategory, setFormCategory] = (0, import_react.useState)("categorization");
	const [preview, setPreview] = (0, import_react.useState)(null);
	const previewRule = usePreviewRule();
	const { data: goals = [] } = useGoals();
	const builderOptions = (0, import_react.useMemo)(() => ({
		categories: [...new Set(transactions.map((t) => t.category).filter(Boolean))].sort(),
		merchants: [...new Set(transactions.map((t) => t.merchant).filter(Boolean))].sort().slice(0, 200),
		accounts: [...new Set(transactions.map((t) => t.accountName ?? t.accountId).filter(Boolean))],
		goals: goals.map((g) => g.name).filter(Boolean)
	}), [transactions, goals]);
	const configErrors = (0, import_react.useMemo)(() => validateConfig(config), [config]);
	const valid = configErrors.length === 0;
	const described = (0, import_react.useMemo)(() => describeRule(config), [config]);
	const runPreview = (0, import_react.useCallback)(() => {
		if (configErrors.length) {
			setPreview({ errors: configErrors });
			return;
		}
		setPreview({ loading: true });
		previewRule.mutate(config, {
			onSuccess: (r) => setPreview(r),
			onError: (e) => setPreview({ errors: [e.message] })
		});
	}, [
		config,
		configErrors,
		previewRule
	]);
	const enhanced = (0, import_react.useMemo)(() => {
		return rules.map((r, i) => {
			let category = "categorization";
			const group = r.config?.actions?.[0] ? actionSpec(r.config.actions[0].type)?.group : void 0;
			if (group) category = group;
			else {
				const th = r.then.toLowerCase();
				if (th.includes("alert") || th.includes("notify") || th.includes("flag")) category = "alerts";
				else if (th.includes("transfer") || th.includes("move") || th.includes("save") || th.includes("invest") || th.includes("schedule")) category = "automation";
				else if (th.includes("block") || th.includes("2fa") || th.includes("confirm") || th.includes("require")) category = "controls";
			}
			return {
				...r,
				category,
				priority: i
			};
		});
	}, [rules]);
	const filtered = (0, import_react.useMemo)(() => {
		let list = enhanced;
		if (activeCategory !== "all") list = list.filter((r) => r.category === activeCategory);
		if (search) {
			const q = search.toLowerCase();
			list = list.filter((r) => r.when.toLowerCase().includes(q) || r.then.toLowerCase().includes(q));
		}
		return list;
	}, [
		enhanced,
		activeCategory,
		search
	]);
	const stats = (0, import_react.useMemo)(() => {
		const active = rules.filter((r) => r.enabled).length;
		const byCat = rules.reduce((acc, r) => {
			const c = enhanced.find((e) => e.id === r.id)?.category ?? "categorization";
			acc[c] = (acc[c] ?? 0) + 1;
			return acc;
		}, {});
		return {
			total: rules.length,
			active,
			...byCat
		};
	}, [rules, enhanced]);
	const submit = () => {
		if (!valid) return;
		const { when, then } = described;
		createRule.mutate({
			when,
			then,
			config
		}, {
			onSuccess: () => {
				toast.success("Rule created and live");
				setConfig(EMPTY_CONFIG);
				setPreview(null);
				setShowForm(false);
			},
			onError: (e) => toast.error(`Could not create rule: ${e.message}`)
		});
	};
	const applySuggestion = (0, import_react.useCallback)((s) => {
		const { when, then } = describeRule(s.config);
		createRule.mutate({
			when,
			then,
			config: s.config
		}, {
			onSuccess: () => {
				toast.success(`"${s.label}" rule created`);
				setShowSuggestions(false);
			},
			onError: (e) => toast.error(e.message)
		});
	}, [createRule]);
	/**
	* Runs the rule's real config against a made-up transaction through the same
	* engine that evaluates it in production — so the answer here is the answer
	* you get later, not a guess from reading the summary text.
	*/
	const runTest = (r) => {
		const amt = parseFloat(testAmount);
		if (isNaN(amt)) {
			toast.error("Enter a valid test amount");
			return;
		}
		if (!r.config) {
			setTestResult({
				matches: false,
				rule: r,
				detail: "This rule predates the engine and has no conditions to evaluate. Re-create it to make it testable."
			});
			return;
		}
		const sample = {
			date: (/* @__PURE__ */ new Date()).toISOString(),
			merchant: testMerchant,
			amount: -Math.abs(amt),
			category: builderOptions.categories?.[0] ?? "shopping",
			risk: 0
		};
		const plan = planRule(r.config, [sample]);
		const matches = plan.matchCount > 0;
		setTestResult({
			matches,
			rule: r,
			detail: matches ? plan.effects.map((e) => e.summary).join("; ") || "matches, no action configured" : `does not satisfy: ${r.when}`
		});
		toast.success(matches ? "Rule matches the test transaction" : "Rule does not match");
	};
	const categoryIcon = (cat) => {
		const found = CATEGORIES.find((c) => c.key === cat);
		return found ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(found.icon, { className: "size-3.5" }) : null;
	};
	const categoryColors = {
		categorization: "bg-blue-500/10 text-blue-500 ring-blue-500/20",
		alerts: "bg-amber-500/10 text-amber-500 ring-amber-500/20",
		automation: "bg-violet-500/10 text-violet-500 ring-violet-500/20",
		controls: "bg-rose-500/10 text-rose-500 ring-rose-500/20"
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Rule Engine",
				title: "Rules",
				description: `${stats.active} of ${stats.total} active · evaluated on every transaction`,
				right: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hidden sm:flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setShowSuggestions(true),
						className: "inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { className: "size-4" }), " Suggestions"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setShowForm(true),
						className: "inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), " New rule"]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sm:hidden flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setShowSuggestions(true),
					className: "flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { className: "size-4" }), " Suggestions"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setShowForm(true),
					className: "flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), " New"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 sm:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Total Rules",
						value: stats.total,
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitBranch, { className: "size-4" }),
						tone: "primary"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Active",
						value: stats.active,
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4" }),
						tone: "success",
						bar: stats.total > 0 ? stats.active / stats.total : 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Categorization",
						value: stats.categorization ?? 0,
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, { className: "size-4" }),
						tone: "accent"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Alerts",
						value: stats.alerts ?? 0,
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-4" }),
						tone: "muted"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-1.5 border-b border-border pb-4 overflow-x-auto",
				children: CATEGORIES.map((cat) => {
					const Icon = cat.icon;
					const count = cat.key === "all" ? rules.length : stats[cat.key] ?? 0;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setActiveCategory(cat.key),
						className: cn("flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all shrink-0 border", activeCategory === cat.key ? "bg-primary text-primary-foreground border-primary" : "bg-muted border-border text-muted-foreground hover:text-foreground hover:border-primary/40"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-3.5" }),
							cat.label,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: cn("size-5 rounded-full grid place-items-center text-[10px]", activeCategory === cat.key ? "bg-primary-foreground/20" : "bg-muted-foreground/10"),
								children: count
							})
						]
					}, cat.key);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterBar, {
				dateRange: "all",
				onDateRangeChange: () => {},
				search,
				onSearchChange: setSearch,
				placeholder: "Search rules..."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					filtered.length === 0 && rules.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-8 text-center border border-dashed border-border rounded-xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-8 mx-auto mb-2 text-muted-foreground" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: "No rules match your search"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Try a different filter or search term."
							})
						]
					}),
					rules.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-12 text-center border border-dashed border-border rounded-xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitBranch, { className: "size-8 mx-auto mb-2 text-muted-foreground" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: "No rules yet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground mb-4",
								children: "Add IF/THEN rules to control how transactions are handled. Try our smart suggestions!"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setShowSuggestions(true),
									className: "inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { className: "size-4" }), " Browse suggestions"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setShowForm(true),
									className: "inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), " Custom rule"]
								})]
							})
						]
					}),
					filtered.map((r) => {
						const catColor = categoryColors[r.category] ?? categoryColors.categorization;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: cn("p-5 bg-card border border-border rounded-xl transition-all", r.enabled ? "" : "opacity-55"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start gap-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: cn("size-10 rounded-xl grid place-items-center shrink-0", r.enabled ? "gradient-primary" : "bg-muted"),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitBranch, { className: cn("size-4", r.enabled ? "text-primary-foreground" : "text-muted-foreground") })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 flex-wrap mb-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ring-1", catColor),
													children: [
														categoryIcon(r.category),
														" ",
														r.category
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[11px] text-muted-foreground",
													children: ["Priority #", r.priority + 1]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 flex-wrap",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] uppercase tracking-widest text-primary font-bold",
													children: "IF"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-sm",
													children: r.when
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 flex-wrap mt-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] uppercase tracking-widest text-accent-foreground font-bold",
													children: "THEN"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-sm",
													children: r.then
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex items-center gap-3 mt-2",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => setShowTest(showTest === r.id ? null : r.id),
													className: "inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Beaker, { className: "size-3" }), " Test rule"]
												})
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: async () => {
												if (!await confirm("Delete rule?", `IF ${r.when} → THEN ${r.then}`)) return;
												deleteRule.mutate(r.id, {
													onSuccess: () => toast.success("Rule deleted"),
													onError: (e) => toast.error(e.message)
												});
											},
											className: "size-9 rounded-lg hover:bg-destructive/10 hover:text-destructive grid place-items-center text-muted-foreground",
											"aria-label": "Delete rule",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => toggleRule.mutate({
												id: r.id,
												enabled: !r.enabled
											}),
											"aria-label": r.enabled ? "Disable rule" : "Enable rule",
											className: cn("relative w-11 h-6 rounded-full transition-colors shrink-0", r.enabled ? "bg-primary" : "bg-muted"),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("absolute top-0.5 size-5 rounded-full bg-white transition-transform", r.enabled ? "translate-x-5" : "translate-x-0.5") })
										})]
									})
								]
							}), showTest === r.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 pt-4 border-t border-border",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-semibold mb-3 inline-flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Beaker, { className: "size-3.5" }), " Test this rule"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid sm:grid-cols-3 gap-2 mb-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[10px] text-muted-foreground font-semibold",
												children: "Amount"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: testAmount,
												onChange: (e) => {
													setTestAmount(e.target.value);
													setTestResult(null);
												},
												placeholder: "150",
												className: "mt-0.5 w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs outline-none focus:border-primary"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[10px] text-muted-foreground font-semibold",
												children: "Merchant"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: testMerchant,
												onChange: (e) => {
													setTestMerchant(e.target.value);
													setTestResult(null);
												},
												placeholder: "Amazon",
												className: "mt-0.5 w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs outline-none focus:border-primary"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex items-end",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => runTest(r),
													className: "w-full h-9 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 inline-flex items-center justify-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-3.5" }), " Run test"]
												})
											})
										]
									}),
									testResult && testResult.rule?.id === r.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: cn("flex items-center gap-2 px-3 py-2 rounded-lg text-xs", testResult.matches ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"),
										children: [testResult.matches ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" }), testResult.matches ? `Matches — would ${testResult.detail ?? r.then}` : testResult.detail ?? "Transaction does NOT match this rule"]
									})
								]
							})]
						}, r.id);
					})
				]
			}),
			showForm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4",
				onClick: () => setShowForm(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-2xl bg-card border border-border rounded-2xl p-6 shadow-xl max-h-[90vh] overflow-y-auto",
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold font-display",
							children: "Create a rule"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setShowForm(false),
							className: "size-8 rounded-lg hover:bg-muted grid place-items-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold text-foreground",
									children: "Category"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-1.5 mt-1.5",
									children: [
										"categorization",
										"alerts",
										"automation",
										"controls"
									].map((c) => {
										const Icon = CATEGORIES.find((cat) => cat.key === c).icon;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setFormCategory(c),
											className: cn("flex-1 flex flex-col items-center gap-1 py-2.5 rounded-lg border text-[11px] font-semibold transition-all", formCategory === c ? "bg-primary/5 border-primary text-primary" : "bg-muted border-border text-muted-foreground hover:border-primary/40"),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" }), c]
										}, c);
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-semibold text-foreground mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-primary",
									children: "IF"
								}), " these conditions match"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConditionRows, {
								conditions: config.conditions,
								logic: config.logic,
								onChange: (conditions) => {
									setConfig((c) => ({
										...c,
										conditions
									}));
									setPreview(null);
								},
								onLogicChange: (logic) => {
									setConfig((c) => ({
										...c,
										logic
									}));
									setPreview(null);
								},
								options: builderOptions
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-semibold text-foreground mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-accent-foreground",
									children: "THEN"
								}), " do this"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionRows, {
								actions: config.actions,
								onChange: (actions) => {
									setConfig((c) => ({
										...c,
										actions
									}));
									setPreview(null);
								},
								options: builderOptions
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BuilderPreview, {
								preview,
								onRun: runPreview
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "px-3 py-2.5 rounded-xl bg-muted/50 border border-border",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] leading-relaxed text-muted-foreground",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-primary font-bold",
											children: "IF"
										}),
										" ",
										described.when,
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-accent-foreground font-bold",
											children: "THEN"
										}),
										" ",
										described.then
									]
								})
							}),
							configErrors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-1",
								children: configErrors.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-destructive",
									children: e
								}, i))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: submit,
								disabled: !valid || createRule.isPending,
								className: "w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2",
								children: [createRule.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }), " Create rule"]
							})
						]
					})]
				})
			}),
			showSuggestions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4",
				onClick: () => setShowSuggestions(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-2xl bg-card border border-border rounded-2xl p-6 shadow-xl max-h-[85vh] overflow-y-auto",
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold font-display",
							children: "Rule suggestions"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Smart rules based on common patterns — one click to add"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setShowSuggestions(false),
							className: "size-8 rounded-lg hover:bg-muted grid place-items-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid sm:grid-cols-2 gap-3",
						children: SUGGESTIONS.map((s) => {
							const summary = describeRule(s.config);
							const used = rules.some((r) => r.when === summary.when);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => !used && applySuggestion(s),
								disabled: used,
								className: cn("p-4 rounded-xl border text-left transition-all hover:border-primary/50", used ? "border-border opacity-40 cursor-not-allowed" : "border-border bg-muted/30 hover:bg-muted/50"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "size-9 rounded-lg bg-primary/10 text-primary grid place-items-center shrink-0",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { className: "size-4" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "font-semibold text-sm",
												children: [s.label, used && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "ml-2 text-[10px] text-muted-foreground",
													children: "(exists)"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground mt-0.5",
												children: s.description
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex items-center gap-2 mt-2",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: cn("inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ring-1", categoryColors[s.category]),
													children: [
														categoryIcon(s.category),
														" ",
														s.category
													]
												})
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3 px-3 py-2 rounded-lg bg-muted border border-border",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[10px] leading-relaxed text-muted-foreground",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-primary font-bold",
												children: "IF"
											}),
											" ",
											summary.when,
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-accent-foreground font-bold",
												children: "THEN"
											}),
											" ",
											summary.then
										]
									})
								})]
							}, s.label);
						})
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {})
		]
	});
}
//#endregion
export { RulesPage as component };
