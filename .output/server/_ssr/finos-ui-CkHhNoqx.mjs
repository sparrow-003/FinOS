import { i as __toESM } from "../_runtime.mjs";
import { a as performance_default } from "../_libs/h3+rou3+srvx+unenv.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { r as riskLevel } from "./finos-data-BLqsQJS8.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/finos-ui-CkHhNoqx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AnimatedNumber({ value, format = (n) => n.toLocaleString(), duration = 700, className }) {
	const [display, setDisplay] = (0, import_react.useState)(value);
	const from = (0, import_react.useRef)(value);
	const raf = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const start = performance_default.now();
		const startVal = from.current;
		const delta = value - startVal;
		const step = (t) => {
			const p = Math.min(1, (t - start) / duration);
			const eased = 1 - Math.pow(1 - p, 3);
			setDisplay(startVal + delta * eased);
			if (p < 1) raf.current = requestAnimationFrame(step);
			else from.current = value;
		};
		raf.current = requestAnimationFrame(step);
		return () => {
			if (raf.current) cancelAnimationFrame(raf.current);
		};
	}, [value, duration]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className,
		children: format(display)
	});
}
function RiskBadge({ risk }) {
	const level = riskLevel(risk);
	const map = {
		high: "bg-destructive/10 text-destructive ring-destructive/20",
		medium: "bg-accent/15 text-accent-foreground ring-accent/25",
		low: "bg-primary/10 text-primary ring-primary/20",
		safe: "bg-muted text-muted-foreground ring-border"
	};
	const label = {
		high: "High Risk",
		medium: "Anomalous",
		low: "Review",
		safe: "Verified"
	}[level] ?? "Verified";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-semibold ring-1 " + map[level],
		children: [level === "high" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-1.5 rounded-full bg-destructive animate-pulse" }), label]
	});
}
function StatCard({ label, value, sub, icon, tone = "primary", bar }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-5 bg-card border border-border rounded-xl shadow-card hover-lift",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-widest text-muted-foreground",
					children: label
				}), icon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `size-9 rounded-lg bg-gradient-to-br ${{
						primary: "from-primary/10 to-primary/5 text-primary",
						accent: "from-accent/15 to-accent/5 text-accent-foreground",
						success: "from-success/15 to-success/5 text-success",
						muted: "from-muted to-muted/50 text-muted-foreground"
					}[tone]} grid place-items-center`,
					children: icon
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-2xl font-bold font-display tabular-nums leading-none",
				children: value
			}),
			typeof bar === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 h-1 w-full bg-muted rounded-full overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-full gradient-primary rounded-full transition-all duration-700",
					style: { width: `${Math.max(3, Math.min(100, bar * 100))}%` }
				})
			}),
			sub && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-muted-foreground",
				children: sub
			})
		]
	});
}
function SectionHeading({ eyebrow, title, description, right }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-end justify-between gap-6 mb-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			eyebrow && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] font-semibold uppercase tracking-widest text-primary mb-2",
				children: eyebrow
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold font-display tracking-tight text-balance",
				children: title
			}),
			description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted-foreground max-w-2xl text-pretty",
				children: description
			})
		] }), right]
	});
}
//#endregion
export { StatCard as i, RiskBadge as n, SectionHeading as r, AnimatedNumber as t };
