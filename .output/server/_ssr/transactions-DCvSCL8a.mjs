import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as currency, t as categoryColor } from "./finos-data-BLqsQJS8.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { _ as useMakeTransaction, k as useTransactions } from "./data-service-DDW9E8Qu.mjs";
import { n as RiskBadge, r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { L as Plus, ht as Funnel, it as LoaderCircle, k as Send, n as X, yt as Download } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { c as useConfirm } from "./use-confirm-CC_7hGHf.mjs";
import { c as txRows, i as downloadCsv } from "./export-BlqGvk_H.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/transactions-DCvSCL8a.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TX_CATEGORIES = [
	"payment",
	"transfer",
	"goods",
	"services",
	"bills",
	"rent",
	"groceries",
	"dining",
	"entertainment",
	"transport",
	"health",
	"education",
	"other"
];
function TxPage() {
	const { data: txs = [] } = useTransactions();
	const makeTx = useMakeTransaction();
	const [cat, setCat] = (0, import_react.useState)("all");
	const [type, setType] = (0, import_react.useState)("all");
	const [showForm, setShowForm] = (0, import_react.useState)(false);
	const [form, setForm] = (0, import_react.useState)({
		merchant: "",
		amount: "",
		category: "payment",
		reference: ""
	});
	const cats = Array.from(new Set(txs.map((t) => t.category)));
	const { confirm, ConfirmDialog } = useConfirm();
	const valid = form.merchant.trim() && form.amount.trim() && parseFloat(form.amount) > 0;
	const rows = (0, import_react.useMemo)(() => {
		return txs.filter((t) => cat === "all" || t.category === cat).filter((t) => type === "all" || (type === "in" ? t.amount > 0 : t.amount < 0)).sort((a, b) => +new Date(b.date) - +new Date(a.date));
	}, [
		txs,
		cat,
		type
	]);
	const totalIn = rows.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
	const totalOut = Math.abs(rows.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0));
	const submitTx = () => {
		if (!valid) return;
		makeTx.mutate({
			merchant: form.merchant.trim(),
			amount: parseFloat(form.amount),
			category: form.category,
			reference: form.reference.trim() || void 0
		}, {
			onSuccess: () => {
				toast.success(`$${form.amount} sent to ${form.merchant}`);
				setForm({
					merchant: "",
					amount: "",
					category: "payment",
					reference: ""
				});
				setShowForm(false);
			},
			onError: (e) => toast.error(`Transaction failed: ${e.message}`)
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Activity",
				title: "Transaction History",
				description: `${rows.length} of ${txs.length} transactions · $${(totalIn / 1e3).toFixed(1)}k in / $${(totalOut / 1e3).toFixed(1)}k out`,
				right: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hidden sm:flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setShowForm(true),
						className: "inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3.5" }), " Make Transaction"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => {
							if (rows.length === 0) return toast.error("Nothing to export with these filters");
							const n = downloadCsv(`transactions-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`, txRows(rows));
							toast.success(`Exported ${n} transaction${n === 1 ? "" : "s"} to CSV`);
						},
						className: "inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-muted text-xs font-semibold hover:bg-muted/70",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), " Export"]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sm:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setShowForm(true),
					className: "w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), " Make Transaction"]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 p-3 bg-card border border-border rounded-xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Funnel, { className: "size-4 text-muted-foreground" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: cat,
							onChange: (e) => setCat(e.target.value),
							className: "text-xs bg-transparent focus:outline-none",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "All categories"
							}), cats.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: c,
								children: c
							}, c))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "|"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: type,
							onChange: (e) => setType(e.target.value),
							className: "text-xs bg-transparent focus:outline-none",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "all",
									children: "All"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "in",
									children: "Income"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "out",
									children: "Expenses"
								})
							]
						}),
						(cat !== "all" || type !== "all") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: async () => {
								if (!await confirm("Clear filters?", "Reset category and type filters?")) return;
								setCat("all");
								setType("all");
							},
							className: "text-xs text-muted-foreground hover:text-foreground ml-2",
							children: "Clear"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 text-xs text-muted-foreground p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-success font-semibold",
							children: ["+", currency(totalIn)]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-destructive font-semibold",
							children: ["−", currency(totalOut)]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: totalIn - totalOut >= 0 ? "text-success font-bold" : "text-destructive font-bold",
							children: currency(totalIn - totalOut)
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1",
				children: [rows.map((t) => {
					const isManual = typeof t.id === "string" && t.id.startsWith("manual-");
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 bg-card border border-border rounded-xl flex items-center gap-4 hover:bg-muted/30 transition-colors" + (isManual ? " ring-1 ring-primary/20" : ""),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "size-10 rounded-lg grid place-items-center text-lg shrink-0 " + (isManual ? "gradient-primary text-primary-foreground" : ""),
								style: isManual ? {} : { background: `${categoryColor(t.category)}20` },
								children: isManual ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "size-4" }) : t.merchant[0]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-sm",
											children: t.merchant
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RiskBadge, { risk: t.risk ?? 0 }),
										isManual && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary font-semibold",
											children: "Sent"
										}),
										t.isSubscription && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] px-1.5 py-0.5 rounded bg-accent/10 text-accent-foreground",
											children: "Auto"
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-xs text-muted-foreground mt-0.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "capitalize",
											children: t.category
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "·" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: new Date(t.date).toLocaleDateString() }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "·" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: t.amount >= 0 ? "text-success" : "",
											children: t.amount >= 0 ? "In" : "Out"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-right shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-bold tabular-nums " + (t.amount >= 0 ? "text-success" : ""),
									children: currency(Math.abs(t.amount))
								})
							})
						]
					}, t.id);
				}), rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-8 text-center text-sm text-muted-foreground",
					children: "No transactions match your filters."
				})]
			}),
			showForm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4",
				onClick: () => setShowForm(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md bg-card border border-border rounded-2xl p-6 shadow-xl",
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold font-display",
							children: "Send money"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mt-0.5",
							children: "Creates a debit transaction visible everywhere"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setShowForm(false),
							className: "size-8 rounded-lg hover:bg-muted grid place-items-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold text-foreground",
									children: "Recipient / Merchant"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									autoFocus: true,
									value: form.merchant,
									onChange: (e) => setForm({
										...form,
										merchant: e.target.value
									}),
									placeholder: "e.g. Amazon, Landlord, Starbucks",
									className: "mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold text-foreground",
									children: "Amount (USD)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									step: "0.01",
									min: "0.01",
									value: form.amount,
									onChange: (e) => setForm({
										...form,
										amount: e.target.value
									}),
									placeholder: "0.00",
									className: "mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold text-foreground",
									children: "Category"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: form.category,
									onChange: (e) => setForm({
										...form,
										category: e.target.value
									}),
									className: "mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary appearance-none",
									children: TX_CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: c,
										children: c.charAt(0).toUpperCase() + c.slice(1)
									}, c))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-semibold text-foreground",
									children: ["Reference ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground font-normal",
										children: "(optional)"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: form.reference,
									onChange: (e) => setForm({
										...form,
										reference: e.target.value
									}),
									placeholder: "What's this for?",
									onKeyDown: (e) => e.key === "Enter" && submitTx(),
									className: "mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: submitTx,
								disabled: !valid || makeTx.isPending,
								className: "w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2",
								children: [makeTx.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "size-4" }), makeTx.isPending ? "Sending..." : `Send $${form.amount || "0.00"}`]
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {})
		]
	});
}
//#endregion
export { TxPage as component };
