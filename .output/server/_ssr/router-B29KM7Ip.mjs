import { i as __toESM } from "../_runtime.mjs";
import { _ as useNavigate, c as HeadContent, d as createRouter, f as Outlet, g as Link, h as createRootRouteWithContext, l as useRouterState, m as createFileRoute, p as lazyRouteComponent, s as Scripts, v as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { a as hydratePrefs, c as setPref, l as systemPrefersDark, u as usePrefs } from "./prefs-Tipdh1SP.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { r as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { C as useRemoteNotifications, l as useDataSource } from "./data-service-DDW9E8Qu.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { $ as Menu, A as Search, At as ChevronDown, Bt as Bot, D as Settings, F as Receipt, J as Moon, Pt as ChartColumn, S as Sparkles, St as CreditCard, T as Shield, Vt as Bell, X as Mic, Z as MicOff, b as Sun, gt as FileText, l as User, n as X, nt as LogOut, o as Wallet, ot as LayoutDashboard, r as Workflow, s as VolumeX, v as Target, wt as Command } from "../_libs/lucide-react.mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
import { s as useVoice, t as Route$27 } from "./assistant-BxgS8bh4.mjs";
import { r as signOut, t as getSession } from "./session-K2nOIGuB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-B29KM7Ip.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-CFUbD-Sq.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const message = error instanceof Response ? `Response ${error.status}${error.url ? ` at ${error.url}` : ""}` : error instanceof Error ? error.message : String(error);
	window.__lovableReportRuntimeError?.({
		message,
		stack: error instanceof Error ? error.stack : void 0,
		filename: window.location.pathname
	});
}
var NAV = [
	{
		id: "dashboard",
		label: "Dashboard",
		icon: LayoutDashboard,
		to: "/dashboard"
	},
	{
		id: "accounts",
		label: "Accounts",
		icon: Wallet,
		items: [{
			to: "/accounts",
			label: "All Accounts"
		}, {
			to: "/balances",
			label: "Balances"
		}]
	},
	{
		id: "tx",
		label: "Transactions",
		icon: Receipt,
		items: [
			{
				to: "/transactions",
				label: "History"
			},
			{
				to: "/categories",
				label: "Categories"
			},
			{
				to: "/search",
				label: "Search"
			}
		]
	},
	{
		id: "analytics",
		label: "Analytics",
		icon: ChartColumn,
		items: [
			{
				to: "/spending",
				label: "Spending Analysis"
			},
			{
				to: "/income",
				label: "Income vs Expense"
			},
			{
				to: "/cashflow",
				label: "Cash Flow"
			},
			{
				to: "/health",
				label: "Financial Health"
			}
		]
	},
	{
		id: "ai",
		label: "AI Assistant",
		icon: Bot,
		items: [
			{
				to: "/assistant",
				label: "Chat"
			},
			{
				to: "/insights",
				label: "Insights"
			},
			{
				to: "/recommendations",
				label: "Recommendations"
			}
		]
	},
	{
		id: "budget",
		label: "Budget & Savings",
		icon: Target,
		items: [{
			to: "/budget",
			label: "Budget Planner"
		}, {
			to: "/goals",
			label: "Savings Goals"
		}]
	},
	{
		id: "flows",
		label: "Smart Workflows",
		icon: Workflow,
		items: [{
			to: "/smart-workflows",
			label: "Automation"
		}, {
			to: "/rules",
			label: "Rules"
		}]
	},
	{
		id: "payments",
		label: "Payments",
		icon: CreditCard,
		to: "/payments"
	},
	{
		id: "fraud",
		label: "Fraud Detection",
		icon: Shield,
		to: "/fraud"
	},
	{
		id: "notif",
		label: "Notifications",
		icon: Bell,
		to: "/notifications"
	},
	{
		id: "reports",
		label: "Reports",
		icon: FileText,
		to: "/reports"
	},
	{
		id: "profile",
		label: "Profile",
		icon: User,
		to: "/profile"
	},
	{
		id: "settings",
		label: "Settings",
		icon: Settings,
		to: "/settings"
	},
	{
		id: "setup",
		label: "Setup",
		icon: Settings,
		to: "/setup"
	}
];
function isActive(pathname, item) {
	const to = "to" in item ? item.to : void 0;
	if (to && pathname === to) return true;
	if ("items" in item && item.items) return item.items.some((i) => pathname === i.to);
	return false;
}
/**
* Global voice control. Lives in the shell so "open my transactions" or "what's my
* net worth" works from any page, not just the assistant. Anything it can't handle
* locally is handed to the assistant page, which has the full agent.
*/
function VoiceButton() {
	const navigate = useNavigate();
	const voice = useVoice({ onFallback: (transcript) => {
		navigate({
			to: "/assistant",
			search: { q: transcript }
		});
	} });
	if (!voice.supported) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-1",
		children: [
			(voice.listening || voice.speaking) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "hidden md:inline text-[10px] text-muted-foreground max-w-[180px] truncate",
				children: voice.listening ? voice.interim || "Listening…" : "Speaking…"
			}),
			voice.speaking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: voice.silence,
				className: "size-9 rounded-lg grid place-items-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors",
				"aria-label": "Stop speaking",
				title: "Stop speaking",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "size-4" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: voice.toggle,
				"aria-label": voice.listening ? "Stop listening" : "Voice command",
				"aria-pressed": voice.listening,
				title: voice.listening ? "Stop listening" : "Voice command — try “open my transactions”",
				className: cn("size-9 rounded-lg grid place-items-center transition-all", voice.listening ? "bg-destructive text-destructive-foreground animate-pulse" : "text-muted-foreground hover:text-foreground hover:bg-muted"),
				children: voice.listening ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicOff, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "size-4" })
			})
		]
	});
}
/** Says whether the numbers on screen came from the bank or from sample data. */
function DataSourceBadge() {
	const { isLive, accountCount, transactionCount, fetchedAt, error, scoredBy } = useDataSource();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		title: isLive ? `Live OBIE data · ${accountCount} accounts · ${transactionCount} transactions${fetchedAt ? ` · fetched ${new Date(fetchedAt).toLocaleTimeString()}` : ""}${scoredBy === "python" ? " · risk scored by Python engine" : ""}` : `Sample data${error ? ` — bank unreachable: ${error}` : ""}`,
		className: "hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border " + (isLive ? "bg-success/10 text-success border-success/20" : "bg-accent/10 text-accent-foreground border-accent/20"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-1.5 rounded-full " + (isLive ? "bg-success animate-pulse" : "bg-accent") }), isLive ? `Live · ${accountCount} accts` : "Sample data"]
	});
}
function AppShell({ children }) {
	const pathname = useRouterState({ select: (r) => r.location.pathname });
	const navigate = useNavigate();
	const [mobileOpen, setMobileOpen] = (0, import_react.useState)(false);
	const [notifOpen, setNotifOpen] = (0, import_react.useState)(false);
	const prefs = usePrefs();
	const dark = prefs.theme === "dark" || prefs.theme === "system" && systemPrefersDark();
	const session = getSession();
	const initials = (session?.name ?? "JD").split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();
	const { data: remoteNotifs = [] } = useRemoteNotifications();
	const unreadCount = remoteNotifs.filter((n) => !n.read).length;
	const [openGroups, setOpenGroups] = (0, import_react.useState)(() => {
		const init = {};
		for (const g of NAV) if (g.items && g.items.some((i) => pathname === i.to)) init[g.id] = true;
		return init;
	});
	function handleSignOut() {
		signOut();
		navigate({ to: "/login" });
	}
	(0, import_react.useEffect)(() => {
		setMobileOpen(false);
		setNotifOpen(false);
	}, [pathname]);
	(0, import_react.useEffect)(() => {
		if (mobileOpen) {
			document.body.style.overflow = "hidden";
			return () => {
				document.body.style.overflow = "";
			};
		}
	}, [mobileOpen]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen flex w-full bg-background text-foreground",
		children: [
			mobileOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden animate-fade-in",
				onClick: () => setMobileOpen(false)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "fixed md:sticky top-0 left-0 z-50 h-screen flex flex-col shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform duration-300 ease-out w-[280px] " + (mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "h-16 flex items-center gap-3 px-5 border-b border-sidebar-border shrink-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "size-9 rounded-xl gradient-primary grid place-items-center shadow-glow shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Command, {
									className: "size-4 text-primary-foreground",
									strokeWidth: 2.25
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-sm font-bold font-display tracking-tight leading-none truncate",
									children: ["SOICA ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-primary",
										children: "finOS"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-widest text-muted-foreground mt-1",
									children: "v1.0 · Live"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setMobileOpen(false),
								className: "md:hidden size-8 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground",
								"aria-label": "Close menu",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "flex-1 px-3 py-4 space-y-1 overflow-y-auto overscroll-contain",
						children: NAV.map((g) => {
							const Icon = g.icon;
							const active = isActive(pathname, g);
							if (g.to) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: g.to,
								className: "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all " + (active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
										className: "size-[18px] shrink-0",
										strokeWidth: active ? 2.25 : 1.75
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: g.label
									}),
									active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ml-auto size-1.5 rounded-full bg-primary animate-pulse-ring" })
								]
							}, g.id);
							const open = openGroups[g.id] ?? false;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setOpenGroups((o) => ({
									...o,
									[g.id]: !o[g.id]
								})),
								className: "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all " + (active ? "text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted"),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
										className: "size-[18px] shrink-0",
										strokeWidth: active ? 2.25 : 1.75
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate flex-1 text-left",
										children: g.label
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "size-4 transition-transform " + (open ? "rotate-180" : "") })
								]
							}), open && g.items && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "ml-4 mt-1 mb-1 pl-4 border-l border-border space-y-0.5",
								children: g.items.map((item) => {
									const iactive = pathname === item.to;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: item.to,
										className: "block px-3 py-1.5 rounded-md text-xs font-medium transition-colors " + (iactive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"),
										children: item.label
									}, item.to);
								})
							})] }, g.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 border-t border-sidebar-border space-y-2 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-xl bg-muted/60 border border-border",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 mb-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3.5 text-accent shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold truncate",
									children: session?.name ?? "Guest"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground truncate",
								children: session?.email ?? "Not signed in"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: handleSignOut,
							className: "w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors",
							"aria-label": "Sign out",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sign out" })]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 flex flex-col min-w-0 w-full",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "h-16 shrink-0 border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-30 flex items-center gap-2 sm:gap-3 px-3 sm:px-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setMobileOpen(true),
							className: "md:hidden size-9 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground hover:text-foreground transition-colors shrink-0",
							"aria-label": "Open menu",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "size-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1 min-w-0 max-w-md",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/search",
								className: "block w-full h-9 pl-9 pr-3 rounded-lg bg-muted/60 border border-transparent hover:border-border text-sm text-muted-foreground flex items-center",
								children: "Search transactions, merchants, categories…"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ml-auto flex items-center gap-1 sm:gap-2 shrink-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataSourceBadge, {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoiceButton, {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setPref("theme", dark ? "light" : "dark"),
									className: "size-9 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground hover:text-foreground transition-colors",
									"aria-label": dark ? "Switch to light theme" : "Switch to dark theme",
									title: `Theme: ${prefs.theme}`,
									children: dark ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, { className: "size-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => setNotifOpen((o) => !o),
										className: "size-9 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground hover:text-foreground transition-colors relative",
										"aria-label": "Notifications",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "size-4" }), unreadCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold grid place-items-center",
											children: unreadCount
										})]
									}), notifOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "absolute right-0 mt-2 w-80 bg-card border border-border rounded-xl shadow-lg overflow-hidden animate-fade-in-up z-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "px-4 py-3 border-b border-border flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold",
												children: "Notifications"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/notifications",
												className: "text-xs text-primary hover:underline",
												children: "View all"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "max-h-96 overflow-y-auto",
											children: remoteNotifs.slice(0, 5).map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "px-4 py-3 border-b border-border last:border-0 hover:bg-muted/50",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-start gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mt-1 size-2 rounded-full shrink-0 " + (n.kind === "danger" ? "bg-destructive" : n.kind === "warn" ? "bg-accent" : n.kind === "success" ? "bg-primary" : "bg-muted-foreground") }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex-1 min-w-0",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-xs font-semibold truncate",
																children: n.title
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-[11px] text-muted-foreground line-clamp-2",
																children: n.body
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-[10px] text-muted-foreground mt-1",
																children: n.time
															})
														]
													})]
												})
											}, n.id))
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/profile",
									className: "ml-1 flex items-center gap-2 pl-2 sm:pl-3 border-l border-border group",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "size-8 rounded-full gradient-primary grid place-items-center text-primary-foreground text-xs font-bold shrink-0",
										children: initials
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "hidden xl:block text-xs leading-tight text-left",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold group-hover:text-primary transition-colors",
											children: session?.name ?? "Guest"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-muted-foreground truncate max-w-[140px]",
											children: session?.email ?? "Sign in"
										})]
									})]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "flex-1 overflow-y-auto animate-fade-in-up",
					children
				}, pathname)]
			})
		]
	});
}
var Toaster$1 = ({ ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$26 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1, viewport-fit=cover"
			},
			{ title: "SOICA finOS — AI Financial Operating System" },
			{
				name: "description",
				content: "SOICA finOS is an AI CFO, fraud shield, and financial simulator running as one system across every bank account your business owns."
			},
			{
				name: "author",
				content: "SOICA"
			},
			{
				name: "theme-color",
				content: "#0099cc"
			},
			{
				name: "apple-mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-status-bar-style",
				content: "black-translucent"
			},
			{
				name: "apple-mobile-web-app-title",
				content: "finOS"
			},
			{
				name: "mobile-web-app-capable",
				content: "yes"
			},
			{
				property: "og:title",
				content: "SOICA finOS — AI Financial Operating System"
			},
			{
				property: "og:description",
				content: "AI CFO, ScamShield fraud scoring, Financial Twin simulator, and a Copilot — one command center for your business finances."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/icon-512.png"
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
			},
			{
				rel: "icon",
				href: "/favicon.ico",
				type: "image/x-icon"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$26.useRouteContext();
	(0, import_react.useEffect)(() => {
		hydratePrefs();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QueryClientProvider, {
		client: queryClient,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppRouter, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, {
				position: "bottom-right",
				richColors: true,
				closeButton: true
			}),
			false
		]
	});
}
var PUBLIC_ROUTES = ["/", "/login"];
function AppRouter() {
	const pathname = useRouterState({ select: (r) => r.location.pathname });
	const navigate = useNavigate();
	const isPublic = PUBLIC_ROUTES.includes(pathname);
	const [checked, setChecked] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (isPublic) {
			setChecked(true);
			return;
		}
		if (!getSession()) navigate({ to: "/login" });
		else setChecked(true);
	}, [
		pathname,
		isPublic,
		navigate
	]);
	if (isPublic) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {});
	if (!checked) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen grid place-items-center bg-background",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "size-10 rounded-full border-2 border-primary border-t-transparent animate-spin" })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) });
}
var $$splitComponentImporter$25 = () => import("./routes-BvSAn3y-.mjs");
var Route$25 = createFileRoute("/")({
	head: () => ({ meta: [
		{ title: "SOICA finOS — The AI Financial Operating System for SMBs" },
		{
			name: "description",
			content: "One command center for cash, fraud protection, forecasting, and AI-powered financial coaching. Sign in to explore your live dashboard."
		},
		{
			property: "og:title",
			content: "SOICA finOS — The AI Financial Operating System"
		},
		{
			property: "og:description",
			content: "AI CFO, ScamShield fraud scoring, Financial Twin simulator, and Copilot — one system across every account."
		},
		{
			property: "og:type",
			content: "website"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$25, "component")
});
var $$splitComponentImporter$24 = () => import("./accounts-Mom4a0SK.mjs");
var Route$24 = createFileRoute("/accounts")({
	head: () => ({ meta: [
		{ title: "Accounts · SOICA finOS" },
		{
			name: "description",
			content: "All your accounts — checking, savings, credit, loans, investments."
		},
		{
			property: "og:title",
			content: "Accounts · SOICA finOS"
		},
		{
			property: "og:description",
			content: "Multi-bank view of your entire financial life."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$24, "component")
});
var $$splitComponentImporter$23 = () => import("./automation-Dg2Cpp1h.mjs");
var Route$23 = createFileRoute("/automation")({
	head: () => ({ meta: [
		{ title: "Automation · SOICA finOS" },
		{
			name: "description",
			content: "Automate money moves — bills, savings, investments, and alerts."
		},
		{
			property: "og:title",
			content: "Automation · SOICA finOS"
		},
		{
			property: "og:description",
			content: "Advanced workflow engine with conditions, schedules, testing, and execution logs."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$23, "component")
});
var $$splitComponentImporter$22 = () => import("./balances-Di8NHjq6.mjs");
var Route$22 = createFileRoute("/balances")({
	head: () => ({ meta: [
		{ title: "Balances · SOICA finOS" },
		{
			name: "description",
			content: "Live balances across every linked account."
		},
		{
			property: "og:title",
			content: "Balances · SOICA finOS"
		},
		{
			property: "og:description",
			content: "Assets, liabilities, and net worth in real time."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$22, "component")
});
var $$splitComponentImporter$21 = () => import("./budget-CCIlag4K.mjs");
var Route$21 = createFileRoute("/budget")({
	head: () => ({ meta: [
		{ title: "Budget Planner · SOICA finOS" },
		{
			name: "description",
			content: "AI-created budgets, tracked live against real spending."
		},
		{
			property: "og:title",
			content: "Budget Planner · SOICA finOS"
		},
		{
			property: "og:description",
			content: "Set, track and adjust category budgets."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$21, "component")
});
var $$splitComponentImporter$20 = () => import("./cashflow-CsNkCSWU.mjs");
var Route$20 = createFileRoute("/cashflow")({
	head: () => ({ meta: [
		{ title: "Cash Flow · SOICA finOS" },
		{
			name: "description",
			content: "AI-projected cash flow with what-if scenarios."
		},
		{
			property: "og:title",
			content: "Cash Flow · SOICA finOS"
		},
		{
			property: "og:description",
			content: "Forecast your balance 6 months ahead."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$20, "component")
});
var $$splitComponentImporter$19 = () => import("./categories-DQ5B7nf5.mjs");
var Route$19 = createFileRoute("/categories")({
	head: () => ({ meta: [
		{ title: "Categories · SOICA finOS" },
		{
			name: "description",
			content: "Auto-categorized spend across every merchant."
		},
		{
			property: "og:title",
			content: "Categories · SOICA finOS"
		},
		{
			property: "og:description",
			content: "AI-driven categorization of every dollar you spend."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$19, "component")
});
var $$splitComponentImporter$18 = () => import("./dashboard-r4WsMBqC.mjs");
var Route$18 = createFileRoute("/dashboard")({
	head: () => ({ meta: [{ title: "Dashboard · SOICA finOS" }, {
		name: "description",
		content: "Live financial command center with real-time market-style data."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$18, "component")
});
var $$splitComponentImporter$17 = () => import("./fraud-ChFoaPBu.mjs");
var Route$17 = createFileRoute("/fraud")({
	head: () => ({ meta: [{ title: "Fraud Detection · SOICA finOS" }, {
		name: "description",
		content: "ML-powered fraud detection with adaptive anomaly scoring."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$17, "component")
});
var $$splitComponentImporter$16 = () => import("./goals-FHNXi_ks.mjs");
var Route$16 = createFileRoute("/goals")({
	head: () => ({ meta: [
		{ title: "Savings Goals · SOICA finOS" },
		{
			name: "description",
			content: "Track, automate, and optimize progress toward every financial goal."
		},
		{
			property: "og:title",
			content: "Savings Goals · SOICA finOS"
		},
		{
			property: "og:description",
			content: "Smart goal engine with timelines, auto-distribution, milestones, and AI pacing."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$16, "component")
});
var $$splitComponentImporter$15 = () => import("./health-5GUF48Zg.mjs");
var Route$15 = createFileRoute("/health")({
	head: () => ({ meta: [
		{ title: "Financial Health · SOICA finOS" },
		{
			name: "description",
			content: "Your 0–100 financial wellness score with AI suggestions."
		},
		{
			property: "og:title",
			content: "Financial Health · SOICA finOS"
		},
		{
			property: "og:description",
			content: "Track and improve savings rate, debt ratio, emergency fund."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$15, "component")
});
var $$splitComponentImporter$14 = () => import("./income-CEjW87Xv.mjs");
var Route$14 = createFileRoute("/income")({
	head: () => ({ meta: [
		{ title: "Income vs Expense · SOICA finOS" },
		{
			name: "description",
			content: "6-month income vs expense trend and savings rate."
		},
		{
			property: "og:title",
			content: "Income vs Expense · SOICA finOS"
		},
		{
			property: "og:description",
			content: "Track earnings, spend, and savings over time."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$14, "component")
});
var $$splitComponentImporter$13 = () => import("./insights-B2DgImPF.mjs");
var Route$13 = createFileRoute("/insights")({
	head: () => ({ meta: [
		{ title: "AI Insights · SOICA finOS" },
		{
			name: "description",
			content: "AI-generated insights on your spending patterns."
		},
		{
			property: "og:title",
			content: "AI Insights · SOICA finOS"
		},
		{
			property: "og:description",
			content: "Anomalies, subscriptions, and patterns AI found."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$13, "component")
});
var $$splitComponentImporter$12 = () => import("./login-DMUGy86c.mjs");
var Route$12 = createFileRoute("/login")({
	head: () => ({ meta: [
		{ title: "Sign in — SOICA finOS" },
		{
			name: "description",
			content: "Sign in to your SOICA finOS command center."
		},
		{
			property: "og:title",
			content: "Sign in — SOICA finOS"
		},
		{
			property: "og:description",
			content: "Access your AI financial operating system."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
var $$splitComponentImporter$11 = () => import("./notifications-B293PJeo.mjs");
var Route$11 = createFileRoute("/notifications")({
	head: () => ({ meta: [
		{ title: "Notifications · SOICA finOS" },
		{
			name: "description",
			content: "Every alert, in one feed."
		},
		{
			property: "og:title",
			content: "Notifications · SOICA finOS"
		},
		{
			property: "og:description",
			content: "Smart real-time alerts for your money."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
var $$splitComponentImporter$10 = () => import("./payments-gWzOqLgZ.mjs");
var Route$10 = createFileRoute("/payments")({
	head: () => ({ meta: [
		{ title: "Payments · SOICA finOS" },
		{
			name: "description",
			content: "Send money, pay bills, manage transfers."
		},
		{
			property: "og:title",
			content: "Payments · SOICA finOS"
		},
		{
			property: "og:description",
			content: "Secure UPI-style payments with PIN verification."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./profile-B8TxIgiy.mjs");
var Route$9 = createFileRoute("/profile")({
	head: () => ({ meta: [
		{ title: "Profile · SOICA finOS" },
		{
			name: "description",
			content: "Manage your identity and KYC details."
		},
		{
			property: "og:title",
			content: "Profile · SOICA finOS"
		},
		{
			property: "og:description",
			content: "Your profile, KYC, and linked institutions."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./recommendations-DMR0EdWC.mjs");
var Route$8 = createFileRoute("/recommendations")({
	head: () => ({ meta: [{ title: "Recommendations · SOICA finOS" }, {
		name: "description",
		content: "Personalized AI recommendations for your money."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./reports-CNagMkX4.mjs");
var Route$7 = createFileRoute("/reports")({
	head: () => ({ meta: [{ title: "Reports · SOICA finOS" }, {
		name: "description",
		content: "Reports generated from live bank transactions."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./rules-1lcWxJzR.mjs");
var Route$6 = createFileRoute("/rules")({
	head: () => ({ meta: [
		{ title: "Rules · SOICA finOS" },
		{
			name: "description",
			content: "Define intelligent rules for categorization, alerts, controls, and automation."
		},
		{
			property: "og:title",
			content: "Rules · SOICA finOS"
		},
		{
			property: "og:description",
			content: "IF-THEN money logic — advanced rule engine with conditions, testing, and prioritization."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./search-CGO0RtJ5.mjs");
var Route$5 = createFileRoute("/search")({
	head: () => ({ meta: [
		{ title: "Search · SOICA finOS" },
		{
			name: "description",
			content: "Natural search across every transaction."
		},
		{
			property: "og:title",
			content: "Search · SOICA finOS"
		},
		{
			property: "og:description",
			content: "Find any transaction, merchant, or category instantly."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./settings-DG_k7Nf8.mjs");
var Route$4 = createFileRoute("/settings")({
	head: () => ({ meta: [{ title: "Settings · SOICA finOS" }, {
		name: "description",
		content: "Preferences, security, notifications, integrations."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
/** Bound to the prefs store, so a choice survives navigation and reload. */
var $$splitComponentImporter$3 = () => import("./setup-U6D5aVR2.mjs");
var Route$3 = createFileRoute("/setup")({
	head: () => ({ meta: [{ title: "Setup · SOICA finOS" }, {
		name: "description",
		content: "Database setup and migration status."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./smart-workflows-01y_Km3A.mjs");
var Route$2 = createFileRoute("/smart-workflows")({
	head: () => ({ meta: [
		{ title: "Smart Workflows · SOICA finOS" },
		{
			name: "description",
			content: "Build and manage intelligent automated workflows with triggers, conditions, and actions."
		},
		{
			property: "og:title",
			content: "Smart Workflows · SOICA finOS"
		},
		{
			property: "og:description",
			content: "Visual workflow builder — automate your finances."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./spending-Oxd7-cqF.mjs");
var Route$1 = createFileRoute("/spending")({
	head: () => ({ meta: [{ title: "Spending Analysis · SOICA finOS" }, {
		name: "description",
		content: "Deep AI analysis with ML-powered category predictions."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./transactions-DCvSCL8a.mjs");
var Route = createFileRoute("/transactions")({
	head: () => ({ meta: [
		{ title: "Transactions · SOICA finOS" },
		{
			name: "description",
			content: "Full transaction history across every linked account."
		},
		{
			property: "og:title",
			content: "Transactions · SOICA finOS"
		},
		{
			property: "og:description",
			content: "Search, filter, send money — every move on your money."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var rootRouteChildren = {
	IndexRoute: Route$25.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$26
	}),
	AccountsRoute: Route$24.update({
		id: "/accounts",
		path: "/accounts",
		getParentRoute: () => Route$26
	}),
	AssistantRoute: Route$27.update({
		id: "/assistant",
		path: "/assistant",
		getParentRoute: () => Route$26
	}),
	AutomationRoute: Route$23.update({
		id: "/automation",
		path: "/automation",
		getParentRoute: () => Route$26
	}),
	BalancesRoute: Route$22.update({
		id: "/balances",
		path: "/balances",
		getParentRoute: () => Route$26
	}),
	BudgetRoute: Route$21.update({
		id: "/budget",
		path: "/budget",
		getParentRoute: () => Route$26
	}),
	CashflowRoute: Route$20.update({
		id: "/cashflow",
		path: "/cashflow",
		getParentRoute: () => Route$26
	}),
	CategoriesRoute: Route$19.update({
		id: "/categories",
		path: "/categories",
		getParentRoute: () => Route$26
	}),
	DashboardRoute: Route$18.update({
		id: "/dashboard",
		path: "/dashboard",
		getParentRoute: () => Route$26
	}),
	FraudRoute: Route$17.update({
		id: "/fraud",
		path: "/fraud",
		getParentRoute: () => Route$26
	}),
	GoalsRoute: Route$16.update({
		id: "/goals",
		path: "/goals",
		getParentRoute: () => Route$26
	}),
	HealthRoute: Route$15.update({
		id: "/health",
		path: "/health",
		getParentRoute: () => Route$26
	}),
	IncomeRoute: Route$14.update({
		id: "/income",
		path: "/income",
		getParentRoute: () => Route$26
	}),
	InsightsRoute: Route$13.update({
		id: "/insights",
		path: "/insights",
		getParentRoute: () => Route$26
	}),
	LoginRoute: Route$12.update({
		id: "/login",
		path: "/login",
		getParentRoute: () => Route$26
	}),
	NotificationsRoute: Route$11.update({
		id: "/notifications",
		path: "/notifications",
		getParentRoute: () => Route$26
	}),
	PaymentsRoute: Route$10.update({
		id: "/payments",
		path: "/payments",
		getParentRoute: () => Route$26
	}),
	ProfileRoute: Route$9.update({
		id: "/profile",
		path: "/profile",
		getParentRoute: () => Route$26
	}),
	RecommendationsRoute: Route$8.update({
		id: "/recommendations",
		path: "/recommendations",
		getParentRoute: () => Route$26
	}),
	ReportsRoute: Route$7.update({
		id: "/reports",
		path: "/reports",
		getParentRoute: () => Route$26
	}),
	RulesRoute: Route$6.update({
		id: "/rules",
		path: "/rules",
		getParentRoute: () => Route$26
	}),
	SearchRoute: Route$5.update({
		id: "/search",
		path: "/search",
		getParentRoute: () => Route$26
	}),
	SettingsRoute: Route$4.update({
		id: "/settings",
		path: "/settings",
		getParentRoute: () => Route$26
	}),
	SetupRoute: Route$3.update({
		id: "/setup",
		path: "/setup",
		getParentRoute: () => Route$26
	}),
	SmartWorkflowsRoute: Route$2.update({
		id: "/smart-workflows",
		path: "/smart-workflows",
		getParentRoute: () => Route$26
	}),
	SpendingRoute: Route$1.update({
		id: "/spending",
		path: "/spending",
		getParentRoute: () => Route$26
	}),
	TransactionsRoute: Route.update({
		id: "/transactions",
		path: "/transactions",
		getParentRoute: () => Route$26
	})
};
var routeTree = Route$26._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	return createRouter({
		routeTree,
		context: { queryClient: new QueryClient() },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter };
