import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/python-client-CZCjVuGw.js
var BASE = processModule.env.FRAUD_SERVICE_URL ?? "http://127.0.0.1:8787";
async function post(path, body, timeoutMs = 1e4) {
	const res = await fetch(BASE + path, {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify(body),
		signal: AbortSignal.timeout(timeoutMs)
	});
	if (!res.ok) throw new Error(`fraud engine ${res.status}: ${await res.text().catch(() => "")}`);
	return await res.json();
}
function scoreBatchPy(userId, transactions) {
	return post("/score", {
		userId,
		transactions
	});
}
function reviewAlertPy(userId, alertId, status) {
	return post("/review", {
		userId,
		alertId,
		status
	});
}
//#endregion
export { reviewAlertPy, scoreBatchPy };
