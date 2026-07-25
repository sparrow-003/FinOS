// Imported first (and only) by server.ts, before any other local module, so that
// dotenv has populated process.env before any other module's top-level
// required() checks run.
import dotenv from "dotenv";

dotenv.config();
