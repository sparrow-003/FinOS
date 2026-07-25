import axios from "../config/axios";
import { isAxiosError } from "axios";
import qs from "querystring";
import { required } from "../utils/env";

const DOMAIN = required("DOMAIN");
const TENANT = required("TENANT");
const CLIENT_ID = required("CLIENT_ID");
const CLIENT_SECRET = required("CLIENT_SECRET");

const TOKEN_URL = `https://auth.${DOMAIN}/auth/realms/${TENANT}/protocol/openid-connect/token`;

export class BankAuthError extends Error {
    status?: number;
    body?: unknown;

    constructor(message: string, status?: number, body?: unknown) {
        super(message);
        this.name = "BankAuthError";
        this.status = status;
        this.body = body;
    }
}

export async function loginWithBanfico(username: string, password: string): Promise<string> {
    const body = qs.stringify({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        username,
        password,
        grant_type: "password"
    });

    try {
        const response = await axios.post(
            TOKEN_URL,
            body,
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                }
            }
        );
        return response.data.access_token;
    } catch (err) {
        if (isAxiosError(err)) {
            console.error("Token request failed:", err.response?.status, err.response?.data);
            const reason = (err.response?.data as any)?.error ?? "unknown_error";
            throw new BankAuthError(`Keycloak token request failed: ${reason}`, err.response?.status, err.response?.data);
        }
        throw err;
    }
}

export async function getAccounts(token: string) {
    console.log(`[bankservice] Fetching Accounts with token (first 10 chars): ${token?.substring(0, 10)}...`);
    const url = `https://core-api.${DOMAIN}/api/obie-aisp/v4.0/accounts?type=domestic`;
    console.log(`[bankservice] GET ${url}`);
    const response = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
    console.log(`[bankservice] getAccounts response status: ${response.status}`);
    console.log(`[bankservice] getAccounts response data keys:`, Object.keys(response.data || {}));
    return response.data;
}

export async function getBalance(accountId: string, token: string) {
    console.log(`[bankservice] Fetching Balance for ${accountId}`);
    const url = `https://core-api.${DOMAIN}/api/obie-aisp/v4.0/accounts/${accountId}/balances`;
    const response = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
    console.log(`[bankservice] getBalance response data keys:`, Object.keys(response.data || {}));
    return response.data;
}

export async function getTransactions(accountId: string, token: string) {
    console.log(`[bankservice] Fetching Transactions for ${accountId}`);
    const url = `https://core-api.${DOMAIN}/api/obie-aisp/v4.0/accounts/${accountId}/transactions`;
    const response = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
    console.log(`[bankservice] getTransactions response data keys:`, Object.keys(response.data || {}));
    return response.data;
}
