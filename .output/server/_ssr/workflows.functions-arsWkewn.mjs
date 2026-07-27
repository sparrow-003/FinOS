import { r as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D7D4PA-g.mjs";
import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { t as createSsrRpc } from "./createSsrRpc-Cu-NhTpw.mjs";
import { a as objectType, c as unionType, i as numberType, n as booleanType, o as recordType, r as enumType, s as stringType, t as arrayType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/workflows.functions-arsWkewn.js
var workflows_functions_arsWkewn_exports = /* @__PURE__ */ __exportAll({
	a: () => listRules,
	c: () => runWorkflow,
	d: () => workflows_functions_exports,
	i: () => deleteWorkflow,
	l: () => toggleRule,
	n: () => createWorkflow,
	o: () => listWorkflows,
	r: () => deleteRule,
	s: () => previewRule,
	t: () => createRule,
	u: () => toggleWorkflow
});
var workflows_functions_exports = /* @__PURE__ */ __exportAll$1({
	createRule: () => createRule,
	createWorkflow: () => createWorkflow,
	deleteRule: () => deleteRule,
	deleteWorkflow: () => deleteWorkflow,
	listRules: () => listRules,
	listWorkflows: () => listWorkflows,
	previewRule: () => previewRule,
	runWorkflow: () => runWorkflow,
	toggleRule: () => toggleRule,
	toggleWorkflow: () => toggleWorkflow
});
var conditionSchema = objectType({
	field: stringType(),
	op: stringType(),
	value: unionType([stringType(), numberType()]).optional(),
	value2: unionType([stringType(), numberType()]).optional()
});
var actionSchema = objectType({
	type: stringType(),
	params: recordType(unionType([stringType(), numberType()])).default({})
});
var ruleConfigSchema = objectType({
	conditions: arrayType(conditionSchema).default([]),
	logic: enumType(["and", "or"]).default("and"),
	actions: arrayType(actionSchema).default([])
});
var workflowConfigSchema = ruleConfigSchema.extend({ trigger: objectType({
	type: stringType(),
	params: recordType(unionType([stringType(), numberType()])).default({})
}) });
var listWorkflows = createServerFn({ method: "GET" }).handler(createSsrRpc("e9793718171dca0e80a9ed6f479607bda469dfe81c31f1411ca7249491552da8"));
var toggleWorkflow = createServerFn({ method: "POST" }).validator(objectType({
	id: stringType(),
	enabled: booleanType()
})).handler(createSsrRpc("1dd4b723e80b32bad7cddcad74508b797009db0d994fabfafc0963fabf8cec81"));
/**
* Runs a workflow for real: evaluates its trigger and conditions against live
* data, then applies the effects. `dryRun` stops before anything is written, so
* the builder and the AI can show the user exactly what would happen first.
*/
var runWorkflow = createServerFn({ method: "POST" }).validator(objectType({
	id: stringType(),
	dryRun: booleanType().optional()
})).handler(createSsrRpc("a72c281e03ea03bb05d2a56f9f338b5a7d2b5b232eefebe234493a040fbc8952"));
/**
* Pulls the live data the engine evaluates against.
*
* Transactions and accounts come from the same snapshot the rest of the app
* reads — it already merges the OBIE bank feed with manual payments, resolves
* the debit/credit sign and attaches risk scores. Querying the raw tables here
* would mean re-deriving all of that, and getting it subtly different.
*/
/** Turns one planned effect into a real write. */
var createWorkflow = createServerFn({ method: "POST" }).validator(objectType({
	name: stringType().min(1),
	trigger: stringType().min(1),
	action: stringType().min(1),
	enabled: booleanType().optional(),
	config: workflowConfigSchema.optional()
})).handler(createSsrRpc("2b5ce62b75ce7cce0c68f3e52423470f6a55d7d1ff7f6cc6368316e35b2a82ad"));
var deleteWorkflow = createServerFn({ method: "POST" }).validator(objectType({ id: stringType() })).handler(createSsrRpc("a3760f42bde32535c4dd2248830f4a6d7ee7bf9e84533cd04784e6d3e6fda87d"));
var listRules = createServerFn({ method: "GET" }).handler(createSsrRpc("e37cdf0e95d8def2becc65943536538017db6db01fc541511e0503dc2432eba6"));
var toggleRule = createServerFn({ method: "POST" }).validator(objectType({
	id: stringType(),
	enabled: booleanType()
})).handler(createSsrRpc("0baa95f36446222e1e26b524c3be06f32191d6e89048086f1eef17c95999523a"));
var createRule = createServerFn({ method: "POST" }).validator(objectType({
	when: stringType().min(1),
	then: stringType().min(1),
	enabled: booleanType().optional(),
	config: ruleConfigSchema.optional()
})).handler(createSsrRpc("4285b591f4ff18cedda6b1fc720c54fe6a88f5f0aaa0d6dee0c21e07d759331d"));
/**
* Evaluates a rule config against the user's real transactions without saving
* anything — powers the "this matches 14 of your transactions" preview in the
* builder and the same answer when the AI proposes a rule.
*/
var previewRule = createServerFn({ method: "POST" }).validator(objectType({
	config: ruleConfigSchema,
	limit: numberType().min(1).max(50).optional()
})).handler(createSsrRpc("fc06852b2405f05f92e0952bbce68d5861d63f7d95296d7d17b1bf7cc5f8c039"));
var deleteRule = createServerFn({ method: "POST" }).validator(objectType({ id: stringType() })).handler(createSsrRpc("68434e7c8eacd436f5844f7290ed25ba802bee429fe81b68c46b9c07a71efbd2"));
//#endregion
export { listRules as a, runWorkflow as c, workflows_functions_arsWkewn_exports as d, deleteWorkflow as i, toggleRule as l, createWorkflow as n, listWorkflows as o, deleteRule as r, previewRule as s, createRule as t, toggleWorkflow as u };
