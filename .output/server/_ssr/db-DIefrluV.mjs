import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/db-DIefrluV.js
async function getAdminDb() {
	if (!processModule.env.SUPABASE_URL || !processModule.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("Supabase not configured — set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
	const { supabaseAdmin } = await import("./client.server-C-tUA3CX.mjs");
	return supabaseAdmin;
}
//#endregion
export { getAdminDb };
