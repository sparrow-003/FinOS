// src/services/bank.service.ts

import axios from "../config/axios";
import { isAxiosError } from "axios";
import qs from "querystring";

function required(name: string): string {
    const v = process.env[name];
    if (!v) throw new Error(`Missing required env var: ${name}`);
    return v;
}

// Validated once at module load so the server refuses to start rather than
// sending empty/placeholder credentials to the bank's auth server.
const DOMAIN = required("DOMAIN");
const TENANT = required("TENANT");
const CLIENT_ID = required("CLIENT_ID");
const CLIENT_SECRET = required("CLIENT_SECRET");
const BANFICO_USERNAME = required("BANFICO_USERNAME");
const BANFICO_PASSWORD = required("BANFICO_PASSWORD");

// Thrown when the Keycloak token request itself fails, so callers can tell
// "we couldn't authenticate" apart from "the accounts API call failed".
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

// Get Token from the authentication server

export async function getToken() {

    const body = qs.stringify({

        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        username: BANFICO_USERNAME,
        password: BANFICO_PASSWORD,
        grant_type: "password"

    });

    try {

        const response = await axios.post(

            `https://auth.${DOMAIN}/auth/realms/${TENANT}/protocol/openid-connect/token`,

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


// Get Accounts and Balance from the core banking API

export async function getAccounts() {

const token=await getToken();

const response=await axios.get(

`https://core-api.${DOMAIN}/api/obie-aisp/v4.0/accounts?type=domestic`,

{

headers:{
Authorization:`Bearer ${token}`
}

}

);

return response.data;

}

// Get Balance for a specific account

export async function getBalance(accountId:string){

const token=await getToken();

const response=await axios.get(

`https://core-api.${DOMAIN}/api/obie-aisp/v4.0/accounts/${accountId}/balances`,

{

headers:{
Authorization:`Bearer ${token}`
}

}

);

return response.data;

}


// get Transactions for a specific account

export async function getTransactions(accountId:string){

const token=await getToken();

const response=await axios.get(

`https://core-api.${DOMAIN}/api/obie-aisp/v4.0/accounts/${accountId}/transactions`,

{

headers:{
Authorization:`Bearer ${token}`
}

}

);

return response.data;

}