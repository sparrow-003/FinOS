import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { Kt as ArrowRight, L as Plus, R as Play, ht as Funnel, n as X, t as Zap } from "../_libs/lucide-react.mjs";
import { ACTIONS, DAYS_OF_WEEK, FIELDS, OPERATORS, SEVERITIES, TRIGGERS, actionSpec, fieldSpec, operatorsFor, triggerSpec } from "./schema-cxp4VYf3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/automation-builder-qQpraBIW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var selectClass = "h-10 px-3 rounded-lg bg-muted border border-border text-sm font-medium focus:border-primary focus:outline-none min-w-0";
var inputClass = "h-10 px-3 rounded-lg bg-muted border border-border text-sm focus:border-primary focus:outline-none min-w-0 w-full";
function optionsForKind(kind, opts) {
	switch (kind) {
		case "category": return opts.categories ?? [];
		case "merchant": return opts.merchants ?? [];
		case "account": return opts.accounts ?? [];
		case "goal": return opts.goals ?? [];
		case "dayOfWeek": return DAYS_OF_WEEK;
		case "severity": return SEVERITIES;
		default: return null;
	}
}
/**
* One value input, shaped by the kind of thing being entered. This is the piece
* that makes an amount feel like money and a category feel like a choice.
*/
function ValueInput({ kind, value, onChange, options, placeholder, min, max }) {
	if (kind === "none") return null;
	const list = optionsForKind(kind, options);
	if (list && (kind === "dayOfWeek" || kind === "severity")) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
		className: cn(selectClass, "flex-1"),
		value: String(value ?? ""),
		onChange: (e) => onChange(e.target.value),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
			value: "",
			children: "Choose…"
		}), list.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
			value: o,
			children: o
		}, o))]
	});
	if (list) {
		const listId = `opts-${kind}-${list.length}`;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass,
				list: listId,
				value: String(value ?? ""),
				placeholder: placeholder ?? `Pick or type a ${kind}`,
				onChange: (e) => onChange(e.target.value)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
				id: listId,
				children: list.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: o }, o))
			})]
		});
	}
	if (kind === "money" || kind === "percent" || kind === "number" || kind === "dayOfMonth") {
		const prefix = kind === "money" ? "$" : null;
		const suffix = kind === "percent" ? "%" : null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex-1 min-w-0",
			children: [
				prefix && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground",
					children: prefix
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "number",
					inputMode: "decimal",
					className: cn(inputClass, prefix && "pl-7", suffix && "pr-7"),
					value: value === void 0 || value === "" ? "" : String(value),
					min,
					max,
					placeholder: placeholder ?? "0",
					onChange: (e) => onChange(e.target.value === "" ? "" : Number(e.target.value))
				}),
				suffix && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground",
					children: suffix
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		className: cn(inputClass, "flex-1"),
		value: String(value ?? ""),
		placeholder: placeholder ?? "Enter a value",
		onChange: (e) => onChange(e.target.value)
	});
}
function ConditionRows({ conditions, logic, onChange, onLogicChange, options }) {
	const update = (i, patch) => {
		const next = [...conditions];
		next[i] = {
			...next[i],
			...patch
		};
		onChange(next);
	};
	const changeField = (i, field) => {
		const ops = operatorsFor(field);
		update(i, {
			field,
			op: ops[0]?.key ?? "eq",
			value: void 0,
			value2: void 0
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [
			conditions.map((c, i) => {
				const spec = fieldSpec(c.field);
				const ops = operatorsFor(c.field);
				const arity = OPERATORS[c.op]?.arity ?? 1;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [
						i > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onLogicChange(logic === "and" ? "or" : "and"),
								className: "px-2.5 py-1 rounded-md bg-primary/10 text-primary text-[11px] font-bold uppercase tracking-wider hover:bg-primary/20",
								title: "Switch between and / or",
								children: logic
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] text-muted-foreground",
								children: logic === "and" ? "all conditions must match" : "any condition can match"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-card border border-border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									className: selectClass,
									value: c.field,
									onChange: (e) => changeField(i, e.target.value),
									children: FIELDS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: f.key,
										children: f.label
									}, f.key))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									className: selectClass,
									value: c.op,
									onChange: (e) => update(i, {
										op: e.target.value,
										value2: void 0
									}),
									children: ops.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: o.key,
										children: o.label
									}, o.key))
								}),
								arity >= 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ValueInput, {
									kind: spec?.kind ?? "text",
									value: c.value,
									onChange: (v) => update(i, { value: v }),
									options
								}),
								arity === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "and"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ValueInput, {
									kind: spec?.kind ?? "text",
									value: c.value2,
									onChange: (v) => update(i, { value2: v }),
									options
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onChange(conditions.filter((_, x) => x !== i)),
									className: "size-8 rounded-lg grid place-items-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0",
									"aria-label": "Remove condition",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" })
								})
							]
						}),
						spec?.hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-muted-foreground pl-1",
							children: spec.hint
						})
					]
				}, i);
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => onChange([...conditions, {
					field: "amount",
					op: "gt",
					value: ""
				}]),
				className: "inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-muted border border-dashed border-border text-xs font-semibold text-muted-foreground hover:border-primary/40 hover:text-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3.5" }), " Add condition"]
			}),
			conditions.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-muted-foreground",
				children: "No conditions means every transaction matches."
			})
		]
	});
}
function ParamInput({ spec, value, onChange, options }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex flex-col gap-1 min-w-0 flex-1",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-[10px] font-semibold uppercase tracking-widest text-muted-foreground",
				children: [spec.label, spec.required ? " *" : ""]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ValueInput, {
					kind: spec.kind,
					value: value ?? spec.default,
					onChange,
					options,
					min: spec.min,
					max: spec.max,
					placeholder: spec.hint
				})
			}),
			spec.hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-[10px] text-muted-foreground",
				children: spec.hint
			})
		]
	});
}
function ActionRows({ actions, onChange, options }) {
	const grouped = (0, import_react.useMemo)(() => {
		const groups = {};
		for (const a of ACTIONS) (groups[a.group] ??= []).push(a);
		return groups;
	}, []);
	const setType = (i, type) => {
		const spec = actionSpec(type);
		const params = {};
		for (const p of spec?.params ?? []) if (p.default !== void 0) params[p.key] = p.default;
		const next = [...actions];
		next[i] = {
			type,
			params
		};
		onChange(next);
	};
	const setParam = (i, key, v) => {
		const next = [...actions];
		next[i] = {
			...next[i],
			params: {
				...next[i].params,
				[key]: v
			}
		};
		onChange(next);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [actions.map((a, i) => {
			const spec = actionSpec(a.type);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-3 rounded-xl bg-card border border-border space-y-2.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3.5 text-primary shrink-0" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: cn(selectClass, "flex-1"),
								value: a.type,
								onChange: (e) => setType(i, e.target.value),
								children: Object.entries(grouped).map(([group, list]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
									label: group,
									children: list.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: s.key,
										children: s.label
									}, s.key))
								}, group))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onChange(actions.filter((_, x) => x !== i)),
								className: "size-8 rounded-lg grid place-items-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0",
								"aria-label": "Remove action",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" })
							})
						]
					}),
					spec && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-muted-foreground",
						children: spec.description
					}),
					spec && spec.params.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-3",
						children: spec.params.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParamInput, {
							spec: p,
							value: a.params?.[p.key],
							onChange: (v) => setParam(i, p.key, v),
							options
						}, p.key))
					}),
					spec?.mutates && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[10px] text-amber-500 font-medium",
						children: "This action changes your data when it runs."
					})
				]
			}, i);
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => setType(actions.length, "alert"),
			className: "inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-muted border border-dashed border-border text-xs font-semibold text-muted-foreground hover:border-primary/40 hover:text-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3.5" }), " Add action"]
		})]
	});
}
function TriggerRow({ trigger, onChange, options }) {
	const spec = triggerSpec(trigger.type);
	const setType = (type) => {
		const next = triggerSpec(type);
		const params = {};
		for (const p of next?.params ?? []) if (p.default !== void 0) params[p.key] = p.default;
		onChange({
			type,
			params
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-3 rounded-xl bg-card border border-border space-y-2.5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "size-3.5 text-primary shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: cn(selectClass, "flex-1"),
					value: trigger.type,
					onChange: (e) => setType(e.target.value),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
							label: "When something happens",
							children: TRIGGERS.filter((t) => t.kind === "event").map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: t.key,
								children: t.label
							}, t.key))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
							label: "On a schedule",
							children: TRIGGERS.filter((t) => t.kind === "schedule").map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: t.key,
								children: t.label
							}, t.key))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
							label: "Manual",
							children: TRIGGERS.filter((t) => t.kind === "manual").map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: t.key,
								children: t.label
							}, t.key))
						})
					]
				})]
			}),
			spec && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-muted-foreground",
				children: spec.description
			}),
			spec && spec.params.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-3",
				children: spec.params.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParamInput, {
					spec: p,
					value: trigger.params?.[p.key],
					onChange: (v) => onChange({
						...trigger,
						params: {
							...trigger.params,
							[p.key]: v
						}
					}),
					options
				}, p.key))
			})
		]
	});
}
function BuilderPreview({ preview, onRun }) {
	if (!preview) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-3 rounded-xl border border-dashed border-border text-xs text-muted-foreground flex items-center justify-between gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Test it against your real transactions before saving." }), onRun && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: onRun,
			className: "inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-muted border border-border text-xs font-semibold hover:border-primary/40 shrink-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-3" }), " Test"]
		})]
	});
	if (preview.loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-3 rounded-xl border border-border text-xs text-muted-foreground",
		children: "Checking your transactions…"
	});
	if (preview.errors?.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-3 rounded-xl border border-destructive/30 bg-destructive/5 text-xs space-y-1",
		children: preview.errors.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-destructive",
			children: e
		}, i))
	});
	const matched = preview.matchCount ?? 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-3 rounded-xl border border-border bg-muted/30 space-y-2.5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 text-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Funnel, { className: "size-3.5 text-primary shrink-0" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-semibold",
						children: [
							"Matches ",
							matched,
							" of ",
							preview.scanned ?? 0,
							" transactions"
						]
					}),
					typeof preview.totalAmount === "number" && matched > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted-foreground",
						children: [
							"· $",
							preview.totalAmount.toLocaleString(),
							" involved"
						]
					}),
					onRun && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onRun,
						className: "ml-auto inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg bg-card border border-border text-[11px] font-semibold hover:border-primary/40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-3" }), " Re-test"]
					})
				]
			}),
			preview.samples && preview.samples.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-1",
				children: preview.samples.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 text-[11px] text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tabular-nums shrink-0",
							children: s.date
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium text-foreground truncate",
							children: s.merchant
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "ml-auto tabular-nums shrink-0",
							children: ["$", Math.abs(s.amount).toLocaleString()]
						})
					]
				}, i))
			}),
			preview.effects && preview.effects.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pt-2 border-t border-border space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[10px] font-semibold uppercase tracking-widest text-muted-foreground",
					children: "What it would do"
				}), preview.effects.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-[11px]",
					children: [e.summary, typeof e.amount === "number" && e.amount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-semibold text-primary",
						children: [" · $", e.amount.toLocaleString()]
					})]
				}, i))]
			})
		]
	});
}
//#endregion
export { TriggerRow as i, BuilderPreview as n, ConditionRows as r, ActionRows as t };
