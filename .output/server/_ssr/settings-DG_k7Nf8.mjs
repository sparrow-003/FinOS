import { c as setPref, n as LANGUAGES, s as resetPrefs, t as CURRENCIES, u as usePrefs } from "./prefs-Tipdh1SP.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { r as useAccounts, t as SNAPSHOT_QK } from "./data-service-DDW9E8Qu.mjs";
import { r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { Dt as CircleCheck, Et as CircleX, Jt as ArrowLeftRight, K as Palette, L as Plus, M as RotateCcw, P as RefreshCw, T as Shield, Vt as Bell, bt as DollarSign, ft as History, it as LoaderCircle, xt as Database } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { c as useConfirm } from "./use-confirm-CC_7hGHf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings-DG_k7Nf8.js
var import_jsx_runtime = require_jsx_runtime();
/** Bound to the prefs store, so a choice survives navigation and reload. */
function Toggle({ pref, disabled }) {
	const prefs = usePrefs();
	const on = Boolean(prefs[pref]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		role: "switch",
		"aria-checked": on,
		disabled,
		onClick: () => setPref(pref, !on),
		className: "relative w-11 h-6 rounded-full transition-colors disabled:opacity-40 " + (on ? "bg-primary" : "bg-muted"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute top-0.5 size-5 rounded-full bg-white transition-transform " + (on ? "translate-x-5" : "translate-x-0.5") })
	});
}
function Choice({ pref, options }) {
	const prefs = usePrefs();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
		value: String(prefs[pref]),
		onChange: (e) => setPref(pref, e.target.value),
		className: "h-9 px-3 rounded-lg bg-muted border border-border text-sm",
		children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
			value: o.value,
			children: o.label
		}, o.value))
	});
}
function Group({ icon: Icon, title, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-6 bg-card border border-border rounded-xl shadow-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3 mb-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "size-9 rounded-lg bg-primary/10 text-primary grid place-items-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-bold font-display",
				children: title
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "divide-y divide-border",
			children
		})]
	});
}
function Row({ label, desc, control }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "py-3 flex items-center justify-between gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: desc
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "shrink-0",
			children: control
		})]
	});
}
function Settings() {
	const prefs = usePrefs();
	const { confirm, ConfirmDialog } = useConfirm();
	const { data: connStatus, isLoading: connLoading, refetch: refetchConn } = useQuery({
		queryKey: ["bank-connection"],
		queryFn: async () => {
			const { testBankConnection } = await import("./bank.functions-C5f18jU3.mjs").then((n) => n.t).then((n) => n.t);
			return testBankConnection();
		},
		staleTime: 1e4
	});
	const qc = useQueryClient();
	const { data: accounts = [] } = useAccounts();
	const createAccountMut = useMutation({
		mutationFn: async () => {
			const { linkBankAccount } = await import("./bank.functions-C5f18jU3.mjs").then((n) => n.t).then((n) => n.t);
			return linkBankAccount({ data: { nickname: "finOS Test Account" } });
		},
		onSuccess: (acct) => {
			toast.success(`Account created at the bank: ${acct.name} ••••${acct.last4}`);
			qc.invalidateQueries({ queryKey: SNAPSHOT_QK });
			refetchConn();
		},
		onError: (e) => toast.error(`Create failed: ${e.message}`)
	});
	const createTxMut = useMutation({
		mutationFn: async () => {
			const target = accounts[0];
			if (!target) throw new Error("No account to post a transaction to");
			const { createBankTx } = await import("./bank.functions-C5f18jU3.mjs").then((n) => n.t).then((n) => n.t);
			return createBankTx({ data: {
				accountId: target.id,
				amount: 25.5,
				info: "finOS test payment"
			} });
		},
		onSuccess: (tx) => {
			toast.success(`Transaction posted: ${tx.transactionInformation || tx.transactionId}`);
			qc.invalidateQueries({ queryKey: SNAPSHOT_QK });
		},
		onError: (e) => toast.error(`Transaction failed: ${e.message}`)
	});
	const seedMut = useMutation({
		mutationFn: async () => {
			const { seedBankHistory } = await import("./live.functions-5gPUiPXZ.mjs");
			return seedBankHistory({ data: { months: 6 } });
		},
		onSuccess: (res) => {
			if (!res.ok) return toast.error(`Seeding failed: ${res.error ?? "no transactions posted"}`);
			toast.success(`Posted ${res.posted} transactions to the bank`, { description: res.failed ? `${res.failed} were rejected` : "Syncing now…" });
			qc.invalidateQueries({ queryKey: SNAPSHOT_QK });
		},
		onError: (e) => toast.error(`Seeding failed: ${e.message}`)
	});
	const syncMut = useMutation({
		mutationFn: async () => {
			await qc.invalidateQueries({ queryKey: SNAPSHOT_QK });
			await qc.refetchQueries({ queryKey: SNAPSHOT_QK });
			return { success: true };
		},
		onSuccess: () => {
			toast.success("Re-pulled accounts, balances and transactions");
			refetchConn();
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-4 flex-wrap",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
					eyebrow: "Preferences",
					title: "Settings",
					description: "Fine-tune your finOS experience. Every change saves instantly."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: async () => {
						if (await confirm("Reset all settings?", "Every preference returns to its default. Bank connections are not affected.")) {
							resetPrefs();
							toast.success("Settings reset to defaults");
						}
					},
					className: "h-9 px-3 rounded-lg border border-border text-xs font-semibold hover:bg-muted inline-flex items-center gap-1.5 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-3.5" }), " Reset"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Group, {
				icon: Database,
				title: "Bank Connection",
				children: connLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-3 text-sm text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 inline animate-spin mr-2" }), "Checking connection..."]
				}) : connStatus ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [
						connStatus.results.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: r.step,
							desc: r.detail ?? "",
							control: r.status === "ok" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4 text-success" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "size-4 text-destructive" })
						}, i)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "Connected accounts",
							desc: `${accounts.length} account${accounts.length === 1 ? "" : "s"} pulled from the Accounts API`,
							control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-semibold tabular-nums",
								children: accounts.length
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-3 grid grid-cols-1 sm:grid-cols-3 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => syncMut.mutate(),
									disabled: syncMut.isPending,
									title: "Re-pull accounts, balances and transactions",
									className: "h-9 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 inline-flex items-center justify-center gap-1.5 disabled:opacity-60",
									children: [syncMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "size-3.5" }), "Sync now"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => createAccountMut.mutate(),
									disabled: createAccountMut.isPending,
									title: "POST /accounts — creates a real account at the bank",
									className: "h-9 rounded-lg bg-muted text-xs font-semibold hover:bg-muted/70 inline-flex items-center justify-center gap-1.5 disabled:opacity-60",
									children: [createAccountMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3.5" }), "Create account"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => createTxMut.mutate(),
									disabled: createTxMut.isPending || accounts.length === 0,
									title: "POST /accounts/{id}/transactions — posts a real transaction",
									className: "h-9 rounded-lg bg-muted text-xs font-semibold hover:bg-muted/70 inline-flex items-center justify-center gap-1.5 disabled:opacity-60",
									children: [createTxMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeftRight, { className: "size-3.5" }), "Add transaction"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: async () => {
								if (await confirm("Fill 6 months of history?", "Posts ~200 transactions to your bank account through the Transactions API — salary, rent, groceries, subscriptions and a few anomalies. This cannot be undone: the API has no delete endpoint.")) seedMut.mutate();
							},
							disabled: seedMut.isPending || accounts.length === 0,
							className: "w-full h-9 rounded-lg border border-border text-xs font-semibold hover:bg-muted inline-flex items-center justify-center gap-1.5 disabled:opacity-60",
							children: [seedMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "size-3.5" }), seedMut.isPending ? "Posting transactions…" : "Fill 6 months of history"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-muted-foreground",
							children: "These call the bank's POST endpoints for real — new records appear across the app after the next sync. The sandbox has no delete endpoint, so anything posted here is permanent."
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "py-3 text-sm text-muted-foreground",
					children: "Could not check connection"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Group, {
				icon: Bell,
				title: "Notifications",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Push notifications",
						desc: "Real-time alerts on your device",
						control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, { pref: "pushNotifications" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Email digests",
						desc: "Weekly financial summary every Sunday",
						control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, { pref: "emailDigests" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Fraud alerts",
						desc: "Always on — cannot be disabled",
						control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: "Always on"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Bill reminders",
						desc: "3 days before due date",
						control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, { pref: "billReminders" })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Group, {
				icon: Shield,
				title: "Security",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Two-factor authentication",
						desc: "Required for logins from new devices",
						control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, { pref: "twoFactor" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Require 2FA for transfers > $500",
						desc: prefs.twoFactor ? "Extra layer for large moves" : "Turn on two-factor authentication first",
						control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, {
							pref: "twoFactorLargeTransfers",
							disabled: !prefs.twoFactor
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Biometric unlock",
						desc: "Face ID / fingerprint on this device",
						control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, { pref: "biometric" })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Group, {
				icon: DollarSign,
				title: "Regional",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Currency",
					desc: "Applies to every amount across the app",
					control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choice, {
						pref: "currency",
						options: Object.entries(CURRENCIES).map(([value, c]) => ({
							value,
							label: c.label
						}))
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Language",
					desc: "Sets number and date formatting",
					control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choice, {
						pref: "language",
						options: Object.entries(LANGUAGES).map(([value, label]) => ({
							value,
							label
						}))
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Group, {
				icon: Palette,
				title: "Appearance",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Theme",
					desc: prefs.theme === "system" ? "Following your operating system" : `Forced ${prefs.theme}`,
					control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choice, {
						pref: "theme",
						options: [
							{
								value: "system",
								label: "System"
							},
							{
								value: "light",
								label: "Light"
							},
							{
								value: "dark",
								label: "Dark"
							}
						]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Compact mode",
					desc: "Denser layouts for pros",
					control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, { pref: "compact" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {})
		]
	});
}
//#endregion
export { Settings as component };
