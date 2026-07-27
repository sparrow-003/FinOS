import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { Ct as Copy, Dt as CircleCheck, Et as CircleX, R as Play, d as TriangleAlert, it as LoaderCircle, xt as Database } from "../_libs/lucide-react.mjs";
import { c as useConfirm } from "./use-confirm-CC_7hGHf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/setup-U6D5aVR2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Setup() {
	const { confirm, ConfirmDialog } = useConfirm();
	const [copied, setCopied] = (0, import_react.useState)(false);
	const { data: status, isLoading, refetch } = useQuery({
		queryKey: ["setup-status"],
		queryFn: async () => {
			const { checkSetup } = await import("./setup.functions-ChMHf5EC.mjs");
			return checkSetup();
		}
	});
	const { data: migrationSql } = useQuery({
		queryKey: ["migration-sql"],
		queryFn: async () => {
			const { getMigrationSql } = await import("./setup.functions-ChMHf5EC.mjs");
			return getMigrationSql();
		}
	});
	const migrateMut = useMutation({
		mutationFn: async () => {
			const { autoMigrate } = await import("./setup.functions-ChMHf5EC.mjs");
			return autoMigrate();
		},
		onSuccess: () => refetch()
	});
	const allSql = migrationSql?.map((m) => m.sql).join("\n\n-- =======================================\n\n") ?? "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "System",
				title: "Database Setup",
				description: "Verify and initialize your Supabase database tables."
			}),
			isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-12 text-center text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-6 mx-auto mb-2 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: "Checking database status..."
				})]
			}),
			status && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-6 rounded-2xl border",
					style: {
						borderColor: status.allExist ? "hsl(var(--success))" : "hsl(var(--destructive))",
						background: status.allExist ? "hsl(var(--success) / 0.05)" : "hsl(var(--destructive) / 0.05)"
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [status.allExist ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-6 text-success" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "size-6 text-destructive" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold font-display",
							children: status.allExist ? "All tables ready" : "Migrations needed"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: status.allExist ? "Your database is fully set up." : "Some tables are missing. Run the migrations below."
						})] })]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid md:grid-cols-2 gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 bg-card border border-border rounded-xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs uppercase tracking-widest text-muted-foreground font-semibold",
								children: "Service role key"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-lg font-bold mt-1 " + (status.hasServiceKey ? "text-success" : "text-destructive"),
								children: status.hasServiceKey ? "Configured" : "Missing"
							}),
							!status.hasServiceKey && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-1",
								children: "Add SUPABASE_SERVICE_ROLE_KEY to .env for auto-migration"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 bg-card border border-border rounded-xl",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs uppercase tracking-widest text-muted-foreground font-semibold",
							children: "Management API key"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg font-bold mt-1 " + (status.hasMgmtKey ? "text-success" : "text-muted"),
							children: status.hasMgmtKey ? "Configured" : "Optional"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-card border border-border rounded-xl overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-4 border-b border-border flex items-center justify-between",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-bold font-display text-sm",
							children: "Table status"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-border",
						children: status.tables.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between px-4 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-mono",
								children: t.table
							}), t.exists ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4 text-success" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "size-4 text-destructive" })]
						}, t.table))
					})]
				}),
				!status.allExist && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					status.hasMgmtKey && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: async () => {
							if (!await confirm("Auto-migrate?", "This will create missing database tables.")) return;
							migrateMut.mutate();
						},
						disabled: migrateMut.isPending,
						className: "h-11 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-2",
						children: [migrateMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-4" }), migrateMut.isPending ? "Running..." : "Auto-migrate"]
					}),
					migrateMut.data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 rounded-xl border " + (migrateMut.data.success ? "border-success/30 bg-success/5" : "border-destructive/30 bg-destructive/5"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: migrateMut.data.message
						}), (migrateMut.data.errors?.length ?? 0) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 text-xs text-destructive space-y-1",
							children: migrateMut.data.errors.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: e }, i))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-card border border-border rounded-xl overflow-hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 border-b border-border flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-bold font-display text-sm flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, { className: "size-4" }), " Migration SQL"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => {
									navigator.clipboard.writeText(allSql);
									setCopied(true);
									setTimeout(() => setCopied(false), 2e3);
								},
								className: "text-xs text-primary hover:underline inline-flex items-center gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3" }),
									" ",
									copied ? "Copied!" : "Copy all"
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
							className: "p-4 text-xs overflow-x-auto max-h-96 overflow-y-auto text-muted-foreground",
							children: allSql
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-5 rounded-2xl bg-gradient-to-br from-accent/10 to-transparent border border-accent/20 flex items-start gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-5 text-accent-foreground shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold text-sm",
							children: "Manual migration steps"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
							className: "mt-2 text-xs text-muted-foreground space-y-1 list-decimal list-inside",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Open ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono",
									children: [
										"https://supabase.com/dashboard/project/",
										status.projectRef,
										"/sql/new"
									]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Copy the SQL above and paste it into the editor" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"Click ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Run" }),
									" — all tables will be created"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Refresh this page to verify" })
							]
						})] })]
					})
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {})
		]
	});
}
//#endregion
export { Setup as component };
