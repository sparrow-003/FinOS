import type { OBIETokenResponse } from "./types";

type StoredToken = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
};

let memoryToken: StoredToken | null = null;
// Set when someone signs in through the login form; falls back to BANK_USERNAME.
let activeUser: string | null = null;

function domain(): string {
  return process.env.BANK_API_DOMAIN ?? "obiebank-sbx.banfico.io";
}
function tenant(): string {
  return process.env.BANK_API_TENANT ?? "provider";
}
function clientId(): string {
  return process.env.BANK_CLIENT_ID ?? "corebank-spa";
}
function clientSecret(): string {
  return process.env.BANK_CLIENT_SECRET ?? "corebank-spa-password";
}
function username(): string {
  return process.env.BANK_USERNAME ?? "";
}
function password(): string {
  return process.env.BANK_PASSWORD ?? "";
}

function basicAuth(cid: string, secret: string): string {
  const encoded = Buffer.from(`${cid}:${secret}`, "utf-8").toString("base64");
  return `Basic ${encoded}`;
}

export function getCredentials() {
  return {
    domain: domain(),
    tenant: tenant(),
    clientId: clientId(),
    clientSecret: clientSecret(),
    username: username(),
    password: password(),
  };
}

export function getTokenUrl(): string {
  return `https://auth.${domain()}/auth/realms/${tenant()}/protocol/openid-connect/token`;
}

function basicHeader(): string {
  return basicAuth(clientId(), clientSecret());
}

/**
 * Password grant with client_id/client_secret in the body — the exact form the
 * Hackathon Mock Bank Postman collection uses. Returns the parsed error text on
 * failure so a wrong password shows a real message instead of a silent fallback.
 */
async function passwordGrant(url: string, u: string, p: string): Promise<{ token: StoredToken } | { error: string }> {
  const body = new URLSearchParams({
    grant_type: "password",
    client_id: clientId(),
    client_secret: clientSecret(),
    username: u,
    password: p,
  });
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) {
    const raw = await res.text().catch(() => "");
    let detail = raw.slice(0, 200);
    try {
      const j = JSON.parse(raw) as { error?: string; error_description?: string };
      detail = j.error_description ?? j.error ?? detail;
    } catch { /* keep raw text */ }
    return { error: `${res.status} ${detail || res.statusText}` };
  }
  const d = (await res.json()) as OBIETokenResponse;
  return {
    token: {
      accessToken: d.access_token,
      refreshToken: d.refresh_token ?? "",
      // Tokens live 300s; renew 30s early so an in-flight batch never expires.
      expiresAt: Date.now() + (d.expires_in ?? 300) * 1000 - 30_000,
    },
  };
}

async function tryPasswordGrant(url: string): Promise<StoredToken | null> {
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
export async function loginWithCredentials(
  u: string,
  p: string,
): Promise<{ expiresIn: number; accounts: number }> {
  const result = await passwordGrant(getTokenUrl(), u.trim(), p);
  if ("error" in result) throw new Error(`Bank rejected these credentials: ${result.error}`);

  // Prove the token actually works before we adopt it.
  const res = await fetch(`https://core-api.${domain()}/api/obie-aisp/v4.0/accounts?type=domestic`, {
    headers: { Authorization: `Bearer ${result.token.accessToken}`, Accept: "application/json, text/plain, */*" },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`Signed in, but the accounts API returned ${res.status}`);
  const body = (await res.json()) as { Data?: { Account?: unknown[] } };

  memoryToken = result.token;
  activeUser = u.trim();
  return {
    expiresIn: Math.max(0, Math.round((result.token.expiresAt - Date.now()) / 1000)),
    accounts: body.Data?.Account?.length ?? 0,
  };
}

export function getActiveBankUser(): string | null {
  return activeUser;
}

async function tryClientGrant(url: string): Promise<StoredToken | null> {
  const body = new URLSearchParams({ grant_type: "client_credentials" });
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Authorization: basicHeader() },
    body,
  });
  if (!res.ok) return null;
  const d = (await res.json()) as OBIETokenResponse;
  return {
    accessToken: d.access_token,
    refreshToken: d.refresh_token ?? "",
    expiresAt: Date.now() + (d.expires_in ?? 300) * 1000 - 30000,
  };
}

async function tryRefresh(url: string): Promise<StoredToken | null> {
  if (!memoryToken?.refreshToken) return null;
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: memoryToken.refreshToken,
  });
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Authorization: basicHeader() },
    body,
  });
  if (!res.ok) return null;
  const d = (await res.json()) as OBIETokenResponse;
  return {
    accessToken: d.access_token,
    refreshToken: d.refresh_token ?? memoryToken.refreshToken,
    expiresAt: Date.now() + (d.expires_in ?? 300) * 1000 - 30000,
  };
}

export async function getAccessToken(): Promise<string> {
  if (memoryToken && Date.now() < memoryToken.expiresAt) return memoryToken.accessToken;
  const url = getTokenUrl();
  const token =
    (await tryRefresh(url)) ?? (await tryPasswordGrant(url)) ?? (await tryClientGrant(url));
  if (!token) throw new Error("Bank auth failed — no valid credentials or grant type works");
  memoryToken = token;
  return token.accessToken;
}

export function clearToken(): void {
  memoryToken = null;
  activeUser = null;
}
