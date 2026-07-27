import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { a as objectType, i as numberType, r as enumType, s as stringType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B90ckaqP.mjs";
import { getAdminDb } from "./db-DIefrluV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payments.functions-DBcnSd7y.js
var db = () => getAdminDb().then((d) => d);
var PAYMENT_CATEGORIES = [
	"payment",
	"transfer",
	"goods",
	"services",
	"bills",
	"rent",
	"groceries",
	"dining",
	"entertainment",
	"transport",
	"health",
	"education",
	"other"
];
var makeTransaction_createServerFn_handler = createServerRpc({
	id: "1c25e5f12a7b1b4052201bec1113c084609e4359fb4e835247db75aa719c7b5e",
	name: "makeTransaction",
	filename: "src/lib/payments.functions.ts"
}, (opts) => makeTransaction.__executeServer(opts));
var makeTransaction = createServerFn({ method: "POST" }).validator(objectType({
	merchant: stringType().min(1),
	amount: numberType().positive(),
	category: enumType(PAYMENT_CATEGORIES).default("payment"),
	reference: stringType().optional(),
	accountId: stringType().optional()
})).handler(makeTransaction_createServerFn_handler, async ({ data }) => {
	const { data: row, error } = await (await db()).from("payments").insert({
		recipient: data.merchant,
		amount: data.amount,
		reference: data.reference ?? `Manual: ${data.merchant}`,
		currency: "USD",
		status: "completed",
		from_account_id: data.accountId ?? null,
		created_at: (/* @__PURE__ */ new Date()).toISOString()
	}).select().single();
	if (error) throw new Error(error.message);
	return {
		...row,
		category: data.category
	};
});
var createPayment_createServerFn_handler = createServerRpc({
	id: "f97be6d4c8855fbefb907940435de663fef1cc45638a90b6e03916ec169f926e",
	name: "createPayment",
	filename: "src/lib/payments.functions.ts"
}, (opts) => createPayment.__executeServer(opts));
var createPayment = createServerFn({ method: "POST" }).validator(objectType({
	recipient: stringType(),
	amount: numberType(),
	reference: stringType().optional(),
	frequency: stringType().optional(),
	fromAccountId: stringType().optional()
})).handler(createPayment_createServerFn_handler, async ({ data }) => {
	const { data: row, error } = await (await db()).from("payments").insert({
		recipient: data.recipient,
		amount: data.amount,
		reference: data.reference,
		frequency: data.frequency,
		from_account_id: data.fromAccountId,
		currency: "USD",
		status: "completed"
	}).select().single();
	if (error) throw new Error(error.message);
	return row;
});
var listPayments_createServerFn_handler = createServerRpc({
	id: "047af6c1789eeb1dca8a6053caabe9959b2e65988487d6b69fc602d59081ffed",
	name: "listPayments",
	filename: "src/lib/payments.functions.ts"
}, (opts) => listPayments.__executeServer(opts));
var listPayments = createServerFn({ method: "GET" }).handler(listPayments_createServerFn_handler, async () => {
	const { data } = await (await db()).from("payments").select("*").order("created_at", { ascending: false });
	return data ?? [];
});
//#endregion
export { createPayment_createServerFn_handler, listPayments_createServerFn_handler, makeTransaction_createServerFn_handler };
