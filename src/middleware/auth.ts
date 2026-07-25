import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../services/authservice";
import { AUTH_COOKIE_NAME } from "../config/authConfig";

export interface AuthedRequest extends Request {
    user?: { username: string; banficoToken: string };
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
    let token = req.cookies?.[AUTH_COOKIE_NAME];

    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
        token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
        res.status(401).json({ success: false, message: "Not authenticated" });
        return;
    }

    try {
        const payload = verifyToken(token);
        if (!payload.banficoToken) {
            res.status(401).json({ success: false, message: "Session expired or invalid (missing Banfico token). Please log in again." });
            return;
        }
        req.user = { username: payload.sub, banficoToken: payload.banficoToken };
        next();
    } catch {
        res.status(401).json({ success: false, message: "Not authenticated" });
    }
}
