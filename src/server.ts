import "./env";

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import bankRoutes from "./routes/bankroutes";
import authRoutes from "./routes/authroutes";
import { requireAuth } from "./middleware/auth";
import { FRONTEND_ORIGIN } from "./config/authConfig";

const app = express();

app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }));
app.use(cookieParser());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/api", requireAuth, bankRoutes);

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
