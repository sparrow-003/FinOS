import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { t as createSsrRpc } from "./createSsrRpc-Cu-NhTpw.mjs";
import { a as objectType, i as numberType, r as enumType, s as stringType, t as arrayType } from "../_libs/zod.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-FaP17-KR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ml.functions-B5MLrnpo.js
var getPrediction = createServerFn({ method: "POST" }).validator(objectType({
	values: arrayType(numberType()),
	periods: numberType().optional().default(7)
})).handler(createSsrRpc("e9950d29ab0b7cb8b15fc5b40e10fd62693d1fe072611691613eef6bbab5c84b"));
createServerFn({ method: "POST" }).validator(objectType({
	merchant: stringType(),
	amount: numberType(),
	description: stringType().optional().default("")
})).handler(createSsrRpc("9d9c32aec29fb047fc2f0c840dcaf9a54fa812b7ce2acf12d29073949aa20c08"));
createServerFn({ method: "POST" }).validator(objectType({ transactions: arrayType(objectType({
	amount: numberType(),
	merchant: stringType(),
	description: stringType().optional(),
	date: stringType()
})) })).handler(createSsrRpc("cfbe1aac6d35eeedeb09435953050bc66f2c731887ad20a435e701b92be5b626"));
createServerFn({ method: "POST" }).validator(objectType({
	transactions: arrayType(objectType({
		amount: numberType(),
		date: stringType()
	})),
	months: numberType().optional().default(12)
})).handler(createSsrRpc("22000cdab57235606499fe499b58aaa48c73dbb91ef20667b9d156d12b85a626"));
var getRecurringTxns = createServerFn({ method: "POST" }).validator(objectType({ transactions: arrayType(objectType({
	merchant: stringType(),
	amount: numberType(),
	date: stringType()
})) })).handler(createSsrRpc("c085a54ac84e06ee1f6dce3da4751c5f63948bac5740a4fed53cfe9360eace47"));
var getCategoryPredictions = createServerFn({ method: "POST" }).validator(objectType({ transactions: arrayType(objectType({
	amount: numberType(),
	merchant: stringType(),
	description: stringType().optional(),
	date: stringType()
})) })).handler(createSsrRpc("56cf1f6ca6aba8e5d22cd01eb8503806b40eab42b750d6a058f876149eac8858"));
var detectFraud = createServerFn({ method: "POST" }).validator(objectType({
	userId: stringType(),
	transactions: arrayType(objectType({
		id: stringType().optional(),
		amount: numberType(),
		merchant: stringType(),
		category: stringType().optional(),
		hour: numberType(),
		date: stringType()
	}))
})).handler(createSsrRpc("c41661a11d5e4c11202a35545e47b78395aaf86b08e2894ce631ab3b65c2a7ee"));
var reviewFraudAlert = createServerFn({ method: "POST" }).validator(objectType({
	userId: stringType(),
	alertId: stringType(),
	status: enumType([
		"reviewed",
		"dismissed",
		"open"
	])
})).handler(createSsrRpc("64eada12aed12a715d83856e73e0554fa8e5e7c9d993e0a77985428578feda8b"));
var chatMessage = createServerFn({ method: "POST" }).validator(objectType({
	message: stringType(),
	context: objectType({
		userName: stringType().optional(),
		accountsCount: numberType().optional(),
		monthlyIncome: numberType().optional(),
		monthlyExpenses: numberType().optional(),
		monthlySavings: numberType().optional(),
		savingsRate: numberType().optional(),
		healthScore: numberType().optional(),
		flaggedTxns: numberType().optional(),
		lastSyncAt: stringType().optional()
	})
})).handler(createSsrRpc("c2eb9497a64ed3ab1bb78d0046281a9bc1ccd2fd854468495c69d9309a410edc"));
var chatFeedback = createServerFn({ method: "POST" }).validator(objectType({
	message: stringType(),
	correctResponse: stringType()
})).handler(createSsrRpc("3dcd4e34eefb05e285f14ee83957f291b45deb513d4a67266f7505c62aba6d5e"));
createServerFn({ method: "GET" }).handler(createSsrRpc("7b9e1897e4e87d26f154f2cf671834a2c4722afe39f984598d810024f998920f"));
var storeApiKey = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator(objectType({
	key: stringType(),
	value: stringType()
})).handler(createSsrRpc("6d1515e82f4b716cc4cfa49a4def8c1749bd0ecc6eedb3272e0fc4f9bcbbdd6c"));
var getApiKey = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).validator(objectType({ key: stringType() })).handler(createSsrRpc("e8a6c32548bc4a407a0640aa97636d0650554ad26dd07e242277a522cad5e105"));
//#endregion
export { chatFeedback, chatMessage, detectFraud, getApiKey, getCategoryPredictions, getPrediction, getRecurringTxns, reviewFraudAlert, storeApiKey };
