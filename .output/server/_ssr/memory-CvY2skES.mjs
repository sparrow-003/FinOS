import { t as __exportAll } from "./rolldown-runtime-D7D4PA-g.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/memory-CvY2skES.js
var memory_exports = /* @__PURE__ */ __exportAll({
	ChatMemory: () => ChatMemory,
	chatMemory: () => chatMemory,
	forgetFacts: () => forgetFacts,
	loadFacts: () => loadFacts,
	rememberFact: () => rememberFact
});
var MAX_MEMORY = 50;
var ChatMemory = class {
	messages = [];
	learnedPatterns = /* @__PURE__ */ new Map();
	addMessage(msg) {
		this.messages.push(msg);
		if (this.messages.length > MAX_MEMORY) this.messages = this.messages.slice(-50);
	}
	getRecent(limit = 10) {
		return this.messages.slice(-limit);
	}
	getAll() {
		return this.messages;
	}
	learn(pattern, response) {
		this.learnedPatterns.set(pattern.toLowerCase(), response);
	}
	findLearned(input) {
		const lower = input.toLowerCase();
		for (const [pattern, response] of this.learnedPatterns) if (lower.includes(pattern)) return response;
		return null;
	}
	getLearnedCount() {
		return this.learnedPatterns.size;
	}
	clear() {
		this.messages = [];
	}
};
var chatMemory = new ChatMemory();
var FACTS_KEY = "finos.chat.facts";
function loadFacts() {
	if (typeof localStorage === "undefined") return [];
	try {
		const raw = JSON.parse(localStorage.getItem(FACTS_KEY) ?? "[]");
		return Array.isArray(raw) ? raw.filter((f) => typeof f?.text === "string") : [];
	} catch {
		return [];
	}
}
function saveFacts(facts) {
	try {
		localStorage.setItem(FACTS_KEY, JSON.stringify(facts.slice(-40)));
	} catch {}
}
/** Stores one fact. Same text twice is one fact, refreshed. */
function rememberFact(text) {
	const clean = text.trim().slice(0, 240);
	if (!clean) return loadFacts();
	const next = [...loadFacts().filter((f) => f.text.toLowerCase() !== clean.toLowerCase()), {
		text: clean,
		at: Date.now()
	}];
	saveFacts(next);
	return next;
}
/** Drops facts containing `match`; no match given clears everything. */
function forgetFacts(match) {
	const before = loadFacts();
	const q = match?.trim().toLowerCase();
	const next = q ? before.filter((f) => !f.text.toLowerCase().includes(q)) : [];
	saveFacts(next);
	return before.length - next.length;
}
//#endregion
export { loadFacts as n, memory_exports as r, chatMemory as t };
