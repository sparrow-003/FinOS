import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as currency } from "./finos-data-BLqsQJS8.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { b as usePayments, o as useCreatePayment, r as useAccounts } from "./data-service-DDW9E8Qu.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { r as SectionHeading } from "./finos-ui-CkHhNoqx.mjs";
import { Dt as CircleCheck, Kt as ArrowRight, T as Shield, Tt as Clock, Ut as Banknote, it as LoaderCircle, k as Send, l as User, n as X, qt as ArrowLeft, rt as Lock, x as Star } from "../_libs/lucide-react.mjs";
import { t as useRateLimit } from "./use-rate-limit-CKEqgVY2.mjs";
import { c as useConfirm } from "./use-confirm-CC_7hGHf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payments-gWzOqLgZ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FREQUENCIES = [
	"One-time",
	"Daily",
	"Weekly",
	"Monthly",
	"Quarterly",
	"Yearly"
];
function Payments() {
	const { data: accounts = [] } = useAccounts();
	const { data: recentPayments = [] } = usePayments();
	const createPayment = useCreatePayment();
	const checking = accounts.filter((a) => a.type === "checking" || a.type === "savings");
	const [step, setStep] = (0, import_react.useState)("form");
	const [form, setForm] = (0, import_react.useState)({
		from: checking[0]?.id ?? "",
		to: "",
		amount: "",
		reference: "",
		frequency: "One-time",
		date: (/* @__PURE__ */ new Date()).toISOString().split("T")[0]
	});
	const [pin, setPin] = (0, import_react.useState)("");
	const [pinError, setPinError] = (0, import_react.useState)(false);
	const { confirm: confirmDialog, ConfirmDialog } = useConfirm();
	const paymentRateLimit = useRateLimit(async () => {
		return createPayment.mutateAsync({
			recipient: form.to,
			amount,
			reference: form.reference,
			frequency: form.frequency === "One-time" ? void 0 : form.frequency,
			fromAccountId: form.from
		});
	}, 5, 6e4);
	const fromAcct = checking.find((a) => a.id === form.from);
	const amount = Number.parseFloat(form.amount) || 0;
	const insufficient = fromAcct && amount > Math.abs(fromAcct.balance);
	const review = (0, import_react.useCallback)(() => {
		if (!form.from || !form.to || !form.amount || insufficient) return;
		setStep("review");
	}, [form, insufficient]);
	const requestPin = (0, import_react.useCallback)(async () => {
		if (!await confirmDialog("Confirm payment?", `Send ${currency(amount)} to ${form.to}?`)) return;
		setPin("");
		setPinError(false);
		setStep("pin");
	}, [
		confirmDialog,
		amount,
		form.to
	]);
	const verifyPin = (0, import_react.useCallback)(async () => {
		if (pin === "1234") {
			setStep("processing");
			await new Promise((r) => setTimeout(r, 1500));
			if (await paymentRateLimit.call() === void 0) return;
			setStep("success");
		} else {
			setPinError(true);
			setTimeout(() => setPinError(false), 800);
			setPin("");
		}
	}, [pin, paymentRateLimit]);
	const reset = (0, import_react.useCallback)(() => {
		setForm({
			from: checking[0]?.id ?? "",
			to: "",
			amount: "",
			reference: "",
			frequency: "One-time",
			date: (/* @__PURE__ */ new Date()).toISOString().split("T")[0]
		});
		setStep("form");
		setPin("");
	}, [checking]);
	const fillQuick = (0, import_react.useCallback)((label, val) => {
		setForm((f) => ({
			...f,
			to: label,
			amount: val
		}));
		setStep("form");
	}, []);
	(0, import_react.useCallback)((name) => {
		setForm((f) => ({
			...f,
			to: name
		}));
	}, []);
	const pinDigits = pin.split("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Money Movement",
				title: "Smart Payments",
				description: "Secure UPI-style payments with PIN verification."
			}),
			step === "success" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-md mx-auto space-y-6 animate-in fade-in-0 zoom-in-95 duration-300",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-8 rounded-2xl bg-gradient-to-br from-success/10 to-success/5 border border-success/20 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "size-16 rounded-full bg-success/15 mx-auto grid place-items-center mb-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-8 text-success" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-2xl font-bold font-display text-success mb-1",
							children: "Payment successful!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-4xl font-bold font-display mt-3",
							children: currency(amount)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground mt-2",
							children: ["sent to ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-foreground",
								children: form.to
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 p-4 rounded-xl bg-background/80 text-left text-xs space-y-2 border border-border/50",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
									label: "From",
									value: `${fromAcct?.name} (${fromAcct?.bank})`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
									label: "To",
									value: form.to
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
									label: "Reference",
									value: form.reference || "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
									label: "Date",
									value: new Date(form.date).toLocaleDateString()
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
									label: "Status",
									value: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1 text-success",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-3" }), " Completed"]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
									label: "Transaction ID",
									value: `TXN${Date.now().toString(36).toUpperCase()}`
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: reset,
						className: "flex-1 h-12 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 inline-flex items-center justify-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "size-4" }), " Send another"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setStep("form"),
						className: "h-12 px-5 rounded-xl border border-border text-sm font-semibold hover:bg-muted",
						children: "Done"
					})]
				})]
			}) : step === "pin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-sm mx-auto animate-in fade-in-0 zoom-in-95 duration-300",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 bg-card border border-border rounded-2xl shadow-card text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "size-14 rounded-full bg-primary/10 mx-auto grid place-items-center mb-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-6 text-primary" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold font-display",
							children: "Enter UPI PIN"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground mt-1",
							children: [
								"Authorize payment of ",
								currency(amount),
								" to ",
								form.to
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center justify-center gap-3 my-6",
							children: [
								0,
								1,
								2,
								3
							].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: cn("size-14 rounded-2xl border-2 flex items-center justify-center text-2xl font-bold transition-all duration-100", pinError ? "border-destructive bg-destructive/5 text-destructive shake" : pinDigits[i] ? "border-primary bg-primary/5 text-primary" : "border-border bg-muted"),
								children: pinDigits[i] ? "●" : ""
							}, i))
						}),
						pinError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-destructive mb-3",
							children: "Incorrect PIN. Try again."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-3 gap-2.5 max-w-[220px] mx-auto",
							children: [
								"1",
								"2",
								"3",
								"4",
								"5",
								"6",
								"7",
								"8",
								"9",
								"",
								"0",
								"⌫"
							].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => {
									if (k === "⌫") setPin((p) => p.slice(0, -1));
									else if (k && pin.length < 4) setPin((p) => p + k);
								},
								disabled: !k,
								className: cn("h-12 rounded-xl text-lg font-bold transition-all active:scale-95", k === "⌫" ? "bg-muted text-muted-foreground hover:bg-muted/70" : k ? "bg-primary/10 text-foreground hover:bg-primary/20" : "invisible"),
								children: k === "⌫" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4 mx-auto" }) : k
							}, k))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: verifyPin,
							disabled: pin.length !== 4,
							className: "mt-5 w-full h-11 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-4" }), " Verify & send"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setStep("review"),
							className: "mt-2 text-xs text-muted-foreground hover:text-foreground",
							children: "Cancel"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 p-3 rounded-xl bg-muted/50 text-center text-[10px] text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "size-3 inline mr-1" }),
						" Demo PIN: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono font-bold text-foreground",
							children: "1234"
						})
					]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid lg:grid-cols-5 gap-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-3 space-y-5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: cn("p-6 rounded-2xl border shadow-card transition-all duration-300", step === "review" ? "bg-gradient-to-br from-primary/5 to-transparent border-primary/20" : "bg-card border-border"),
						children: [step === "form" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 mb-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "size-10 rounded-xl bg-primary/10 grid place-items-center",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banknote, { className: "size-5 text-primary" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold font-display",
										children: "New payment"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Fill in the details below"
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[11px] font-semibold uppercase tracking-widest text-muted-foreground",
									children: "From account"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: form.from,
									onChange: (e) => setForm((f) => ({
										...f,
										from: e.target.value
									})),
									className: "mt-1.5 w-full h-12 px-4 rounded-xl bg-muted border border-border text-sm focus:border-primary focus:outline-none",
									children: checking.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: a.id,
										children: [
											a.bank,
											" · ",
											a.name,
											" — ",
											currency(Math.abs(a.balance))
										]
									}, a.id))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[11px] font-semibold uppercase tracking-widest text-muted-foreground",
									children: "Recipient"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative mt-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: form.to,
										onChange: (e) => setForm((f) => ({
											...f,
											to: e.target.value
										})),
										placeholder: "Name, UPI ID, phone, or account",
										className: "w-full h-12 pl-10 pr-3 rounded-xl bg-muted border border-border text-sm focus:border-primary focus:outline-none"
									})]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-semibold uppercase tracking-widest text-muted-foreground",
											children: "Amount"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative mt-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-semibold",
												children: "$"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: form.amount,
												onChange: (e) => setForm((f) => ({
													...f,
													amount: e.target.value
												})),
												placeholder: "0.00",
												type: "number",
												step: "0.01",
												className: "w-full h-12 pl-8 pr-3 rounded-xl bg-muted border border-border text-lg font-bold focus:border-primary focus:outline-none"
											})]
										}),
										insufficient && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-xs text-destructive flex items-center gap-1",
											children: "Insufficient balance"
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[11px] font-semibold uppercase tracking-widest text-muted-foreground",
										children: "Frequency"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: form.frequency,
										onChange: (e) => setForm((f) => ({
											...f,
											frequency: e.target.value
										})),
										className: "mt-1.5 w-full h-12 px-3 rounded-xl bg-muted border border-border text-sm focus:border-primary focus:outline-none",
										children: FREQUENCIES.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: f,
											children: f
										}, f))
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[11px] font-semibold uppercase tracking-widest text-muted-foreground",
										children: "Schedule date"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: form.date,
										onChange: (e) => setForm((f) => ({
											...f,
											date: e.target.value
										})),
										type: "date",
										className: "mt-1.5 w-full h-12 px-3 rounded-xl bg-muted border border-border text-sm focus:border-primary focus:outline-none"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[11px] font-semibold uppercase tracking-widest text-muted-foreground",
										children: "Reference (optional)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: form.reference,
										onChange: (e) => setForm((f) => ({
											...f,
											reference: e.target.value
										})),
										placeholder: "Rent, Invoice #123",
										className: "mt-1.5 w-full h-12 px-3 rounded-xl bg-muted border border-border text-sm focus:border-primary focus:outline-none"
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: review,
									disabled: !form.from || !form.to || !form.amount || insufficient,
									className: "w-full h-12 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2 mt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" }), " Continue"]
								})
							]
						}), step === "review" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4 animate-in fade-in-0 slide-in-from-right-2 duration-300",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 mb-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setStep("form"),
										className: "size-9 rounded-lg bg-muted grid place-items-center hover:bg-muted/70 transition-colors",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-4" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold font-display",
										children: "Review payment"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-5 rounded-xl bg-gradient-to-br from-primary/5 to-transparent border border-primary/10 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] uppercase tracking-widest text-muted-foreground",
											children: "Amount"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-4xl font-bold font-display mt-1",
											children: currency(amount)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground mt-1",
											children: ["sending to ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold text-foreground",
												children: form.to
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2 text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
											label: "From",
											value: `${fromAcct?.name} (${fromAcct?.bank})`
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
											label: "To",
											value: form.to
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
											label: "Frequency",
											value: form.frequency
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
											label: "Scheduled",
											value: new Date(form.date).toLocaleDateString()
										}),
										form.reference && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
											label: "Reference",
											value: form.reference
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 p-3 rounded-lg bg-accent/5 border border-accent/10 text-xs text-accent-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "size-4 shrink-0" }), " You'll be asked to enter your UPI PIN on the next screen."]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setStep("form"),
										className: "flex-1 h-12 rounded-xl border border-border text-sm font-semibold hover:bg-muted",
										children: "Edit"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: requestPin,
										disabled: createPayment.isPending,
										className: "flex-1 h-12 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2",
										children: createPayment.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }), " Processing..."] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-4" }), " Proceed to PIN"] })
									})]
								})
							]
						})]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-2 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-5 rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 mb-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "size-10 rounded-xl bg-primary/15 grid place-items-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "size-5 text-primary" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-bold font-display",
									children: "Secured by UPI PIN"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-muted-foreground",
									children: "End-to-end encrypted"
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground leading-relaxed",
								children: "Every payment is protected by your 4-digit UPI PIN. Funds are routed through the optimal channel based on recipient, amount, and timing."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-5 bg-card border border-border rounded-xl",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 mb-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "size-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold uppercase tracking-widest text-muted-foreground",
									children: "Recent payments"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [recentPayments.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "No payments yet"
								}), recentPayments.slice(0, 5).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between py-2 border-b border-border/50 last:border-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium truncate",
											children: p.recipient
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-muted-foreground",
											children: p.status
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cn("text-sm font-semibold tabular-nums", p.amount > 0 ? "text-destructive" : ""),
										children: currency(p.amount)
									})]
								}, p.id))]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-5 bg-card border border-border rounded-xl",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 mb-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "size-4 text-accent-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold uppercase tracking-widest text-muted-foreground",
									children: "Quick pay"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [
									{
										label: "Rent",
										val: "1800"
									},
									{
										label: "Electric",
										val: "95"
									},
									{
										label: "Water",
										val: "42"
									},
									{
										label: "Phone",
										val: "79"
									}
								].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => fillQuick(p.label, p.val),
									className: "p-3 rounded-xl bg-muted hover:bg-primary hover:text-primary-foreground transition-all text-left",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold",
										children: p.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[10px] text-muted-foreground",
										children: [
											"$",
											p.val,
											"/mo"
										]
									})]
								}, p.label))
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {})
		]
	});
}
function Row({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center justify-between py-2 border-b border-border/30 last:border-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs font-semibold",
			children: value
		})]
	});
}
//#endregion
export { Payments as component };
