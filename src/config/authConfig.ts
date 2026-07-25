import { required } from "../utils/env";

export const JWT_SECRET = required("JWT_SECRET");

export const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:8080";

export const AUTH_COOKIE_NAME = "finos_token";
export const ACCESS_TOKEN_TTL = "15m";
export const ACCESS_TOKEN_MAX_AGE_MS = 15 * 60 * 1000;
