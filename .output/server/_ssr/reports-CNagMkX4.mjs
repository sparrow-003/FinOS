import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { k as useTransactions, l as useDataSource, r as useAccounts } from "./data-service-DDW9E8Qu.mjs";
import { r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { Ft as Calendar, d as TriangleAlert, gt as FileText, it as LoaderCircle, yt as Download } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as monthlyRows, c as txRows, i as downloadCsv, n as categoryRows, o as slug, r as csvSize, s as subscriptionRows, t as accountRows } from "./export-BlqGvk_H.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reports-CNagMkX4.js
var import_jsx_runtime = require_jsx_runtime();
function Reports() {
	const { data: accounts = [], isLoading } = useAccounts();
	const { data: txns = [] } = useTransactions();
	const { isLive, error } = useDataSource();
	const heading = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
		eyebrow: "Reports",
		title: "Financial reports",
		description: "Every report is built from live Accounts, Balances and Transactions API data at the moment you download it."
	});
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8",
		children: [heading, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-12 text-center text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-6 mx-auto mb-2 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: "Pulling your accounts and transactions…"
			})]
		})]
	});
	if (!isLive) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8",
		children: [heading, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-12 text-center border border-dashed border-destructive/30 rounded-xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-8 mx-auto mb-3 text-destructive" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-semibold",
					children: "Bank not connected"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground mt-1",
					children: ["Reports are generated from real transactions only. ", error ?? "Sign in with your bank ID to load data."]
				})
			]
		})]
	});
	const dates = txns.map((t) => new Date(t.date)).filter((d) => !Number.isNaN(d.getTime()));
	const dateRange = dates.length > 0 ? {
		min: new Date(Math.min(...dates.map((d) => d.getTime()))),
		max: new Date(Math.max(...dates.map((d) => d.getTime())))
	} : null;
	const month = dateRange ? dateRange.max.toLocaleString("default", { month: "long" }) : "Current";
	const year = dateRange?.max.getFullYear() ?? (/* @__PURE__ */ new Date()).getFullYear();
	const qtr = dateRange ? Math.ceil((dateRange.max.getMonth() + 1) / 3) : 1;
	const inQuarter = txns.filter((t) => Math.ceil((new Date(t.date).getMonth() + 1) / 3) === qtr);
	const last90 = txns.filter((t) => Date.now() - new Date(t.date).getTime() < 7776e6);
	const monthTxns = dateRange ? txns.filter((t) => new Date(t.date).getMonth() === dateRange.max.getMonth()) : txns;
	const reports = [
		{
			title: `${month} ${year} · Monthly Statement`,
			period: dateRange ? `${dateRange.min.toLocaleDateString()} – ${dateRange.max.toLocaleDateString()}` : month,
			rows: txRows(monthTxns)
		},
		{
			title: `Q${qtr} ${year} · Quarterly Overview`,
			period: `Q${qtr} ${year}`,
			rows: monthlyRows(inQuarter)
		},
		{
			title: `${year} · Category Breakdown`,
			period: `Full year ${year}`,
			rows: categoryRows(txns)
		},
		{
			title: `All Transactions (${year})`,
			period: dateRange ? `${dateRange.min.toLocaleDateString()} – ${dateRange.max.toLocaleDateString()}` : `${year}`,
			rows: txRows(txns)
		},
		{
			title: "Subscriptions Audit",
			period: "Last 90 days",
			rows: subscriptionRows(last90)
		},
		{
			title: `${accounts.length} Account${accounts.length === 1 ? "" : "s"} Overview`,
			period: "Current snapshot",
			rows: accountRows(accounts)
		}
	].map((r) => ({
		...r,
		size: csvSize(r.rows),
		type: "CSV"
	}));
	const available = reports.filter((r) => r.rows.length > 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			heading,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3 text-xs text-muted-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "px-2 py-1 rounded-lg bg-muted font-semibold",
						children: [accounts.length, " accounts"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "px-2 py-1 rounded-lg bg-muted font-semibold",
						children: [txns.length, " transactions"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "px-2 py-1 rounded-lg bg-muted font-semibold",
						children: [
							available.length,
							" of ",
							reports.length,
							" reports ready"
						]
					}),
					available.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => {
							downloadCsv(`finos-all-transactions-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`, txRows(txns));
							toast.success(`Downloaded all ${txns.length} transactions`);
						},
						className: "ml-auto h-8 px-3 rounded-lg bg-primary text-primary-foreground font-semibold inline-flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), " Export everything"]
					})
				]
			}),
			txns.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-12 text-center border border-dashed border-border rounded-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-10 mx-auto mb-3 text-muted-foreground/50" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: "No transactions yet"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground mt-1",
						children: [
							accounts.length,
							" account",
							accounts.length === 1 ? "" : "s",
							" connected, but the bank returned no transactions. Post one from Settings › Bank Connection to see reports fill in."
						]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid md:grid-cols-2 gap-4",
				children: reports.map((r) => {
					const empty = r.rows.length === 0;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-5 bg-card border border-border rounded-xl shadow-card " + (empty ? "opacity-60" : "hover-lift"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "size-12 rounded-xl bg-primary/10 text-primary grid place-items-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold",
										children: r.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground mt-1 flex items-center gap-2 flex-wrap",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "size-3" }),
													" ",
													r.period
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "·" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: empty ? "no data yet" : `${r.rows.length} row${r.rows.length === 1 ? "" : "s"} · ${r.size}` }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "px-1.5 py-0.5 rounded bg-muted text-[10px] font-bold",
												children: r.type
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => {
										if (empty) return toast.error(`${r.title} has no data yet`);
										downloadCsv(slug(r.title), r.rows);
										toast.success(`Downloaded ${r.title} (${r.rows.length} rows)`);
									},
									disabled: empty,
									className: "size-9 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground hover:text-foreground disabled:opacity-40",
									"aria-label": `Download ${r.title}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" })
								})
							]
						})
					}, r.title);
				})
			})
		]
	});
}
//#endregion
export { Reports as component };
