import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { E as useRunWorkflow, O as useToggleWorkflow, T as useRemoteWorkflows, c as useCreateWorkflow, k as useTransactions, m as useGoals, p as useDeleteWorkflow } from "./data-service-DDW9E8Qu.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as StatCard, r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { A as Search, Ft as Calendar, I as Puzzle, Kt as ArrowRight, L as Plus, Pt as ChartColumn, R as Play, S as Sparkles, _ as Terminal, f as TrendingUp, ft as History, it as LoaderCircle, m as Trash2, mt as GitBranch, n as X, r as Workflow, t as Zap } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { c as useConfirm } from "./use-confirm-CC_7hGHf.mjs";
import { t as FilterBar } from "./filter-bar-PWa3kiUI.mjs";
import { describeConditions, describeWorkflow, triggerSpec, validateConfig } from "./schema-cxp4VYf3.mjs";
import { i as TriggerRow, r as ConditionRows, t as ActionRows } from "./automation-builder-qQpraBIW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/smart-workflows-01y_Km3A.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TEMPLATES = [
	{
		name: "Payday sweep",
		description: "Move a fifth of every paycheck into savings the moment it lands",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-5" }),
		category: "savings",
		config: {
			trigger: {
				type: "incomeReceived",
				params: {}
			},
			conditions: [],
			logic: "and",
			actions: [{
				type: "transferPercentToGoal",
				params: {
					goal: "Emergency Fund",
					percent: 20
				}
			}]
		}
	},
	{
		name: "Low balance guard",
		description: "Warn you before an overdraft, not after",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "size-5" }),
		category: "protection",
		config: {
			trigger: {
				type: "lowBalance",
				params: { amount: 200 }
			},
			conditions: [],
			logic: "and",
			actions: [{
				type: "notify",
				params: { message: "Balance is running low — pause non-essential spending" }
			}]
		}
	},
	{
		name: "Round-up savings",
		description: "Bank the spare change from every purchase",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-5" }),
		category: "savings",
		config: {
			trigger: {
				type: "everyTransaction",
				params: {}
			},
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
		name: "Overspend alert",
		description: "Tell you the moment a budget is blown",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Terminal, { className: "size-5" }),
		category: "alerts",
		config: {
			trigger: {
				type: "budgetExceeded",
				params: {}
			},
			conditions: [],
			logic: "and",
			actions: [{
				type: "notify",
				params: { message: "A budget has been exceeded this month" }
			}]
		}
	},
	{
		name: "Weekly digest",
		description: "A Sunday summary of the week's spending",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "size-5" }),
		category: "monitoring",
		config: {
			trigger: {
				type: "weeklyOn",
				params: { day: "Sunday" }
			},
			conditions: [{
				field: "isIncome",
				op: "isFalse"
			}],
			logic: "and",
			actions: [{
				type: "notify",
				params: { message: "This week: {count} transactions" }
			}]
		}
	},
	{
		name: "Large transaction review",
		description: "Hold anything over $5,000 until you confirm",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Puzzle, { className: "size-5" }),
		category: "security",
		config: {
			trigger: {
				type: "transactionOver",
				params: { amount: 5e3 }
			},
			conditions: [{
				field: "isIncome",
				op: "isFalse"
			}],
			logic: "and",
			actions: [{
				type: "requireApproval",
				params: {}
			}, {
				type: "alert",
				params: {
					message: "Large payment to {merchant}: ${amount}",
					severity: "critical"
				}
			}]
		}
	},
	{
		name: "Fraud response",
		description: "Alert immediately on anything the risk engine distrusts",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-5" }),
		category: "security",
		config: {
			trigger: {
				type: "riskOver",
				params: { score: 70 }
			},
			conditions: [],
			logic: "and",
			actions: [{
				type: "flagForReview",
				params: {}
			}, {
				type: "alert",
				params: {
					message: "High-risk: {merchant} ${amount}",
					severity: "critical"
				}
			}]
		}
	},
	{
		name: "Monthly budget trim",
		description: "Tighten the dining budget by 10% on the 1st",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "size-5" }),
		category: "monitoring",
		config: {
			trigger: {
				type: "monthlyOn",
				params: { day: 1 }
			},
			conditions: [],
			logic: "and",
			actions: [{
				type: "adjustBudget",
				params: {
					category: "dining",
					percent: -10
				}
			}]
		}
	}
];
var EMPTY_WORKFLOW = {
	trigger: {
		type: "everyTransaction",
		params: {}
	},
	conditions: [],
	logic: "and",
	actions: [{
		type: "notify",
		params: { message: "Automation fired" }
	}]
};
function SmartWorkflowsPage() {
	const { data: workflows = [] } = useRemoteWorkflows();
	const createWorkflow = useCreateWorkflow();
	const toggleWorkflow = useToggleWorkflow();
	const runWorkflow = useRunWorkflow();
	const deleteWorkflow = useDeleteWorkflow();
	const { confirm, ConfirmDialog } = useConfirm();
	const [search, setSearch] = (0, import_react.useState)("");
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
	const [showForm, setShowForm] = (0, import_react.useState)(false);
	const [showTemplates, setShowTemplates] = (0, import_react.useState)(false);
	const [showLogs, setShowLogs] = (0, import_react.useState)(false);
	const [showFlowView, setShowFlowView] = (0, import_react.useState)(null);
	const [name, setName] = (0, import_react.useState)("");
	const [config, setConfig] = (0, import_react.useState)(EMPTY_WORKFLOW);
	const [executionLogs, setExecutionLogs] = (0, import_react.useState)([]);
	const { data: transactions = [] } = useTransactions();
	const { data: goals = [] } = useGoals();
	const builderOptions = (0, import_react.useMemo)(() => ({
		categories: [...new Set(transactions.map((t) => t.category).filter(Boolean))].sort(),
		merchants: [...new Set(transactions.map((t) => t.merchant).filter(Boolean))].sort().slice(0, 200),
		accounts: [...new Set(transactions.map((t) => t.accountName ?? t.accountId).filter(Boolean))],
		goals: goals.map((g) => g.name).filter(Boolean)
	}), [transactions, goals]);
	const configErrors = (0, import_react.useMemo)(() => validateConfig(config), [config]);
	const described = (0, import_react.useMemo)(() => describeWorkflow(config), [config]);
	const valid = !!name.trim() && configErrors.length === 0;
	const filtered = (0, import_react.useMemo)(() => {
		let list = workflows;
		if (search) {
			const q = search.toLowerCase();
			list = list.filter((w) => w.name.toLowerCase().includes(q) || w.trigger.toLowerCase().includes(q) || w.action.toLowerCase().includes(q));
		}
		if (statusFilter === "active") list = list.filter((w) => w.enabled);
		else if (statusFilter === "paused") list = list.filter((w) => !w.enabled);
		return list;
	}, [
		workflows,
		search,
		statusFilter
	]);
	const stats = (0, import_react.useMemo)(() => {
		const active = workflows.filter((w) => w.enabled).length;
		const totalRuns = workflows.reduce((s, w) => s + (w.runs ?? 0), 0);
		const recentSuccess = executionLogs.filter((l) => l.status === "success").length;
		const totalLogs = executionLogs.length;
		return {
			total: workflows.length,
			active,
			totalRuns,
			successRate: totalLogs > 0 ? Math.round(recentSuccess / totalLogs * 100) : 100
		};
	}, [workflows, executionLogs]);
	const submit = () => {
		if (!valid) return;
		createWorkflow.mutate({
			name: name.trim(),
			trigger: described.trigger,
			action: described.action,
			config
		}, {
			onSuccess: () => {
				toast.success("Workflow created and armed");
				setExecutionLogs((prev) => [{
					id: crypto.randomUUID(),
					workflowId: crypto.randomUUID(),
					workflowName: name.trim(),
					status: "success",
					timestamp: (/* @__PURE__ */ new Date()).toLocaleString(),
					duration: "—",
					result: `Created — fires when ${described.trigger}`
				}, ...prev]);
				setName("");
				setConfig(EMPTY_WORKFLOW);
				setShowForm(false);
			},
			onError: (e) => toast.error(`Could not create workflow: ${e.message}`)
		});
	};
	/**
	* Runs the workflow through the engine and reports what actually happened.
	* `dryRun` evaluates everything but writes nothing, so you can see the
	* outcome before committing to it.
	*/
	const handleRun = (w, dryRun = false) => {
		const started = Date.now();
		runWorkflow.mutate({
			id: w.id,
			dryRun
		}, {
			onSuccess: (r) => {
				const effects = (r.effects ?? []).map((e) => e.summary).join("; ");
				const result = r.fired ? `${dryRun ? "Dry run — " : ""}${r.reason}. Matched ${r.matched}.${effects ? ` ${effects}` : ""}` : `Did not fire — ${r.reason}`;
				setExecutionLogs((prev) => [{
					id: crypto.randomUUID(),
					workflowId: w.id,
					workflowName: w.name,
					status: r.fired ? "success" : "error",
					timestamp: (/* @__PURE__ */ new Date()).toLocaleString(),
					duration: `${((Date.now() - started) / 1e3).toFixed(1)}s`,
					result
				}, ...prev]);
				if (r.fired) toast.success(dryRun ? `"${w.name}" would run — ${r.matched} matched` : `"${w.name}" ran — ${r.matched} matched`);
				else toast.info(`"${w.name}" did not fire — ${r.reason}`);
			},
			onError: (e) => toast.error(e.message)
		});
	};
	const applyTemplate = (0, import_react.useCallback)((t) => {
		const summary = describeWorkflow(t.config);
		createWorkflow.mutate({
			name: t.name,
			trigger: summary.trigger,
			action: summary.action,
			config: t.config
		}, {
			onSuccess: () => {
				toast.success(`"${t.name}" workflow created from template`);
				setShowTemplates(false);
			},
			onError: (e) => toast.error(e.message)
		});
	}, [createWorkflow]);
	const badge = (w) => {
		const kind = w.config?.trigger ? triggerSpec(w.config.trigger.type)?.kind : void 0;
		if (kind === "schedule") return {
			label: "Scheduled",
			color: "bg-blue-500/10 text-blue-500 ring-blue-500/20"
		};
		if (kind === "manual") return {
			label: "Manual",
			color: "bg-muted text-muted-foreground ring-border"
		};
		if (kind === "event") return {
			label: "Event",
			color: "bg-violet-500/10 text-violet-500 ring-violet-500/20"
		};
		const triggerLower = w.trigger.toLowerCase();
		if (triggerLower.includes("every") || triggerLower.includes("sunday") || triggerLower.includes("monthly")) return {
			label: "Scheduled",
			color: "bg-blue-500/10 text-blue-500 ring-blue-500/20"
		};
		if (triggerLower.includes("when") || triggerLower.includes(">") || triggerLower.includes("<") || triggerLower.includes("exceeds") || triggerLower.includes("drops")) return {
			label: "Condition",
			color: "bg-amber-500/10 text-amber-500 ring-amber-500/20"
		};
		return {
			label: "Event",
			color: "bg-violet-500/10 text-violet-500 ring-violet-500/20"
		};
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Automation Engine",
				title: "Smart Workflows",
				description: `${stats.active} of ${stats.total} workflows active · ${stats.totalRuns} total runs · ${stats.successRate}% success rate`,
				right: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hidden sm:flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setShowLogs(true),
							className: "inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "size-4" }), " History"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setShowTemplates(true),
							className: "inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), " Templates"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setShowForm(true),
							className: "inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), " New workflow"]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sm:hidden flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setShowTemplates(true),
					className: "flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), " Templates"]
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
						label: "Total Workflows",
						value: stats.total,
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Workflow, { className: "size-4" }),
						tone: "primary"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Active",
						value: stats.active,
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "size-4" }),
						tone: "success",
						bar: stats.total > 0 ? stats.active / stats.total : 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Total Runs",
						value: stats.totalRuns.toLocaleString(),
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-4" }),
						tone: "accent"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Success Rate",
						value: `${stats.successRate}%`,
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-4" }),
						tone: "muted"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterBar, {
				dateRange: "all",
				onDateRangeChange: () => {},
				search,
				onSearchChange: setSearch,
				placeholder: "Search workflows..."
			}),
			workflows.length === 0 && !showForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-12 text-center border border-dashed border-border rounded-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Workflow, { className: "size-8 mx-auto mb-2 text-muted-foreground" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: "No workflows yet"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground mb-4",
						children: "Start from a template or build your own."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setShowTemplates(true),
							className: "inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), " Browse templates"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setShowForm(true),
							className: "inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), " Custom"]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: filtered.map((w) => {
					const type = badge(w);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: cn("p-5 bg-card border border-border rounded-xl transition-all", w.enabled ? "" : "opacity-55"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: cn("size-10 rounded-xl grid place-items-center shrink-0", w.enabled ? "gradient-primary" : "bg-muted"),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitBranch, { className: cn("size-4", w.enabled ? "text-primary-foreground" : "text-muted-foreground") })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 flex-wrap mb-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-sm font-bold",
													children: w.name
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: cn("inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold ring-1", type.color),
													children: type.label
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: cn("inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-semibold ring-1", w.enabled ? "bg-success/10 text-success ring-success/20" : "bg-muted text-muted-foreground ring-border"),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("size-1.5 rounded-full", w.enabled ? "bg-success" : "bg-muted-foreground") }), w.enabled ? "Active" : "Paused"]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 flex-wrap text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] uppercase tracking-widest text-primary font-bold",
												children: "TRIGGER"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-muted-foreground",
												children: w.trigger
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 flex-wrap mt-1 text-xs",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3 text-muted-foreground" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] uppercase tracking-widest text-accent-foreground font-bold",
													children: "ACTION"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-muted-foreground",
													children: w.action
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 mt-2 text-[11px] text-muted-foreground",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-3" }),
													" ",
													w.runs ?? 0,
													" runs"
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setShowFlowView(showFlowView === w.id ? null : w.id),
												className: "inline-flex items-center gap-1 hover:text-foreground transition-colors",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "size-3" }), " Flow view"]
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 shrink-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => handleRun(w, true),
											title: "Dry run — evaluate against live data, change nothing",
											className: "h-9 px-2.5 rounded-lg text-[11px] font-semibold text-muted-foreground hover:bg-muted hover:text-foreground",
											children: "Dry run"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: async () => {
												if ((w.config?.actions ?? []).some((a) => [
													"transferToGoal",
													"transferPercentToGoal",
													"roundUpToGoal",
													"setBudget",
													"adjustBudget"
												].includes(a.type)) && !await confirm("Run this workflow?", `"${w.name}" will ${w.action}. This changes your data.`)) return;
												handleRun(w);
											},
											disabled: !w.enabled,
											title: "Run now",
											className: cn("size-9 rounded-lg grid place-items-center", w.enabled ? "hover:bg-primary/10 hover:text-primary text-muted-foreground" : "text-muted-foreground/30 cursor-not-allowed"),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-4" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: async () => {
												if (!await confirm("Delete workflow?", `"${w.name}" will be permanently removed.`)) return;
												deleteWorkflow.mutate(w.id, {
													onSuccess: () => toast.success("Workflow deleted"),
													onError: (e) => toast.error(e.message)
												});
											},
											className: "size-9 rounded-lg hover:bg-destructive/10 hover:text-destructive grid place-items-center text-muted-foreground",
											"aria-label": "Delete workflow",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => toggleWorkflow.mutate({
												id: w.id,
												enabled: !w.enabled
											}),
											"aria-label": w.enabled ? "Disable" : "Enable",
											className: cn("relative w-11 h-6 rounded-full transition-colors shrink-0", w.enabled ? "bg-primary" : "bg-muted"),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("absolute top-0.5 size-5 rounded-full bg-white transition-transform", w.enabled ? "translate-x-5" : "translate-x-0.5") })
										})
									]
								})
							]
						}), showFlowView === w.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-5 pt-5 border-t border-border",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 justify-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "px-4 py-3 rounded-xl bg-primary/5 border border-primary/20 text-center min-w-[140px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] uppercase tracking-widest text-primary font-bold mb-1",
											children: "TRIGGER"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-medium",
											children: w.trigger
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-5 text-muted-foreground shrink-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "px-4 py-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-center min-w-[120px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] uppercase tracking-widest text-amber-500 font-bold mb-1",
											children: "CONDITIONS"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-muted-foreground",
											children: w.config?.conditions?.length ? describeConditions(w.config.conditions, w.config.logic) : "Always execute"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-5 text-muted-foreground shrink-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "px-4 py-3 rounded-xl bg-accent/10 border border-accent/20 text-center min-w-[140px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] uppercase tracking-widest text-accent-foreground font-bold mb-1",
											children: "ACTION"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-medium",
											children: w.action
										})]
									})
								]
							})
						})]
					}, w.id);
				})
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
							children: "Create workflow"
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
									children: "Workflow name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									autoFocus: true,
									value: name,
									onChange: (e) => setName(e.target.value),
									placeholder: "e.g. Payday sweep",
									className: "mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-semibold text-foreground mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-primary",
									children: "WHEN"
								}), " this happens"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriggerRow, {
								trigger: config.trigger,
								onChange: (trigger) => setConfig((c) => ({
									...c,
									trigger
								})),
								options: builderOptions
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-semibold text-foreground mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-amber-500",
									children: "AND"
								}), " these conditions hold"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConditionRows, {
								conditions: config.conditions,
								logic: config.logic,
								onChange: (conditions) => setConfig((c) => ({
									...c,
									conditions
								})),
								onLogicChange: (logic) => setConfig((c) => ({
									...c,
									logic
								})),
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
								onChange: (actions) => setConfig((c) => ({
									...c,
									actions
								})),
								options: builderOptions
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "px-3 py-2.5 rounded-xl bg-muted/50 border border-border",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] leading-relaxed text-muted-foreground",
									children: [
										"Fires when ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-foreground font-medium",
											children: described.trigger
										}),
										", then will",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-foreground font-medium",
											children: described.action
										}),
										"."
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
								disabled: !valid || createWorkflow.isPending,
								className: "w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2",
								children: [createWorkflow.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }), " Create workflow"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[10px] text-muted-foreground text-center",
								children: [
									"Test it with ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: "Dry run"
									}),
									" on the card before letting it move money."
								]
							})
						]
					})]
				})
			}),
			showTemplates && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4",
				onClick: () => setShowTemplates(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-2xl bg-card border border-border rounded-2xl p-6 shadow-xl max-h-[85vh] overflow-y-auto",
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold font-display",
							children: "Workflow templates"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Choose a template to get started instantly"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setShowTemplates(false),
							className: "size-8 rounded-lg hover:bg-muted grid place-items-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid sm:grid-cols-2 gap-4",
						children: TEMPLATES.map((t) => {
							const used = workflows.some((w) => w.name === t.name);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => !used && applyTemplate(t),
								disabled: used,
								className: cn("p-5 rounded-xl border text-left transition-all hover:border-primary/50", used ? "border-border opacity-40 cursor-not-allowed" : "border-border bg-muted/30 hover:bg-muted/50"),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "size-9 rounded-lg bg-primary/10 text-primary grid place-items-center shrink-0",
										children: t.icon
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "font-semibold text-sm",
												children: [t.name, used && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "ml-2 text-[10px] text-muted-foreground",
													children: "(added)"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground mt-0.5",
												children: t.description
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex items-center gap-2 mt-2",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] px-1.5 py-0.5 rounded bg-primary/5 text-primary",
													children: t.category
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-2 text-[10px] leading-relaxed text-muted-foreground",
												children: [
													"Fires when ",
													describeWorkflow(t.config).trigger,
													", then ",
													describeWorkflow(t.config).action,
													"."
												]
											})
										]
									})]
								})
							}, t.name);
						})
					})]
				})
			}),
			showLogs && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4",
				onClick: () => setShowLogs(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-2xl bg-card border border-border rounded-2xl p-6 shadow-xl max-h-[85vh] overflow-y-auto",
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold font-display",
							children: "Execution history"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [executionLogs.length, " total executions"]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setShowLogs(false),
							className: "size-8 rounded-lg hover:bg-muted grid place-items-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						})]
					}), executionLogs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-8 text-center border border-dashed border-border rounded-xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "size-8 mx-auto mb-2 text-muted-foreground" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: "No executions yet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Run a workflow to see its execution log here."
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: executionLogs.map((log) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-3 p-3 rounded-xl bg-muted/30 border border-border",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: cn("size-8 rounded-lg grid place-items-center shrink-0", log.status === "success" ? "bg-success/10 text-success" : log.status === "error" ? "bg-destructive/10 text-destructive" : "bg-amber-500/10 text-amber-500"),
								children: log.status === "running" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : log.status === "success" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 flex-wrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-medium",
											children: log.workflowName
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: cn("text-[10px] font-semibold px-1.5 py-0.5 rounded", log.status === "success" ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"),
											children: log.status
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground mt-0.5",
										children: log.result
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3 mt-1 text-[11px] text-muted-foreground",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: log.timestamp }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "·" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: log.duration })
										]
									})
								]
							})]
						}, log.id))
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {})
		]
	});
}
//#endregion
export { SmartWorkflowsPage as component };
