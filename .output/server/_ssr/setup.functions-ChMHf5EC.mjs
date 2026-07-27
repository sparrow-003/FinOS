import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { t as createSsrRpc } from "./createSsrRpc-Cu-NhTpw.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/setup.functions-ChMHf5EC.js
var checkSetup = createServerFn({ method: "GET" }).handler(createSsrRpc("af7217c3ca9d0b535351dbffcdd91705983f59a9cfe2da24da9c527d622dc15e"));
var getMigrationSql = createServerFn({ method: "GET" }).handler(createSsrRpc("abb1ea61c9e549f1074d73a818449bfd31bb6008aea7178ac622d14f2a5dbd72"));
var autoMigrate = createServerFn({ method: "POST" }).handler(createSsrRpc("12c2bc75ef5b6655286d73de5a35cd244e289e3e776a49a87f7e4b918be2e42b"));
//#endregion
export { autoMigrate, checkSetup, getMigrationSql };
