import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as controller from "../controller/authcontroller";

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many login attempts, try again later" }
});

const router = Router();

router.post("/login", loginLimiter, controller.login);
router.get("/me", controller.me);
router.post("/logout", controller.logout);

export default router;
