import { i as __toESM, r as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D7D4PA-g.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/prefs-Tipdh1SP.js
var prefs_Tipdh1SP_exports = /* @__PURE__ */ __exportAll({
	a: () => hydratePrefs,
	c: () => setPref,
	i: () => getPrefs,
	l: () => systemPrefersDark,
	n: () => LANGUAGES,
	o: () => prefs_exports,
	r: () => formatAmount,
	s: () => resetPrefs,
	t: () => CURRENCIES,
	u: () => usePrefs
});
var import_react = /* @__PURE__ */ __toESM(require_react());
var prefs_exports = /* @__PURE__ */ __exportAll$1({
	CURRENCIES: () => CURRENCIES,
	DEFAULT_PREFS: () => DEFAULT_PREFS,
	LANGUAGES: () => LANGUAGES,
	activeCurrency: () => activeCurrency,
	applyToDocument: () => applyToDocument,
	formatAmount: () => formatAmount,
	getPrefs: () => getPrefs,
	hydratePrefs: () => hydratePrefs,
	resetPrefs: () => resetPrefs,
	setPref: () => setPref,
	systemPrefersDark: () => systemPrefersDark,
	usePrefs: () => usePrefs
});
var DEFAULT_PREFS = {
	pushNotifications: true,
	emailDigests: true,
	billReminders: true,
	twoFactor: true,
	twoFactorLargeTransfers: true,
	biometric: false,
	currency: "GBP",
	language: "en",
	theme: "system",
	compact: false,
	profileName: null,
	profilePhone: "+1 (415) 555-0199",
	profileAddress: "San Francisco, CA",
	recommendations: {},
	revokedDevices: [],
	readNotifications: [],
	dismissedNotifications: [],
	voiceAutoSpeak: false,
	voiceHandsFree: false,
	voiceLang: "en-US"
};
var CURRENCIES = {
	USD: {
		symbol: "$",
		locale: "en-US",
		label: "USD ($)"
	},
	EUR: {
		symbol: "€",
		locale: "de-DE",
		label: "EUR (€)"
	},
	GBP: {
		symbol: "£",
		locale: "en-GB",
		label: "GBP (£)"
	},
	INR: {
		symbol: "₹",
		locale: "en-IN",
		label: "INR (₹)"
	}
};
var LANGUAGES = {
	en: "English",
	es: "Español",
	fr: "Français"
};
var KEY = "finos.prefs";
var listeners = /* @__PURE__ */ new Set();
var state = DEFAULT_PREFS;
var hydrated = false;
function emit() {
	for (const l of listeners) l();
}
function getPrefs() {
	return state;
}
function setPref(key, value) {
	state = {
		...state,
		[key]: value
	};
	try {
		localStorage.setItem(KEY, JSON.stringify(state));
	} catch {}
	applyToDocument();
	emit();
}
function resetPrefs() {
	state = DEFAULT_PREFS;
	try {
		localStorage.removeItem(KEY);
	} catch {}
	applyToDocument();
	emit();
}
/** Read stored prefs and apply them. Call once, after hydration. */
function hydratePrefs() {
	if (hydrated) return;
	hydrated = true;
	try {
		const raw = localStorage.getItem(KEY);
		if (raw) state = {
			...DEFAULT_PREFS,
			...JSON.parse(raw)
		};
	} catch {}
	applyToDocument();
	emit();
	window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener("change", () => {
		if (state.theme === "system") applyToDocument();
	});
}
function systemPrefersDark() {
	if (typeof window === "undefined") return false;
	return window.matchMedia?.("(prefers-color-scheme: dark)").matches === true;
}
/** The two prefs with a visual effect: theme and density. */
function applyToDocument() {
	if (typeof document === "undefined") return;
	const dark = state.theme === "dark" || state.theme === "system" && systemPrefersDark();
	document.documentElement.classList.toggle("dark", dark);
	document.documentElement.classList.toggle("compact", state.compact);
}
function usePrefs() {
	return (0, import_react.useSyncExternalStore)((cb) => {
		listeners.add(cb);
		return () => listeners.delete(cb);
	}, getPrefs, () => DEFAULT_PREFS);
}
function activeCurrency() {
	return CURRENCIES[state.currency] ?? CURRENCIES.USD;
}
function formatAmount(n, opts = {}) {
	const { symbol, locale } = activeCurrency();
	const abs = Math.abs(n);
	const formatted = opts.compact ? new Intl.NumberFormat(locale, {
		notation: "compact",
		maximumFractionDigits: 1
	}).format(abs) : new Intl.NumberFormat(locale, {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	}).format(abs);
	return `${opts.sign ? n < 0 ? "−" : "+" : n < 0 ? "−" : ""}${symbol}${formatted}`;
}
//#endregion
export { hydratePrefs as a, setPref as c, getPrefs as i, systemPrefersDark as l, LANGUAGES as n, prefs_Tipdh1SP_exports as o, formatAmount as r, resetPrefs as s, CURRENCIES as t, usePrefs as u };
