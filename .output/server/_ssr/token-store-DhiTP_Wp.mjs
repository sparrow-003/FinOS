import { r as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D7D4PA-g.mjs";
import processModule from "node:process";
import { Buffer } from "node:buffer";
//#region node_modules/.nitro/vite/services/ssr/assets/token-store-DhiTP_Wp.js
var token_store_DhiTP_Wp_exports = /* @__PURE__ */ __exportAll({
	i: () => token_store_exports,
	n: () => getCredentials,
	r: () => getTokenUrl,
	t: () => getAccessToken
});
var token_store_exports = /* @__PURE__ */ __exportAll$1({
	getAccessToken: () => getAccessToken,
	getCredentials: () => getCredentials,
	getTokenUrl: () => getTokenUrl,
	loginWithCredentials: () => loginWithCredentials
});
var memoryToken = null;
function domain() {
	return processModule.env.BANK_API_DOMAIN ?? "obiebank-sbx.banfico.io";
}
function tenant() {
	return processModule.env.BANK_API_TENANT ?? "provider";
}
function clientId() {
	return processModule.env.BANK_CLIENT_ID ?? "corebank-spa";
}
function clientSecret() {
	return processModule.env.BANK_CLIENT_SECRET ?? "corebank-spa-password";
}
function username() {
	return processModule.env.BANK_USERNAME ?? "";
}
function password() {
	return processModule.env.BANK_PASSWORD ?? "";
}
function basicAuth(cid, secret) {
	return `Basic ${Buffer.from(`${cid}:${secret}`, "utf-8").toString("base64")}`;
}
function getCredentials() {
	return {
		domain: domain(),
		tenant: tenant(),
		clientId: clientId(),
		clientSecret: clientSecret(),
		username: username(),
		password: password()
	};
}
function getTokenUrl() {
	return `https://auth.${domain()}/auth/realms/${tenant()}/protocol/openid-connect/token`;
}
function basicHeader() {
	return basicAuth(clientId(), clientSecret());
}
/**
* Password grant with client_id/client_secret in the body — the exact form the
* Hackathon Mock Bank Postman collection uses. Returns the parsed error text on
* failure so a wrong password shows a real message instead of a silent fallback.
*/
async function passwordGrant(url, u, p) {
	const body = new URLSearchParams({
		grant_type: "password",
		client_id: clientId(),
		client_secret: clientSecret(),
		username: u,
		password: p
	});
	const res = await fetch(url, {
		method: "POST",
		headers: { "Content-Type": "application/x-www-form-urlencoded" },
		body,
		signal: AbortSignal.timeout(2e4)
	});
	if (!res.ok) {
		const raw = await res.text().catch(() => "");
		let detail = raw.slice(0, 200);
		try {
			const j = JSON.parse(raw);
			detail = j.error_description ?? j.error ?? detail;
		} catch {}
		return { error: `${res.status} ${detail || res.statusText}` };
	}
	const d = await res.json();
	return { token: {
		accessToken: d.access_token,
		refreshToken: d.refresh_token ?? "",
		expiresAt: Date.now() + (d.expires_in ?? 300) * 1e3 - 3e4
	} };
}
async function tryPasswordGrant(url) {
	const u = username();
	const p = password();
	if (!u && !p) return null;
	const result = await passwordGrant(url, u, p);
	if ("error" in result) {
		console.error(`[bank-auth] password grant failed: ${result.error}`);
		return null;
	}
	return result.token;
}
/**
* Signs in with credentials supplied at runtime (the login form). On success the
* token becomes the app's active token, so every page then reads that user's data.
*/
async function loginWithCredentials(u, p) {
	const result = await passwordGrant(getTokenUrl(), u.trim(), p);
	if ("error" in result) throw new Error(`Bank rejected these credentials: ${result.error}`);
	const res = await fetch(`https://core-api.${domain()}/api/obie-aisp/v4.0/accounts?type=domestic`, {
		headers: {
			Authorization: `Bearer ${result.token.accessToken}`,
			Accept: "application/json, text/plain, */*"
		},
		signal: AbortSignal.timeout(2e4)
	});
	if (!res.ok) throw new Error(`Signed in, but the accounts API returned ${res.status}`);
	const body = await res.json();
	memoryToken = result.token;
	u.trim();
	return {
		expiresIn: Math.max(0, Math.round((result.token.expiresAt - Date.now()) / 1e3)),
		accounts: body.Data?.Account?.length ?? 0
	};
}
async function tryClientGrant(url) {
	const body = new URLSearchParams({ grant_type: "client_credentials" });
	const res = await fetch(url, {
		method: "POST",
		headers: {
			"Content-Type": "application/x-www-form-urlencoded",
			Authorization: basicHeader()
		},
		body
	});
	if (!res.ok) return null;
	const d = await res.json();
	return {
		accessToken: d.access_token,
		refreshToken: d.refresh_token ?? "",
		expiresAt: Date.now() + (d.expires_in ?? 300) * 1e3 - 3e4
	};
}
async function tryRefresh(url) {
	if (!memoryToken?.refreshToken) return null;
	const body = new URLSearchParams({
		grant_type: "refresh_token",
		refresh_token: memoryToken.refreshToken
	});
	const res = await fetch(url, {
		method: "POST",
		headers: {
			"Content-Type": "application/x-www-form-urlencoded",
			Authorization: basicHeader()
		},
		body
	});
	if (!res.ok) return null;
	const d = await res.json();
	return {
		accessToken: d.access_token,
		refreshToken: d.refresh_token ?? memoryToken.refreshToken,
		expiresAt: Date.now() + (d.expires_in ?? 300) * 1e3 - 3e4
	};
}
async function getAccessToken() {
	if (memoryToken && Date.now() < memoryToken.expiresAt) return memoryToken.accessToken;
	const url = getTokenUrl();
	const token = await tryRefresh(url) ?? await tryPasswordGrant(url) ?? await tryClientGrant(url);
	if (!token) throw new Error("Bank auth failed — no valid credentials or grant type works");
	memoryToken = token;
	return token.accessToken;
}
//#endregion
export { getCredentials as n, token_store_DhiTP_Wp_exports as r, getAccessToken as t };
