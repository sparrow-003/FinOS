import { i as __toESM } from "../_runtime.mjs";
import { _ as useNavigate, g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { i as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { Kt as ArrowRight, Lt as Building2, S as Sparkles, a as WandSparkles, it as LoaderCircle, rt as Lock, tt as Mail } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as signIn, t as getSession } from "./session-K2nOIGuB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-DMUGy86c.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function LoginPage() {
	const navigate = useNavigate();
	const qc = useQueryClient();
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [status, setStatus] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (getSession()) navigate({ to: "/dashboard" });
	}, [navigate]);
	const autofill = useMutation({
		mutationFn: async () => {
			const { getDemoCredentials } = await import("./live.functions-5gPUiPXZ.mjs");
			return getDemoCredentials();
		},
		onSuccess: (creds) => {
			if (!creds.available) {
				toast.error("No bank credentials configured", { description: "Set BANK_USERNAME and BANK_PASSWORD in .env" });
				return;
			}
			setEmail(creds.username);
			setPassword(creds.password);
			setStatus("Hackathon bank credentials filled — press Sign in to pull live accounts.");
			toast.success("Credentials filled");
		},
		onError: (e) => toast.error(`Could not load credentials: ${e.message}`)
	});
	async function onSubmit(e) {
		e.preventDefault();
		if (!email.includes("@") || !password) return;
		setBusy(true);
		setStatus("Authenticating with the bank…");
		try {
			const { bankLogin } = await import("./live.functions-5gPUiPXZ.mjs");
			const res = await bankLogin({ data: {
				username: email,
				password
			} });
			if (res.ok) {
				toast.success(`Signed in to the bank — ${res.accounts} live account${res.accounts === 1 ? "" : "s"}`);
				qc.removeQueries({ queryKey: ["bank"] });
			} else toast.warning("Bank sign-in failed — showing sample data", { description: res.error });
			signIn(email);
			navigate({ to: "/dashboard" });
		} catch (err) {
			toast.error(`Sign-in error: ${err.message}`);
			setStatus(null);
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen grid lg:grid-cols-2 bg-background text-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-primary via-primary to-accent text-primary-foreground overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute inset-0 opacity-20",
					"aria-hidden": true,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute top-10 left-10 size-72 rounded-full bg-white/20 blur-3xl" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute bottom-10 right-10 size-96 rounded-full bg-white/10 blur-3xl" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					className: "relative flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "size-9 rounded-xl bg-white/20 backdrop-blur grid place-items-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-black text-sm",
							children: "S"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-display font-bold tracking-tight",
						children: "SOICA finOS"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-8 mb-4" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-3xl xl:text-4xl font-bold leading-tight",
							children: "\"It replaced our fractional CFO in the first month — and never sleeps.\""
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 text-sm opacity-80",
							children: "Priya M. · CEO, Northwind Robotics"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "relative text-xs opacity-70",
					children: "© 2026 SOICA finOS. All rights reserved."
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex items-center justify-center p-6 sm:p-10",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-md",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/",
						className: "lg:hidden flex items-center gap-2 mb-8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "size-9 rounded-xl gradient-primary grid place-items-center shadow-glow",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-primary-foreground font-black text-sm",
								children: "S"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-display font-bold",
							children: "SOICA finOS"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-3xl sm:text-4xl font-bold tracking-tight",
						children: "Welcome back"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: [
							"Sign in with your bank ID to pull live accounts and transactions. Press",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-foreground",
								children: "Autofill"
							}),
							" to use the hackathon sandbox credentials."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit,
						className: "mt-8 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-muted-foreground uppercase tracking-wider",
								htmlFor: "email",
								children: "Email"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1.5 relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "email",
									type: "email",
									required: true,
									value: email,
									onChange: (e) => setEmail(e.target.value),
									className: "w-full h-11 pl-10 pr-3 rounded-lg bg-muted/50 border border-border focus:border-primary focus:bg-background focus:outline-none focus:shadow-glow text-sm transition-all",
									placeholder: "you@company.com"
								})]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-baseline justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground uppercase tracking-wider",
									htmlFor: "password",
									children: "Password"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => toast.info("No password to reset", { description: "This demo accepts any email and password. Continue as guest if you'd rather skip it." }),
									className: "text-xs text-primary hover:underline",
									children: "Forgot?"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1.5 relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "password",
									type: "password",
									required: true,
									minLength: 4,
									value: password,
									onChange: (e) => setPassword(e.target.value),
									className: "w-full h-11 pl-10 pr-3 rounded-lg bg-muted/50 border border-border focus:border-primary focus:bg-background focus:outline-none focus:shadow-glow text-sm transition-all"
								})]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 text-xs text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									defaultChecked: true,
									className: "rounded border-border accent-primary"
								}), "Keep me signed in for 30 days"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: busy || !email || !password,
									className: "flex-1 h-11 rounded-lg gradient-primary text-primary-foreground font-semibold shadow-glow hover-lift inline-flex items-center justify-center gap-2 disabled:opacity-60",
									children: busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }), " Signing in…"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["Sign in ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" })] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => autofill.mutate(),
									disabled: autofill.isPending || busy,
									title: "Fill the hackathon bank ID and password",
									className: "h-11 px-4 rounded-lg border border-primary/40 bg-primary/10 text-primary font-semibold text-sm hover:bg-primary/20 transition-colors inline-flex items-center gap-1.5 disabled:opacity-60 shrink-0",
									children: [autofill.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "size-4" }), "Autofill"]
								})]
							}),
							status && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground bg-muted/40 rounded-lg px-3 py-2 flex items-start gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "size-3.5 mt-0.5 shrink-0 text-primary" }),
									" ",
									status
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute inset-0 flex items-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-full border-t border-border" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "relative flex justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bg-background px-3 text-xs text-muted-foreground",
										children: "or"
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									signIn("guest@finos.demo");
									toast.info("Guest mode", { description: "No bank session — pages fall back to sample data." });
									navigate({ to: "/dashboard" });
								},
								className: "w-full h-11 rounded-lg border border-border bg-card font-semibold text-sm hover:bg-muted transition-colors",
								children: "Continue as guest (sample data)"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-8 text-xs text-center text-muted-foreground",
						children: ["No account? ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login",
							className: "text-primary hover:underline",
							children: "It's created automatically."
						})]
					})
				]
			})
		})]
	});
}
//#endregion
export { LoginPage as component };
