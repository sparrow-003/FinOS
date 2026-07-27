import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as currency, t as categoryColor } from "./finos-data-BLqsQJS8.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { k as useTransactions } from "./data-service-DDW9E8Qu.mjs";
import { n as RiskBadge, r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { A as Search } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/search-CGO0RtJ5.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SearchPage() {
	const { data: allTxs = [] } = useTransactions();
	const [q, setQ] = (0, import_react.useState)("");
	const results = (0, import_react.useMemo)(() => {
		const s = q.trim().toLowerCase();
		if (!s) return [];
		return allTxs.filter((t) => t.merchant.toLowerCase().includes(s) || t.category.includes(s) || String(Math.abs(t.amount)).includes(s)).sort((a, b) => +new Date(b.date) - +new Date(a.date));
	}, [allTxs, q]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Transactions",
				title: "Search transactions",
				description: `Search ${allTxs.length} transactions by merchant, category, or amount.`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: q,
					onChange: (e) => setQ(e.target.value),
					placeholder: "Search merchants, categories, amounts…",
					className: "w-full h-12 pl-11 pr-4 rounded-xl bg-card border border-border text-sm focus:border-primary focus:outline-none"
				})]
			}),
			results.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					results.length,
					" result",
					results.length === 1 ? "" : "s"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1",
				children: [results.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 bg-card border border-border rounded-xl flex items-center gap-4 hover:bg-muted/30 transition-colors",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "size-10 rounded-lg grid place-items-center text-lg",
							style: { background: `${categoryColor(t.category)}20` },
							children: t.merchant[0]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold text-sm",
									children: t.merchant
								}), t.risk != null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RiskBadge, { risk: t.risk })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground mt-0.5 capitalize",
								children: [
									t.category,
									" · ",
									new Date(t.date).toLocaleDateString()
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
				}, t.id)), q && results.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "p-8 text-center text-sm text-muted-foreground",
					children: [
						"No results for \"",
						q,
						"\"."
					]
				})]
			})
		]
	});
}
//#endregion
export { SearchPage as component };
