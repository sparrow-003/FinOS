import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/use-rate-limit-CKEqgVY2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
function useRateLimit(fn, maxCalls, timeWindow) {
	const calls = (0, import_react.useRef)([]);
	return {
		call: (0, import_react.useCallback)((...args) => {
			const now = Date.now();
			calls.current = calls.current.filter((t) => now - t < timeWindow);
			if (calls.current.length >= maxCalls) return void 0;
			calls.current.push(now);
			return fn(...args);
		}, [
			fn,
			maxCalls,
			timeWindow
		]),
		reset: (0, import_react.useCallback)(() => {
			calls.current = [];
		}, []),
		remaining: (0, import_react.useCallback)(() => {
			const now = Date.now();
			calls.current = calls.current.filter((t) => now - t < timeWindow);
			return maxCalls - calls.current.length;
		}, [maxCalls, timeWindow])
	};
}
//#endregion
export { useRateLimit as t };
