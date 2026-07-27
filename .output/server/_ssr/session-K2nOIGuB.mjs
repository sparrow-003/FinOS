//#region node_modules/.nitro/vite/services/ssr/assets/session-K2nOIGuB.js
var KEY = "finos.session";
function getSession() {
	if (typeof window === "undefined") return null;
	try {
		const raw = localStorage.getItem(KEY);
		return raw ? JSON.parse(raw) : null;
	} catch {
		return null;
	}
}
function signIn(email) {
	const s = {
		email,
		name: email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) || "Founder",
		loginAt: Date.now()
	};
	localStorage.setItem(KEY, JSON.stringify(s));
	window.dispatchEvent(new Event("finos:session"));
	return s;
}
function signOut() {
	localStorage.removeItem(KEY);
	window.dispatchEvent(new Event("finos:session"));
}
//#endregion
export { signIn as n, signOut as r, getSession as t };
