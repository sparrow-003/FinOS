// Registers the extensionless-import resolver for `npm run verify:bank`.
import { register } from "node:module";
register("./ts-resolve.mjs", import.meta.url);
