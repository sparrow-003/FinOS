import jwt from "jsonwebtoken";
import { JWT_SECRET, ACCESS_TOKEN_TTL } from "../config/authConfig";

export type TokenPayload = { sub: string; banficoToken: string };

export function signToken(username: string, banficoToken: string): string {
    return jwt.sign({ sub: username, banficoToken } satisfies TokenPayload, JWT_SECRET, { expiresIn: ACCESS_TOKEN_TTL });
}

export function verifyToken(token: string): TokenPayload {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
}
