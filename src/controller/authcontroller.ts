import type { Request, Response } from "express";
import { z } from "zod";
import { signToken, verifyToken } from "../services/authservice";
import { loginWithBanfico, BankAuthError } from "../services/bankservice";
import { AUTH_COOKIE_NAME, ACCESS_TOKEN_MAX_AGE_MS } from "../config/authConfig";

const loginSchema = z.object({
    username: z.string().min(1, "Username is required"),
    password: z.string().min(1, "Password is required")
});

function setAuthCookie(res: Response, token: string) {
    res.cookie(AUTH_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: ACCESS_TOKEN_MAX_AGE_MS
    });
}

export async function login(req: Request, res: Response) {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ success: false, message: "Invalid request body", errors: parsed.error.flatten().fieldErrors });
        return;
    }

    const { username, password } = parsed.data;
    try {
        const banficoToken = await loginWithBanfico(username, password);
        const token = signToken(username, banficoToken);
        setAuthCookie(res, token);

        res.status(200).json({ success: true, user: { username }, token });
    } catch (err) {
        console.error("Login failed:", err);
        if (err instanceof BankAuthError) {
            res.status(401).json({ success: false, message: "Invalid Banfico credentials" });
        } else {
            res.status(500).json({ success: false, message: "Internal server error during login" });
        }
    }
}

export function me(req: Request, res: Response) {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) {
        res.status(401).json({ success: false, message: "Not authenticated" });
        return;
    }

    try {
        const payload = verifyToken(token);
        res.json({ success: true, user: { username: payload.sub } });
    } catch {
        res.status(401).json({ success: false, message: "Not authenticated" });
    }
}

export function logout(_req: Request, res: Response) {
    res.clearCookie(AUTH_COOKIE_NAME);
    res.json({ success: true });
}
