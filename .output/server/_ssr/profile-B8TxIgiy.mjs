import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { c as setPref, u as usePrefs } from "./prefs-Tipdh1SP.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { r as useAccounts } from "./data-service-DDW9E8Qu.mjs";
import { r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { Ft as Calendar, Lt as Building2, T as Shield, V as Phone, et as MapPin, n as X, tt as Mail } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as getSession } from "./session-K2nOIGuB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/profile-B8TxIgiy.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Profile() {
	const s = getSession();
	const { data: accounts = [] } = useAccounts();
	const prefs = usePrefs();
	const name = prefs.profileName ?? s?.name ?? "Guest User";
	const initials = name.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [form, setForm] = (0, import_react.useState)({
		name,
		phone: prefs.profilePhone,
		address: prefs.profileAddress
	});
	const openEdit = () => {
		setForm({
			name,
			phone: prefs.profilePhone,
			address: prefs.profileAddress
		});
		setEditing(true);
	};
	const save = () => {
		if (!form.name.trim()) return toast.error("Name can't be empty");
		setPref("profileName", form.name.trim());
		setPref("profilePhone", form.phone.trim());
		setPref("profileAddress", form.address.trim());
		setEditing(false);
		toast.success("Profile updated");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Account",
				title: "Profile",
				description: "Identity, verification, and linked banks."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-8 bg-card border border-border rounded-2xl shadow-card",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "size-24 rounded-full gradient-primary grid place-items-center text-primary-foreground text-3xl font-bold",
							children: initials
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-2xl font-bold font-display",
									children: name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-muted-foreground",
									children: s?.email ?? "not signed in"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-success/10 text-success text-xs font-semibold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "size-3.5" }), " KYC verified · Level 2"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: openEdit,
							className: "h-10 px-4 rounded-lg border border-border text-sm font-semibold hover:bg-muted",
							children: "Edit profile"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid md:grid-cols-2 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 bg-card border border-border rounded-xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-bold font-display mb-4",
						children: "Personal information"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "size-4" }),
								label: "Email",
								value: s?.email ?? "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "size-4" }),
								label: "Phone",
								value: prefs.profilePhone || "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-4" }),
								label: "Address",
								value: prefs.profileAddress || "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "size-4" }),
								label: "Member since",
								value: "Mar 2024"
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 bg-card border border-border rounded-xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "font-bold font-display mb-4",
						children: [
							"Linked institutions (",
							accounts.length,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: accounts.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "size-9 rounded-lg grid place-items-center",
									style: {
										background: `${a.color}20`,
										color: a.color
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "size-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium truncate",
										children: a.bank
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground truncate",
										children: [
											a.name,
											" · •••• ",
											a.last4
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-semibold text-success",
									children: "CONNECTED"
								})
							]
						}, a.id))
					})]
				})]
			}),
			editing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4",
				onClick: () => setEditing(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md bg-card border border-border rounded-2xl p-6 shadow-xl",
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold font-display",
							children: "Edit profile"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setEditing(false),
							className: "size-8 rounded-lg hover:bg-muted grid place-items-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							[
								{
									key: "name",
									label: "Full name",
									placeholder: "Jane Doe"
								},
								{
									key: "phone",
									label: "Phone",
									placeholder: "+1 (415) 555-0199"
								},
								{
									key: "address",
									label: "Address",
									placeholder: "San Francisco, CA"
								}
							].map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold text-muted-foreground",
									children: f.label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									autoFocus: i === 0,
									value: form[f.key],
									placeholder: f.placeholder,
									onChange: (e) => setForm({
										...form,
										[f.key]: e.target.value
									}),
									onKeyDown: (e) => e.key === "Enter" && save(),
									className: "mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
								})]
							}, f.key)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground",
								children: "Email comes from your sign-in and can't be changed here."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: save,
								className: "w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90",
								children: "Save changes"
							})
						]
					})]
				})
			})
		]
	});
}
function Row({ icon, label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "size-8 rounded-lg bg-muted grid place-items-center text-muted-foreground shrink-0",
			children: icon
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[10px] uppercase tracking-widest text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-medium",
			children: value
		})] })]
	});
}
//#endregion
export { Profile as component };
