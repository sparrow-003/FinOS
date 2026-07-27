import { r as formatAmount } from "./prefs-Tipdh1SP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/finos-data-BLqsQJS8.js
var riskLevel = (r) => r >= 70 ? "high" : r >= 40 ? "medium" : r >= 20 ? "low" : "safe";
var currency = (n, opts = {}) => formatAmount(n, opts);
var categoryColor = (c) => ({
	groceries: "hsl(160 84% 39%)",
	dining: "hsl(24 95% 53%)",
	fuel: "hsl(48 96% 50%)",
	shopping: "hsl(215 89% 47%)",
	entertainment: "hsl(268 83% 58%)",
	utilities: "hsl(199 100% 40%)",
	rent: "hsl(340 82% 52%)",
	salary: "hsl(160 84% 39%)",
	transfer: "hsl(220 9% 46%)",
	subscription: "hsl(280 60% 50%)",
	health: "hsl(0 84% 60%)",
	travel: "hsl(190 90% 45%)",
	education: "hsl(45 93% 47%)",
	investment: "hsl(150 60% 40%)",
	other: "hsl(220 9% 46%)"
})[c];
//#endregion
export { currency as n, riskLevel as r, categoryColor as t };
