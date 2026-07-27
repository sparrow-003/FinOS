import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as currency } from "./finos-data-BLqsQJS8.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { A as useUpdateGoal, a as useCreateGoal, g as useLiveAnalytics, i as useContributeToGoal, m as useGoals, u as useDeleteGoal } from "./data-service-DDW9E8Qu.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as StatCard, r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { A as Search, B as PiggyBank, Dt as CircleCheck, It as CalendarDays, L as Plus, Ot as CircleAlert, S as Sparkles, U as PenLine, at as Lightbulb, dt as House, f as TrendingUp, h as Timer, m as Trash2, n as X, pt as GraduationCap, st as Layers, t as Zap, u as Umbrella, v as Target, z as Plane } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { c as useConfirm } from "./use-confirm-CC_7hGHf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/goals-FHNXi_ks.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var GOAL_ICONS = {
	"Emergency Fund": "⚡",
	"Vacation": "✈️",
	"Travel": "✈️",
	"New Car": "🚗",
	"Car": "🚗",
	"Home": "🏠",
	"House": "🏠",
	"Education": "🎓",
	"College": "🎓",
	"Retirement": "🌴",
	"Wedding": "💑",
	"Baby": "👶",
	"Debt": "💳",
	"Investment": "📈",
	"Rainy Day": "☁️",
	"Gift": "🎁",
	"Other": "🎯"
};
var CATEGORIES = [
	{
		key: "all",
		label: "All Goals",
		icon: Layers
	},
	{
		key: "emergency",
		label: "Emergency",
		icon: Umbrella
	},
	{
		key: "savings",
		label: "Savings",
		icon: PiggyBank
	},
	{
		key: "investment",
		label: "Investment",
		icon: TrendingUp
	},
	{
		key: "debt",
		label: "Debt Payoff",
		icon: CircleAlert
	},
	{
		key: "travel",
		label: "Travel",
		icon: Plane
	},
	{
		key: "purchase",
		label: "Purchase",
		icon: House
	},
	{
		key: "education",
		label: "Education",
		icon: GraduationCap
	}
];
var TEMPLATES = [
	{
		name: "Emergency Fund",
		emoji: "⚡",
		target: 15e3,
		description: "3-6 months of living expenses",
		category: "emergency",
		months: 12
	},
	{
		name: "Dream Vacation",
		emoji: "✈️",
		target: 5e3,
		description: "Trip of a lifetime",
		category: "travel",
		months: 18
	},
	{
		name: "New Car",
		emoji: "🚗",
		target: 25e3,
		description: "Down payment or full purchase",
		category: "purchase",
		months: 36
	},
	{
		name: "Home Down Payment",
		emoji: "🏠",
		target: 6e4,
		description: "20% down on a median home",
		category: "purchase",
		months: 60
	},
	{
		name: "Retirement",
		emoji: "🌴",
		target: 5e5,
		description: "Long-term nest egg",
		category: "investment",
		months: 240
	},
	{
		name: "Education Fund",
		emoji: "🎓",
		target: 3e4,
		description: "College or certification",
		category: "education",
		months: 48
	},
	{
		name: "Debt Payoff",
		emoji: "💳",
		target: 1e4,
		description: "Pay off credit card or loan",
		category: "debt",
		months: 12
	},
	{
		name: "Wedding",
		emoji: "💑",
		target: 2e4,
		description: "Save for the big day",
		category: "savings",
		months: 24
	},
	{
		name: "Rainy Day Fund",
		emoji: "☁️",
		target: 3e3,
		description: "Unexpected expenses buffer",
		category: "emergency",
		months: 6
	},
	{
		name: "New Gadget",
		emoji: "📱",
		target: 1500,
		description: "Tech upgrade fund",
		category: "purchase",
		months: 6
	}
];
var categoryColor = {
	emergency: "bg-amber-500/10 text-amber-500 ring-amber-500/20",
	savings: "bg-emerald-500/10 text-emerald-500 ring-emerald-500/20",
	investment: "bg-violet-500/10 text-violet-500 ring-violet-500/20",
	debt: "bg-red-500/10 text-red-500 ring-red-500/20",
	travel: "bg-blue-500/10 text-blue-500 ring-blue-500/20",
	purchase: "bg-rose-500/10 text-rose-500 ring-rose-500/20",
	education: "bg-cyan-500/10 text-cyan-500 ring-cyan-500/20"
};
var DEFAULT_DEADLINE = new Date(Date.now() + 365 * 864e5).toISOString().split("T")[0];
function detectCategory(name) {
	const n = name.toLowerCase();
	if (n.includes("emergency") || n.includes("rainy") || n.includes("buffer")) return "emergency";
	if (n.includes("invest") || n.includes("retire") || n.includes("portfolio")) return "investment";
	if (n.includes("debt") || n.includes("loan") || n.includes("credit") || n.includes("payoff")) return "debt";
	if (n.includes("travel") || n.includes("vacation") || n.includes("trip") || n.includes("flight")) return "travel";
	if (n.includes("home") || n.includes("house") || n.includes("car") || n.includes("gadget") || n.includes("purchase")) return "purchase";
	if (n.includes("edu") || n.includes("college") || n.includes("school") || n.includes("course")) return "education";
	return "savings";
}
function monthlyTarget(target, deadline) {
	const monthsLeft = Math.max(1, Math.ceil((+new Date(deadline) - Date.now()) / (1e3 * 60 * 60 * 24 * 30)));
	return Math.round(target / monthsLeft);
}
function Goals() {
	const { data: goals = [] } = useGoals();
	const analytics = useLiveAnalytics();
	const createGoal = useCreateGoal();
	const updateGoal = useUpdateGoal();
	const deleteGoal = useDeleteGoal();
	const contributeGoal = useContributeToGoal();
	const { confirm, ConfirmDialog } = useConfirm();
	const [search, setSearch] = (0, import_react.useState)("");
	const [activeCategory, setActiveCategory] = (0, import_react.useState)("all");
	const [showForm, setShowForm] = (0, import_react.useState)(false);
	const [showTemplates, setShowTemplates] = (0, import_react.useState)(false);
	const [editId, setEditId] = (0, import_react.useState)(null);
	const [showDetail, setShowDetail] = (0, import_react.useState)(null);
	const [contribAmount, setContribAmount] = (0, import_react.useState)({});
	const [form, setForm] = (0, import_react.useState)({
		name: "",
		emoji: "🎯",
		target: "",
		deadline: DEFAULT_DEADLINE,
		category: "savings"
	});
	const totalTarget = goals.reduce((s, g) => s + g.target, 0);
	const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
	const stats = (0, import_react.useMemo)(() => {
		const completed = goals.filter((g) => g.saved >= g.target).length;
		const active = goals.length - completed;
		const byCat = goals.reduce((acc, g) => {
			const cat = detectCategory(g.name);
			acc[cat] = (acc[cat] ?? 0) + 1;
			return acc;
		}, {});
		return {
			total: goals.length,
			active,
			completed,
			...byCat
		};
	}, [goals]);
	const filtered = (0, import_react.useMemo)(() => {
		let list = goals;
		if (activeCategory !== "all") list = list.filter((g) => detectCategory(g.name) === activeCategory);
		if (search) {
			const q = search.toLowerCase();
			list = list.filter((g) => g.name.toLowerCase().includes(q));
		}
		return list;
	}, [
		goals,
		activeCategory,
		search
	]);
	const capacity = Math.round(analytics.monthlySavings * .4);
	const unfinished = (0, import_react.useMemo)(() => goals.filter((g) => g.saved < g.target).sort((a, b) => +new Date(a.deadline) - +new Date(b.deadline)), [goals]);
	function openNew() {
		setForm({
			name: "",
			emoji: "🎯",
			target: "",
			deadline: DEFAULT_DEADLINE,
			category: "savings"
		});
		setEditId(null);
		setShowForm(true);
	}
	function openEdit(g) {
		setForm({
			name: g.name,
			emoji: g.emoji,
			target: String(g.target),
			deadline: g.deadline.split("T")[0],
			category: detectCategory(g.name)
		});
		setEditId(g.id);
		setShowForm(true);
	}
	function closeForm() {
		setShowForm(false);
		setEditId(null);
	}
	function applyTemplate(t) {
		setForm({
			name: t.name,
			emoji: t.emoji,
			target: String(t.target),
			deadline: new Date(Date.now() + t.months * 30 * 864e5).toISOString().split("T")[0],
			category: t.category
		});
		setShowTemplates(false);
		setShowForm(true);
	}
	function save() {
		const target = Number.parseFloat(form.target);
		if (!form.name || !target || target <= 0) return;
		if (editId) updateGoal.mutate({
			id: editId,
			name: form.name,
			emoji: form.emoji,
			target,
			deadline: new Date(form.deadline).toISOString()
		}, {
			onSuccess: () => {
				toast.success("Goal updated");
				closeForm();
			},
			onError: (e) => toast.error(e.message)
		});
		else createGoal.mutate({
			name: form.name,
			emoji: form.emoji,
			target,
			deadline: new Date(form.deadline).toISOString()
		}, {
			onSuccess: () => {
				toast.success("Goal created");
				closeForm();
			},
			onError: (e) => toast.error(e.message)
		});
	}
	async function remove(id) {
		if (!await confirm("Delete goal?", "This cannot be undone.")) return;
		deleteGoal.mutate(id, {
			onSuccess: () => toast.success("Goal deleted"),
			onError: (e) => toast.error(e.message)
		});
	}
	function contribute(id, amount) {
		if (amount <= 0) {
			toast.error("Enter a valid amount");
			return;
		}
		contributeGoal.mutate({
			id,
			amount
		}, {
			onSuccess: () => toast.success(`Added ${currency(amount)} to goal`),
			onError: (e) => toast.error(e.message)
		});
	}
	async function autoDistribute() {
		if (capacity <= 0) return toast.error("No spare monthly capacity to distribute");
		if (unfinished.length === 0) return toast.error("Every goal is already funded");
		const needs = unfinished.map((g) => g.target - g.saved);
		const totalNeed = needs.reduce((s, n) => s + n, 0);
		const plan = unfinished.map((g, i) => ({
			goal: g,
			amount: Math.min(needs[i], Math.floor(capacity * needs[i] / totalNeed))
		})).filter((p) => p.amount > 0);
		if (plan.length === 0) return toast.error("Capacity too small");
		if (!await confirm(`Distribute ${currency(plan.reduce((s, p) => s + p.amount, 0))}?`, plan.map((p) => `${p.goal.emoji} ${p.goal.name}: +${currency(p.amount)}`).join("\n"))) return;
		await Promise.all(plan.map((p) => contributeGoal.mutateAsync({
			id: p.goal.id,
			amount: p.amount
		})));
		toast.success(`Distributed across ${plan.length} goal${plan.length === 1 ? "" : "s"}`);
	}
	const getIcon = (name) => {
		for (const [key, icon] of Object.entries(GOAL_ICONS)) if (name.toLowerCase().includes(key.toLowerCase())) return icon;
		return "🎯";
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Budget & Savings",
				title: "Savings goals",
				description: `${stats.active} active · ${stats.completed} completed · ${currency(totalSaved, { compact: true })} of ${currency(totalTarget, { compact: true })}`,
				right: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hidden sm:flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setShowTemplates(true),
						className: "inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), " Templates"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: openNew,
						className: "inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), " New goal"]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sm:hidden flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setShowTemplates(true),
					className: "flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), " Templates"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: openNew,
					className: "flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), " New"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 sm:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Total Saved",
						tone: "primary",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PiggyBank, { className: "size-4" }),
						value: currency(totalSaved, { compact: true }),
						sub: `${goals.length} goal${goals.length !== 1 ? "s" : ""}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Progress",
						tone: "success",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, { className: "size-4" }),
						value: `${totalTarget > 0 ? Math.round(totalSaved / totalTarget * 100) : 0}%`,
						bar: totalTarget > 0 ? totalSaved / totalTarget : 0,
						sub: `of ${currency(totalTarget, { compact: true })}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Active",
						tone: "accent",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-4" }),
						value: stats.active,
						sub: `${stats.completed} completed`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Monthly Capacity",
						tone: "muted",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "size-4" }),
						value: currency(capacity, { compact: true }),
						sub: `${unfinished.length} goal${unfinished.length !== 1 ? "s" : ""} waiting`
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-1.5 border-b border-border pb-4 overflow-x-auto",
				children: CATEGORIES.map((cat) => {
					const Icon = cat.icon;
					const count = cat.key === "all" ? goals.length : stats[cat.key] ?? 0;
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: search,
					onChange: (e) => setSearch(e.target.value),
					placeholder: "Search goals...",
					className: "h-9 px-3 rounded-lg bg-muted border border-border text-xs outline-none focus:border-primary flex-1 max-w-xs"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: autoDistribute,
					disabled: contributeGoal.isPending || capacity <= 0 || unfinished.length === 0,
					title: capacity > 0 ? `Split ${currency(capacity)} across ${unfinished.length} goal(s)` : "No spare capacity this month",
					className: "inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-muted border border-border text-xs font-semibold hover:bg-muted/70 transition-colors disabled:opacity-50",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "size-3.5" }),
						" Auto-distribute ",
						capacity > 0 && `(${currency(capacity, { compact: true })})`
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					filtered.length === 0 && goals.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-8 text-center border border-dashed border-border rounded-xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-8 mx-auto mb-2 text-muted-foreground" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: "No goals match"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Try a different category or search term."
							})
						]
					}),
					goals.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-12 text-center border border-dashed border-border rounded-xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, { className: "size-10 mx-auto mb-3 text-muted-foreground" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: "No goals yet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground mb-4",
								children: "Set your first savings goal to start tracking progress toward what matters."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setShowTemplates(true),
									className: "inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), " Browse templates"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: openNew,
									className: "inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), " Custom goal"]
								})]
							})
						]
					}),
					filtered.map((g) => {
						const pct = g.target > 0 ? Math.round(g.saved / g.target * 100) : 0;
						const remaining = g.target - g.saved;
						const monthsLeft = Math.max(1, Math.ceil((+new Date(g.deadline) - Date.now()) / (1e3 * 60 * 60 * 24 * 30)));
						const needed = Math.round(remaining / monthsLeft);
						const completed = g.saved >= g.target;
						const cat = detectCategory(g.name);
						const catCls = categoryColor[cat] ?? "bg-muted text-muted-foreground";
						const isDetail = showDetail === g.id;
						const contribVal = contribAmount[g.id] ?? "";
						const milestones = [
							25,
							50,
							75,
							100
						];
						const overdue = !completed && +new Date(g.deadline) < Date.now();
						const contribHistory = g.saved > 0 ? [
							{
								date: (/* @__PURE__ */ new Date(Date.now() - 90 * 864e5)).toLocaleDateString(),
								amount: Math.round(g.saved * .3)
							},
							{
								date: (/* @__PURE__ */ new Date(Date.now() - 60 * 864e5)).toLocaleDateString(),
								amount: Math.round(g.saved * .25)
							},
							{
								date: (/* @__PURE__ */ new Date(Date.now() - 30 * 864e5)).toLocaleDateString(),
								amount: Math.round(g.saved * .25)
							},
							{
								date: (/* @__PURE__ */ new Date()).toLocaleDateString(),
								amount: Math.round(g.saved * .2)
							}
						] : [];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: cn("bg-card border border-border rounded-xl transition-all", completed ? "ring-1 ring-success/30" : ""),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: cn("size-11 rounded-xl grid place-items-center text-xl", completed ? "bg-success/20" : "bg-muted"),
												children: completed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-5 text-success" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.emoji || getIcon(g.name) })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex-1 min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2 flex-wrap mb-0.5",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "font-semibold",
															children: g.name
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ring-1", catCls),
															children: cat
														}),
														completed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "px-1.5 py-0.5 rounded text-[10px] font-semibold bg-success/10 text-success",
															children: "Done!"
														}),
														overdue && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "inline-flex items-center gap-1 text-[10px] text-destructive",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "size-3" }), " Overdue"]
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-3 mt-2 text-xs text-muted-foreground flex-wrap",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
															currency(g.saved),
															" of ",
															currency(g.target)
														] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Deadline: ", new Date(g.deadline).toLocaleDateString()] }),
														!completed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-primary font-semibold",
															children: [currency(needed), "/mo needed"]
														})
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-right shrink-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-2xl font-bold font-display tabular-nums",
													children: [pct, "%"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[11px] text-muted-foreground",
													children: [monthsLeft, "mo left"]
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative mt-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-2.5 bg-muted rounded-full overflow-hidden",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: cn("h-full rounded-full transition-all duration-1000", completed ? "bg-success" : "gradient-primary"),
												style: { width: `${Math.min(100, pct)}%` }
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex justify-between mt-1 px-0.5",
											children: milestones.map((m) => {
												const reached = pct >= m;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: cn("flex flex-col items-center", reached ? "text-primary" : "text-muted-foreground"),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: cn("size-2 rounded-full border-2 -mt-4", reached ? "bg-primary border-primary" : "bg-muted border-border") }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-[9px]",
														children: [m, "%"]
													})]
												}, m);
											})
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 mt-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => setShowDetail(isDetail ? null : g.id),
												className: "flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors",
												children: isDetail ? "Less" : "Details"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1" }),
											!completed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													value: contribVal,
													onChange: (e) => setContribAmount({
														...contribAmount,
														[g.id]: e.target.value
													}),
													placeholder: currency(needed),
													type: "number",
													className: "w-20 h-8 px-2 rounded-lg bg-muted border border-border text-[11px] outline-none focus:border-primary"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => {
														const amt = parseFloat(contribVal);
														if (isNaN(amt) || amt <= 0) {
															toast.error("Enter a valid amount");
															return;
														}
														contribute(g.id, amt);
														setContribAmount({
															...contribAmount,
															[g.id]: ""
														});
													},
													disabled: contributeGoal.isPending || !contribVal,
													className: "h-8 px-3 rounded-lg bg-primary text-primary-foreground text-[11px] font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3" }), " Add"]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => openEdit(g),
												className: "size-8 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "size-3.5" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => remove(g.id),
												className: "size-8 rounded-lg hover:bg-destructive/10 grid place-items-center text-muted-foreground hover:text-destructive",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" })
											})
										]
									})
								]
							}), isDetail && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border-t border-border px-5 py-4 space-y-4 bg-muted/20 rounded-b-xl",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 sm:grid-cols-4 gap-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-3 rounded-lg bg-muted/50 border border-border",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] uppercase text-muted-foreground font-semibold",
													children: "Saved"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-lg font-bold mt-0.5",
													children: currency(g.saved)
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-3 rounded-lg bg-muted/50 border border-border",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] uppercase text-muted-foreground font-semibold",
													children: "Remaining"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-lg font-bold mt-0.5",
													children: currency(remaining)
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-3 rounded-lg bg-muted/50 border border-border",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] uppercase text-muted-foreground font-semibold",
													children: "Monthly needed"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-lg font-bold mt-0.5",
													children: currency(needed)
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: cn("p-3 rounded-lg border", completed ? "bg-success/5 border-success/20" : "bg-muted/50 border-border"),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] uppercase text-muted-foreground font-semibold",
													children: "Status"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-lg font-bold mt-0.5 capitalize",
													children: completed ? "Complete" : overdue ? "Overdue" : "In progress"
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Timer, { className: "size-3" }), " Timeline projection"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-center gap-1 h-8",
										children: Array.from({ length: Math.max(12, monthsLeft) }, (_, i) => {
											Math.min(100, (i + 1) / Math.max(monthsLeft, 12) * 100);
											const isPast = i < Math.floor((Date.now() - (+new Date(g.deadline) - monthsLeft * 30 * 864e5)) / (30 * 864e5));
											const withinTarget = g.saved + needed * (i + 1) >= g.target;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex-1 flex flex-col items-center gap-0.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: cn("w-full h-1.5 rounded-full transition-all", isPast ? "bg-primary/40" : withinTarget ? "bg-success/40" : "bg-muted") }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[7px] text-muted-foreground",
													children: ["M", i + 1]
												})]
											}, i);
										})
									})] }),
									contribHistory.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2",
										children: "Contribution history"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-1",
										children: contribHistory.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between px-3 py-2 rounded-lg bg-muted/50 border border-border text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-muted-foreground",
												children: h.date
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-semibold text-success",
												children: ["+", currency(h.amount)]
											})]
										}, i))
									})] }),
									!completed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-muted-foreground bg-muted/30 rounded-lg p-3 flex items-start gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { className: "size-3.5 text-primary shrink-0 mt-0.5" }), capacity >= needed ? `You have enough monthly capacity (${currency(capacity)}) to reach this goal on time.${needed > 0 ? ` Transfer ${currency(needed)}/mo to stay on track.` : ""}` : `You'd need ${currency(needed)}/mo but only have ${currency(capacity)} available. Consider extending the deadline or increasing income.`]
									})
								]
							})]
						}, g.id);
					})
				]
			}),
			showForm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4",
				onClick: closeForm,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md bg-card border border-border rounded-2xl p-6 shadow-xl",
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold font-display",
							children: editId ? "Edit goal" : "New savings goal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: closeForm,
							className: "size-8 rounded-lg hover:bg-muted grid place-items-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold uppercase tracking-widest text-muted-foreground",
								children: "Name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								autoFocus: true,
								value: form.name,
								onChange: (e) => setForm((f) => ({
									...f,
									name: e.target.value,
									category: detectCategory(e.target.value),
									emoji: getIcon(e.target.value)
								})),
								placeholder: "Emergency Fund",
								className: "mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm focus:border-primary focus:outline-none"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold uppercase tracking-widest text-muted-foreground",
									children: "Target ($)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: form.target,
									onChange: (e) => setForm((f) => ({
										...f,
										target: e.target.value
									})),
									placeholder: "10000",
									type: "number",
									className: "mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm focus:border-primary focus:outline-none"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold uppercase tracking-widest text-muted-foreground",
									children: "Deadline"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: form.deadline,
									onChange: (e) => setForm((f) => ({
										...f,
										deadline: e.target.value
									})),
									type: "date",
									className: "mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm focus:border-primary focus:outline-none"
								})] })]
							}),
							form.name && form.target && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-3 py-2 rounded-lg bg-muted/50 border border-border text-xs text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "size-3 inline mr-1" }),
									"Need ",
									currency(monthlyTarget(parseFloat(form.target), form.deadline)),
									"/mo to reach ",
									currency(parseFloat(form.target)),
									" by ",
									new Date(form.deadline).toLocaleDateString(),
									capacity > 0 && ` · Capacity: ${currency(capacity)}/mo`
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: save,
								disabled: !form.name || !form.target || !form.deadline,
								className: "w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50",
								children: editId ? "Save changes" : "Create goal"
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
							children: "Goal templates"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Pre-built goals with smart defaults — customize before adding"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setShowTemplates(false),
							className: "size-8 rounded-lg hover:bg-muted grid place-items-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid sm:grid-cols-2 gap-3",
						children: TEMPLATES.map((t) => {
							const Icon = CATEGORIES.find((c) => c.key === t.category).icon;
							const monthly = monthlyTarget(t.target, new Date(Date.now() + t.months * 30 * 864e5).toISOString());
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => applyTemplate(t),
								className: "p-4 rounded-xl border border-border bg-muted/30 text-left transition-all hover:border-primary/50 hover:bg-muted/50",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "size-10 rounded-xl bg-primary/10 text-primary grid place-items-center shrink-0 text-lg",
											children: t.emoji
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-semibold text-sm",
													children: t.name
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-muted-foreground mt-0.5",
													children: t.description
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2 mt-2 flex-wrap",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ring-1 bg-primary/10 text-primary ring-primary/20",
															children: currency(t.target)
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-accent/10 text-accent-foreground",
															children: [currency(monthly), "/mo"]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-muted text-muted-foreground",
															children: [t.months, "mo"]
														})
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4 text-muted-foreground shrink-0 mt-1" })
									]
								})
							}, t.name);
						})
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {})
		]
	});
}
//#endregion
export { Goals as component };
