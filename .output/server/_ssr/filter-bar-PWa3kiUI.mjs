import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { A as Search, n as X } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/filter-bar-PWa3kiUI.js
var import_jsx_runtime = require_jsx_runtime();
function FilterBar({ dateRange, onDateRangeChange, search, onSearchChange, placeholder = "Filter..." }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2 pb-4 border-b border-border",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex items-center gap-1 text-xs",
			children: [
				"7d",
				"30d",
				"90d",
				"all"
			].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => onDateRangeChange(r),
				className: cn("px-2.5 py-1 rounded-lg font-semibold border transition-all", dateRange === r ? "bg-primary text-primary-foreground border-primary" : "bg-muted border-border hover:border-primary/40"),
				children: r === "all" ? "ALL" : r
			}, r))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex-1 max-w-[180px]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2.5 top-1/2 -translate-y-1/2 size-3 text-muted-foreground" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "text",
					placeholder,
					value: search,
					onChange: (e) => onSearchChange(e.target.value),
					className: "w-full pl-7 pr-6 h-8 rounded-lg border border-border bg-muted/50 text-xs outline-none focus:border-primary transition-colors"
				}),
				search && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => onSearchChange(""),
					className: "absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3" })
				})
			]
		})]
	});
}
//#endregion
export { FilterBar as t };
