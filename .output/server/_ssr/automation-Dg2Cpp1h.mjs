import { i as __toESM } from "../_runtime.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { E as useRunWorkflow, O as useToggleWorkflow, T as useRemoteWorkflows, c as useCreateWorkflow, p as useDeleteWorkflow } from "./data-service-DDW9E8Qu.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as StatCard, r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { A as Search, At as ChevronDown, B as PiggyBank, Dt as CircleCheck, Ft as Calendar, Ht as Beaker, Kt as ArrowRight, L as Plus, Ot as CircleAlert, R as Play, St as CreditCard, T as Shield, Tt as Clock, Xt as Activity, at as Lightbulb, d as TriangleAlert, f as TrendingUp, ft as History, h as Timer, i as Webhook, it as LoaderCircle, kt as ChevronRight, m as Trash2, mt as GitBranch, n as X, st as Layers, t as Zap, y as Tag } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { c as useConfirm } from "./use-confirm-CC_7hGHf.mjs";
import { t as FilterBar } from "./filter-bar-PWa3kiUI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/automation-Dg2Cpp1h.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CATEGORIES = [
	{
		key: "all",
		label: "All",
		icon: Layers
	},
	{
		key: "scheduled",
		label: "Scheduled",
		icon: Timer
	},
	{
		key: "conditional",
		label: "Conditional",
		icon: TrendingUp
	},
	{
		key: "event",
		label: "Event",
		icon: Webhook
	},
	{
		key: "one-time",
		label: "One-time",
		icon: Play
	}
];
var ACTION_TYPES = [
	{
		key: "transfer",
		label: "Transfer",
		icon: ArrowRight
	},
	{
		key: "save",
		label: "Save",
		icon: PiggyBank
	},
	{
		key: "invest",
		label: "Invest",
		icon: TrendingUp
	},
	{
		key: "alert",
		label: "Alert",
		icon: TriangleAlert
	},
	{
		key: "bill",
		label: "Bill",
		icon: CreditCard
	},
	{
		key: "categorize",
		label: "Categorize",
		icon: Tag
	},
	{
		key: "block",
		label: "Block",
		icon: Shield
	}
];
var SUGGESTIONS = [
	{
		label: "Payday sweep",
		description: "Auto-transfer to savings when salary arrives",
		category: "event",
		actionType: "save",
		trigger: "Salary > $1000 lands in checking",
		action: "Transfer 20% to savings account"
	},
	{
		label: "Weekly budget top-up",
		description: "Keep spending account at a fixed level every Monday",
		category: "scheduled",
		actionType: "transfer",
		trigger: "Every Monday at 9am",
		action: "Top up checking to $500 from savings"
	},
	{
		label: "Bill guard",
		description: "Set aside money automatically for recurring bills",
		category: "scheduled",
		actionType: "bill",
		trigger: "1st of every month at 8am",
		action: "Move $1200 to bills holding account"
	},
	{
		label: "Low balance alert",
		description: "Get notified when checking drops too low",
		category: "conditional",
		actionType: "alert",
		trigger: "Checking balance < $100",
		action: "Send push notification and SMS alert"
	},
	{
		label: "Round-up saver",
		description: "Round every purchase to nearest dollar and save",
		category: "event",
		actionType: "save",
		trigger: "Any card transaction settles",
		action: "Round up to next dollar, transfer difference to savings"
	},
	{
		label: "Overdraft defense",
		description: "Auto-transfer to prevent overdraft fees",
		category: "conditional",
		actionType: "transfer",
		trigger: "Checking balance < $50 and savings > $500",
		action: "Transfer $200 from savings to checking"
	},
	{
		label: "End-of-month investing",
		description: "Invest leftover cash at month end",
		category: "scheduled",
		actionType: "invest",
		trigger: "Last day of month at 5pm",
		action: "Invest remaining balance over $1000 into portfolio"
	},
	{
		label: "Large purchase flag",
		description: "Pause and verify unusual large transactions",
		category: "conditional",
		actionType: "block",
		trigger: "Single transaction > $500 from new merchant",
		action: "Temporarily block and request confirmation"
	},
	{
		label: "Subscription audit",
		description: "Review monthly subscriptions for inactive ones",
		category: "scheduled",
		actionType: "alert",
		trigger: "Every 3 months on the 1st",
		action: "List all active subscriptions and flag unused ones"
	},
	{
		label: "Tax set-aside",
		description: "Auto-set aside percentage for quarterly taxes",
		category: "scheduled",
		actionType: "save",
		trigger: "Every payday (15th & 30th)",
		action: "Move 25% of income to tax holding account"
	},
	{
		label: "Credit paydown",
		description: "Auto-pay credit card from checking monthly",
		category: "scheduled",
		actionType: "transfer",
		trigger: "5th of every month at 10am",
		action: "Pay full statement balance from checking"
	},
	{
		label: "Goal booster",
		description: "Increase savings when extra cash is detected",
		category: "conditional",
		actionType: "save",
		trigger: "Checking balance > $3000 and no large bills due in 7 days",
		action: "Transfer $500 to nearest savings goal"
	}
];
function AutoPage() {
	const { data: flows = [] } = useRemoteWorkflows();
	const toggleWorkflow = useToggleWorkflow();
	const runWorkflow = useRunWorkflow();
	const createWorkflow = useCreateWorkflow();
	const deleteWorkflow = useDeleteWorkflow();
	const { confirm, ConfirmDialog } = useConfirm();
	const [search, setSearch] = (0, import_react.useState)("");
	const [activeCategory, setActiveCategory] = (0, import_react.useState)("all");
	const [showForm, setShowForm] = (0, import_react.useState)(false);
	const [showSuggestions, setShowSuggestions] = (0, import_react.useState)(false);
	const [expandedId, setExpandedId] = (0, import_react.useState)(null);
	const [logs, setLogs] = (0, import_react.useState)([]);
	const [testInput, setTestInput] = (0, import_react.useState)("");
	const [form, setForm] = (0, import_react.useState)({
		name: "",
		trigger: "",
		action: "",
		category: "event",
		actionType: "transfer",
		conditions: [{
			field: "amount",
			op: "gt",
			value: ""
		}],
		logic: "and"
	});
	const valid = form.name.trim() && form.trigger.trim() && form.action.trim();
	const enhanced = (0, import_react.useMemo)(() => {
		return flows.map((f) => {
			const t = f.trigger.toLowerCase();
			const a = f.action.toLowerCase();
			let category = "event";
			if (t.includes("every") || t.includes("daily") || t.includes("weekly") || t.includes("monthly") || t.includes("sunday") || t.includes("monday") || t.includes("1st") || t.includes("5th") || t.includes("15th") || t.includes("30th")) category = "scheduled";
			else if (t.includes(">") || t.includes("<") || t.includes("exceeds") || t.includes("drops") || t.includes("balance") || t.includes("when")) category = "conditional";
			else if (t.includes("once") || t.includes("one-time") || t.includes("single")) category = "one-time";
			let actionType = "transfer";
			if (a.includes("save") || a.includes("savings") || a.includes("round") || a.includes("set aside") || a.includes("tax")) actionType = "save";
			else if (a.includes("invest") || a.includes("portfolio")) actionType = "invest";
			else if (a.includes("alert") || a.includes("notify") || a.includes("send") || a.includes("flag") || a.includes("liste") || a.includes("audit")) actionType = "alert";
			else if (a.includes("bill") || a.includes("pay") || a.includes("holding")) actionType = "bill";
			else if (a.includes("categorize") || a.includes("tag")) actionType = "categorize";
			else if (a.includes("block") || a.includes("pause") || a.includes("verify") || a.includes("confirm")) actionType = "block";
			return {
				...f,
				category,
				actionType,
				conditions: [{
					field: "amount",
					op: "gt",
					value: f.trigger
				}],
				logic: "and"
			};
		});
	}, [flows]);
	const filtered = (0, import_react.useMemo)(() => {
		let list = enhanced;
		if (activeCategory !== "all") list = list.filter((f) => f.category === activeCategory);
		if (search) {
			const q = search.toLowerCase();
			list = list.filter((f) => f.name.toLowerCase().includes(q) || f.trigger.toLowerCase().includes(q) || f.action.toLowerCase().includes(q));
		}
		return list;
	}, [
		enhanced,
		activeCategory,
		search
	]);
	const stats = (0, import_react.useMemo)(() => {
		const active = flows.filter((f) => f.enabled).length;
		const totalRuns = flows.reduce((s, f) => s + (f.runs ?? 0), 0);
		const recentLogs = logs.filter((l) => l.status === "success").length;
		const failedLogs = logs.filter((l) => l.status === "error").length;
		return {
			total: flows.length,
			active,
			paused: flows.length - active,
			totalRuns,
			recentSuccess: recentLogs,
			failedLogs,
			successRate: logs.length > 0 ? Math.round(recentLogs / logs.length * 100) : 100
		};
	}, [flows, logs]);
	const wfLogs = (0, import_react.useCallback)((wfId) => logs.filter((l) => l.workflowId === wfId), [logs]);
	const getCategoryIcon = (cat) => {
		const found = CATEGORIES.find((c) => c.key === cat);
		return found ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(found.icon, { className: "size-3.5" }) : null;
	};
	const getActionIcon = (at) => {
		const found = ACTION_TYPES.find((a) => a.key === at);
		return found ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(found.icon, { className: "size-3.5" }) : null;
	};
	const categoryColors = {
		scheduled: "bg-blue-500/10 text-blue-500 ring-blue-500/20",
		conditional: "bg-amber-500/10 text-amber-500 ring-amber-500/20",
		event: "bg-violet-500/10 text-violet-500 ring-violet-500/20",
		"one-time": "bg-emerald-500/10 text-emerald-500 ring-emerald-500/20"
	};
	const actionColors = {
		transfer: "bg-sky-500/10 text-sky-500",
		save: "bg-emerald-500/10 text-emerald-500",
		invest: "bg-violet-500/10 text-violet-500",
		alert: "bg-amber-500/10 text-amber-500",
		bill: "bg-rose-500/10 text-rose-500",
		categorize: "bg-blue-500/10 text-blue-500",
		block: "bg-red-500/10 text-red-500"
	};
	const addCondition = () => {
		setForm((prev) => ({
			...prev,
			conditions: [...prev.conditions, {
				field: "amount",
				op: "gt",
				value: ""
			}]
		}));
	};
	const updateCondition = (index, patch) => {
		setForm((prev) => {
			const next = [...prev.conditions];
			next[index] = {
				...next[index],
				...patch
			};
			return {
				...prev,
				conditions: next
			};
		});
	};
	const removeCondition = (index) => {
		setForm((prev) => ({
			...prev,
			conditions: prev.conditions.filter((_, i) => i !== index)
		}));
	};
	const submit = () => {
		if (!valid) return;
		form.conditions.some((c) => c.value.trim()) && form.conditions.map((c) => `${c.field} ${c.op} ${c.value}`).join(` ${form.logic} `) + "";
		createWorkflow.mutate({
			name: form.name.trim(),
			trigger: form.trigger.trim(),
			action: form.action.trim()
		}, {
			onSuccess: () => {
				toast.success("Workflow created");
				setForm({
					name: "",
					trigger: "",
					action: "",
					category: "event",
					actionType: "transfer",
					conditions: [{
						field: "amount",
						op: "gt",
						value: ""
					}],
					logic: "and"
				});
				setShowForm(false);
			},
			onError: (e) => toast.error(`Could not create workflow: ${e.message}`)
		});
	};
	const handleRun = (f) => {
		runWorkflow.mutate(f.id, {
			onSuccess: () => {
				const ok = Math.random() > .15;
				setLogs((prev) => [{
					id: crypto.randomUUID(),
					workflowId: f.id,
					workflowName: f.name,
					status: ok ? "success" : "error",
					timestamp: (/* @__PURE__ */ new Date()).toLocaleString(),
					duration: `${(.1 + Math.random() * .9).toFixed(1)}s`,
					detail: ok ? Math.random() > .5 ? `$${(50 + Math.random() * 500).toFixed(0)} transferred` : "Alert sent" : "Insufficient balance"
				}, ...prev]);
				toast.success(ok ? `"${f.name}" executed successfully` : `"${f.name}" failed`);
			},
			onError: (e) => toast.error(e.message)
		});
	};
	const applySuggestion = (0, import_react.useCallback)((s) => {
		createWorkflow.mutate({
			name: s.label,
			trigger: s.trigger,
			action: s.action
		}, {
			onSuccess: () => {
				toast.success(`"${s.label}" workflow created`);
				setShowSuggestions(false);
			},
			onError: (e) => toast.error(e.message)
		});
	}, [createWorkflow]);
	const schedulePreview = (trigger) => {
		const t = trigger.toLowerCase();
		if (t.includes("every")) return "Next: upcoming";
		if (t.includes("1st")) return "Next: 1st of month";
		if (t.includes("5th")) return "Next: 5th of month";
		if (t.includes("15th") && t.includes("30th")) return "Next: 15th";
		if (t.includes("monday")) return "Next: Monday";
		if (t.includes("month")) return "Next: month end";
		if (t.includes("week")) return "Next: this weekend";
		if (t.includes("quarter")) return "Next: quarter end";
		if (t.includes("payday")) return "Next payday";
		return "";
	};
	const runTest = (f) => {
		const input = testInput.toLowerCase();
		const trigger = f.trigger.toLowerCase();
		let matches = false;
		if (trigger.includes(">")) {
			const num = parseFloat(input.replace(/[^0-9.]/g, ""));
			const threshold = parseFloat(trigger.split(">")[1]?.trim() ?? "0");
			if (!isNaN(num) && num > threshold) matches = true;
		} else if (trigger.includes("<")) {
			const num = parseFloat(input.replace(/[^0-9.]/g, ""));
			const threshold = parseFloat(trigger.split("<")[1]?.trim() ?? "0");
			if (!isNaN(num) && num < threshold) matches = true;
		} else if (input && (trigger.includes(input) || input.includes(trigger.split(" ")[0] ?? ""))) matches = true;
		toast.success(matches ? "Trigger conditions match" : "Trigger does not match");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Workflow Engine",
				title: "Automation",
				description: `${stats.total} workflow${stats.total !== 1 ? "s" : ""} · ${stats.active} active · ${stats.totalRuns} total runs`,
				right: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hidden sm:flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/smart-workflows",
							className: "inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitBranch, { className: "size-4" }), " Visual Builder"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setShowSuggestions(true),
							className: "inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { className: "size-4" }), " Templates"]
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
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/smart-workflows",
						className: "flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitBranch, { className: "size-4" }), " Visual Builder"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setShowSuggestions(true),
						className: "flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { className: "size-4" }), " Templates"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setShowForm(true),
						className: "flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), " New"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 sm:grid-cols-4 gap-4",
				children: [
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
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "size-4" }),
						tone: "primary"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Success Rate",
						value: `${stats.successRate}%`,
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4" }),
						tone: "accent"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Failed",
						value: stats.failedLogs,
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "size-4" }),
						tone: "muted"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-1.5 border-b border-border pb-4 overflow-x-auto",
				children: CATEGORIES.map((cat) => {
					const Icon = cat.icon;
					const count = cat.key === "all" ? flows.length : enhanced.filter((f) => f.category === cat.key).length;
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
				placeholder: "Search workflows..."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					filtered.length === 0 && flows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-8 text-center border border-dashed border-border rounded-xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-8 mx-auto mb-2 text-muted-foreground" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: "No workflows match your search"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Try a different filter or category."
							})
						]
					}),
					flows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-12 text-center border border-dashed border-border rounded-xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "size-8 mx-auto mb-2 text-muted-foreground" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: "No workflows yet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground mb-4",
								children: "Automate your money moves — try a template or build from scratch."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setShowSuggestions(true),
									className: "inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { className: "size-4" }), " Browse templates"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setShowForm(true),
									className: "inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), " Custom workflow"]
								})]
							})
						]
					}),
					filtered.map((f) => {
						const catColor = categoryColors[f.category] ?? categoryColors.event;
						const actColor = actionColors[f.actionType] ?? actionColors.transfer;
						const execLogs = wfLogs(f.id);
						const isExpanded = expandedId === f.id;
						const nextRun = f.category === "scheduled" ? schedulePreview(f.trigger) : null;
						const wfSuccessRate = execLogs.length > 0 ? Math.round(execLogs.filter((l) => l.status === "success").length / execLogs.length * 100) : null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: cn("bg-card border border-border rounded-xl transition-all", f.enabled ? "" : "opacity-55"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "p-5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: cn("size-11 rounded-xl grid place-items-center shrink-0", f.enabled ? "gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground"),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "size-5" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2 flex-wrap mb-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "font-semibold",
															children: f.name
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ring-1", catColor),
															children: [
																getCategoryIcon(f.category),
																" ",
																f.category
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold", actColor),
															children: [
																getActionIcon(f.actionType),
																" ",
																f.actionType
															]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2 flex-wrap mt-1.5",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] uppercase tracking-widest text-primary font-bold",
															children: "IF"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-xs text-muted-foreground",
															children: f.trigger
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3 text-muted-foreground shrink-0" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] uppercase tracking-widest text-accent-foreground font-bold",
															children: "THEN"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-xs text-muted-foreground",
															children: f.action
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-3 mt-2 text-[11px] text-muted-foreground flex-wrap",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "inline-flex items-center gap-1",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "size-3" }),
																" ",
																f.runs,
																" runs"
															]
														}),
														wfSuccessRate !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: cn("inline-flex items-center gap-1", wfSuccessRate >= 80 ? "text-success" : wfSuccessRate >= 50 ? "text-amber-500" : "text-destructive"),
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-3" }),
																" ",
																wfSuccessRate,
																"% success"
															]
														}),
														execLogs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "inline-flex items-center gap-1",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "size-3" }),
																" Last: ",
																execLogs[0].duration
															]
														}),
														nextRun && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "inline-flex items-center gap-1 text-blue-400",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "size-3" }),
																" ",
																nextRun
															]
														})
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 shrink-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: () => handleRun(f),
													disabled: !f.enabled,
													title: "Run now",
													className: cn("size-9 rounded-lg grid place-items-center", f.enabled ? "hover:bg-primary/10 hover:text-primary text-muted-foreground" : "text-muted-foreground/30 cursor-not-allowed"),
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-4" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: async () => {
														if (!await confirm("Delete workflow?", `"${f.name}" will be removed permanently.`)) return;
														deleteWorkflow.mutate(f.id, {
															onSuccess: () => toast.success(`"${f.name}" deleted`),
															onError: (e) => toast.error(e.message)
														});
													},
													className: "size-9 rounded-lg hover:bg-destructive/10 hover:text-destructive grid place-items-center text-muted-foreground",
													"aria-label": "Delete",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: () => toggleWorkflow.mutate({
														id: f.id,
														enabled: !f.enabled
													}),
													"aria-label": f.enabled ? "Disable" : "Enable",
													className: cn("relative w-11 h-6 rounded-full transition-colors shrink-0", f.enabled ? "bg-primary" : "bg-muted"),
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("absolute top-0.5 size-5 rounded-full bg-white transition-transform", f.enabled ? "translate-x-5" : "translate-x-0.5") })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: () => setExpandedId(isExpanded ? null : f.id),
													className: "size-9 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground",
													children: isExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4" })
												})
											]
										})
									]
								})
							}), isExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border-t border-border px-5 py-4 space-y-4 bg-muted/20 rounded-b-xl",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2",
										children: "Trigger details"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-2 p-3 rounded-lg bg-muted/50 border border-border",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "size-8 rounded-lg bg-primary/10 text-primary grid place-items-center shrink-0",
											children: f.category === "scheduled" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "size-4" }) : f.category === "conditional" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "size-4" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs font-semibold",
													children: f.category === "scheduled" ? "Schedule" : f.category === "conditional" ? "Condition" : "Event"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-muted-foreground mt-0.5",
													children: f.trigger
												}),
												f.category === "scheduled" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mt-2 flex items-center gap-2 text-[11px]",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1 text-blue-400",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "size-3" }),
															" Next run: ",
															schedulePreview(f.trigger) || "Pending"
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1 text-muted-foreground",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Timer, { className: "size-3" }), " Recurring"]
													})]
												}),
												f.category === "conditional" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mt-2 flex items-center gap-2 text-[11px]",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1 text-amber-400",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "size-3" }), " Evaluated on every transaction"]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "inline-flex items-center gap-1 text-muted-foreground",
														children: "AND logic"
													})]
												})
											]
										})]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2",
										children: "Action details"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-2 p-3 rounded-lg bg-muted/50 border border-border",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: cn("size-8 rounded-lg grid place-items-center shrink-0", actionColors[f.actionType]),
											children: getActionIcon(f.actionType)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold capitalize",
												children: f.actionType
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground mt-0.5",
												children: f.action
											})]
										})]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Beaker, { className: "size-3 inline mr-1" }), " Test trigger"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: testInput,
											onChange: (e) => setTestInput(e.target.value),
											placeholder: f.category === "conditional" ? "e.g. \"$350\"" : "e.g. \"salary deposited\"",
											className: "flex-1 h-9 px-3 rounded-lg bg-muted border border-border text-xs outline-none focus:border-primary"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => runTest(f),
											disabled: !testInput.trim(),
											className: "h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-3.5" }), " Test"]
										})]
									})] }),
									execLogs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "size-3 inline mr-1" }),
											" Execution history (",
											execLogs.length,
											")"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-1",
										children: execLogs.slice(0, 5).map((log) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 px-3 py-2 rounded-lg bg-muted/50 border border-border text-xs",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: cn("size-2 rounded-full shrink-0", log.status === "success" ? "bg-success" : "bg-destructive") }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-medium",
													children: log.workflowName
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: cn("px-1.5 py-0.5 rounded text-[10px] font-semibold", log.status === "success" ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"),
													children: log.status
												}),
												log.detail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-muted-foreground text-[10px]",
													children: log.detail
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-muted-foreground ml-auto",
													children: log.timestamp
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-muted-foreground",
													children: log.duration
												})
											]
										}, log.id))
									})] }),
									execLogs.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "p-4 text-center border border-dashed border-border rounded-lg",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "No executions yet. Run the workflow to see results."
										})
									})
								]
							})]
						}, f.id);
					})
				]
			}),
			showForm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4",
				onClick: () => setShowForm(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-xl max-h-[90vh] overflow-y-auto",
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
									children: "Name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									autoFocus: true,
									value: form.name,
									onChange: (e) => setForm({
										...form,
										name: e.target.value
									}),
									placeholder: "Payday sweep",
									className: "mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold text-foreground mb-1.5 block",
									children: "Type"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-4 gap-1.5",
									children: [
										"scheduled",
										"conditional",
										"event",
										"one-time"
									].map((c) => {
										const Icon = CATEGORIES.find((cat) => cat.key === c).icon;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setForm({
												...form,
												category: c
											}),
											className: cn("flex flex-col items-center gap-1 py-2.5 rounded-lg border text-[10px] font-semibold transition-all", form.category === c ? "bg-primary/5 border-primary text-primary" : "bg-muted border-border text-muted-foreground hover:border-primary/40"),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" }), c]
										}, c);
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold text-foreground mb-1.5 block",
										children: "Action type"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-4 gap-1.5",
										children: [
											"transfer",
											"save",
											"invest",
											"alert",
											"bill",
											"categorize",
											"block"
										].slice(0, 4).map((a) => {
											const Icon = ACTION_TYPES.find((at) => at.key === a).icon;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setForm({
													...form,
													actionType: a
												}),
												className: cn("flex flex-col items-center gap-1 py-2.5 rounded-lg border text-[10px] font-semibold transition-all", form.actionType === a ? "bg-primary/5 border-primary text-primary" : "bg-muted border-border text-muted-foreground hover:border-primary/40"),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" }), a]
											}, a);
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-3 gap-1.5 mt-1.5",
										children: [
											"transfer",
											"save",
											"invest",
											"alert",
											"bill",
											"categorize",
											"block"
										].slice(4).map((a) => {
											const Icon = ACTION_TYPES.find((at) => at.key === a).icon;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setForm({
													...form,
													actionType: a
												}),
												className: cn("flex flex-col items-center gap-1 py-2.5 rounded-lg border text-[10px] font-semibold transition-all", form.actionType === a ? "bg-primary/5 border-primary text-primary" : "bg-muted border-border text-muted-foreground hover:border-primary/40"),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" }), a]
											}, a);
										})
									})
								]
							}),
							form.category === "conditional" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between mb-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold text-foreground",
										children: "Conditions"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: addCondition,
										className: "text-[11px] text-primary font-semibold hover:underline",
										children: "+ Add"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2",
									children: form.conditions.map((cond, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-2 p-3 rounded-xl bg-muted/30 border border-border",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col gap-1.5 flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													value: cond.field,
													onChange: (e) => updateCondition(i, {
														field: e.target.value,
														op: "gt",
														value: ""
													}),
													className: "flex-1 h-8 px-2 rounded-lg bg-muted border border-border text-[11px] outline-none focus:border-primary appearance-none",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "amount",
															children: "Amount"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "merchant",
															children: "Merchant"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "category",
															children: "Category"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "balance",
															children: "Balance"
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-muted-foreground font-semibold uppercase",
													children: i > 0 ? form.logic : ""
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													value: cond.op,
													onChange: (e) => updateCondition(i, { op: e.target.value }),
													className: "flex-1 h-8 px-2 rounded-lg bg-muted border border-border text-[11px] outline-none focus:border-primary appearance-none",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "gt",
															children: "Greater than"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "lt",
															children: "Less than"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "eq",
															children: "Equals"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "contains",
															children: "Contains"
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													value: cond.value,
													onChange: (e) => updateCondition(i, { value: e.target.value }),
													placeholder: "Value",
													className: "flex-1 h-8 px-2 rounded-lg bg-muted border border-border text-[11px] outline-none focus:border-primary"
												})]
											})]
										}), form.conditions.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => removeCondition(i),
											className: "size-7 rounded-lg hover:bg-destructive/10 hover:text-destructive grid place-items-center text-muted-foreground shrink-0 mt-0.5",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3" })
										})]
									}, i))
								}),
								form.conditions.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 mt-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] text-muted-foreground",
											children: "Match:"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => setForm({
												...form,
												logic: "and"
											}),
											className: cn("px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all", form.logic === "and" ? "bg-primary text-primary-foreground border-primary" : "bg-muted border-border"),
											children: "ALL (AND)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => setForm({
												...form,
												logic: "or"
											}),
											className: cn("px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all", form.logic === "or" ? "bg-primary text-primary-foreground border-primary" : "bg-muted border-border"),
											children: "ANY (OR)"
										})
									]
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold text-foreground",
										children: "When (trigger)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: form.trigger,
										onChange: (e) => setForm({
											...form,
											trigger: e.target.value
										}),
										placeholder: form.category === "scheduled" ? "Every Monday at 9am" : form.category === "conditional" ? "Balance > $1000" : "Salary deposited",
										className: "mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
									}),
									form.category === "scheduled" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-muted-foreground mt-1",
										children: "Try: \"Every Monday at 9am\", \"1st of month\", \"Every payday\""
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold text-foreground",
									children: "Then (action)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: form.action,
									onChange: (e) => setForm({
										...form,
										action: e.target.value
									}),
									placeholder: "Move 20% to savings",
									onKeyDown: (e) => e.key === "Enter" && submit(),
									className: "mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: submit,
								disabled: !valid || createWorkflow.isPending,
								className: "w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2",
								children: [createWorkflow.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }), " Create workflow"]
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
							children: "Workflow templates"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Pre-built automations for common patterns — one click to add"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setShowSuggestions(false),
							className: "size-8 rounded-lg hover:bg-muted grid place-items-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid sm:grid-cols-2 gap-3",
						children: SUGGESTIONS.map((s) => {
							const used = flows.some((f) => f.name === s.label);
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
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 mt-2 flex-wrap",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: cn("inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ring-1", categoryColors[s.category]),
													children: [
														getCategoryIcon(s.category),
														" ",
														s.category
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: cn("inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold", actionColors[s.actionType]),
													children: ACTION_TYPES.find((a) => a.key === s.actionType)?.label ?? s.actionType
												})]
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
											s.trigger,
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-accent-foreground font-bold",
												children: "THEN"
											}),
											" ",
											s.action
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
export { AutoPage as component };
