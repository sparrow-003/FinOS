import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { t as createServerRpc } from "./createServerRpc-B90ckaqP.mjs";
import { getAdminDb } from "./db-DIefrluV.mjs";
import processModule from "node:process";
import { join } from "node:path";
import { readFileSync } from "node:fs";
//#region node_modules/.nitro/vite/services/ssr/assets/setup.functions-BGFWcFAu.js
var MIGRATIONS_DIR = join(processModule.cwd(), "supabase", "migrations");
var MIGRATION_FILES = [
	"20260725000001_create_linked_accounts.sql",
	"20260725000002_create_account_tables.sql",
	"20260725000003_create_feature_tables.sql",
	"20260725000004_create_user_settings.sql",
	"20260725000005_automation_config.sql"
];
function readMigrations() {
	return MIGRATION_FILES.map((f) => ({
		name: f,
		sql: readFileSync(join(MIGRATIONS_DIR, f), "utf-8")
	}));
}
var REQUIRED_TABLES = [
	"linked_accounts",
	"bank_tokens",
	"account_balances",
	"bank_transactions",
	"savings_goals",
	"notifications",
	"budgets",
	"payments",
	"workflows",
	"rules"
];
var checkSetup_createServerFn_handler = createServerRpc({
	id: "af7217c3ca9d0b535351dbffcdd91705983f59a9cfe2da24da9c527d622dc15e",
	name: "checkSetup",
	filename: "src/lib/setup.functions.ts"
}, (opts) => checkSetup.__executeServer(opts));
var checkSetup = createServerFn({ method: "GET" }).handler(checkSetup_createServerFn_handler, async () => {
	const db = await getAdminDb();
	if (!db) return {
		tables: REQUIRED_TABLES.map((t) => ({
			table: t,
			exists: false
		})),
		allExist: false,
		hasServiceKey: false,
		hasMgmtKey: !!processModule.env.SUPABASE_MANAGEMENT_API_KEY,
		projectRef: processModule.env.SUPABASE_PROJECT_ID ?? ""
	};
	const results = [];
	const sdb = db;
	for (const table of REQUIRED_TABLES) try {
		await sdb.from(table).select("count", {
			count: "exact",
			head: true
		});
		results.push({
			table,
			exists: true
		});
	} catch {
		results.push({
			table,
			exists: false
		});
	}
	return {
		tables: results,
		allExist: results.every((r) => r.exists),
		hasServiceKey: true,
		hasMgmtKey: !!processModule.env.SUPABASE_MANAGEMENT_API_KEY,
		projectRef: processModule.env.SUPABASE_PROJECT_ID ?? ""
	};
});
var getMigrationSql_createServerFn_handler = createServerRpc({
	id: "abb1ea61c9e549f1074d73a818449bfd31bb6008aea7178ac622d14f2a5dbd72",
	name: "getMigrationSql",
	filename: "src/lib/setup.functions.ts"
}, (opts) => getMigrationSql.__executeServer(opts));
var getMigrationSql = createServerFn({ method: "GET" }).handler(getMigrationSql_createServerFn_handler, async () => {
	return readMigrations();
});
async function runViaMgmtApi(migrations, mgmtKey, ref) {
	const errors = [];
	for (const m of migrations) try {
		const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/sql`, {
			method: "POST",
			headers: {
				Authorization: `Bearer ${mgmtKey}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({ query: m.sql })
		});
		if (!res.ok) errors.push(`${m.name}: HTTP ${res.status} — ${await res.text()}`);
	} catch (e) {
		errors.push(`${m.name}: ${e.message}`);
	}
	return {
		success: errors.length === 0,
		executed: migrations.length - errors.length,
		total: migrations.length,
		errors,
		message: errors.length ? "Some migrations failed" : "All migrations applied via Management API"
	};
}
async function runViaSqlEndpoint(migrations, supabaseUrl, serviceKey) {
	const errors = [];
	for (const m of migrations) try {
		const res = await fetch(`${supabaseUrl}/rest/v1/`, {
			method: "POST",
			headers: {
				Authorization: `Bearer ${serviceKey}`,
				"Content-Type": "application/sql"
			},
			body: m.sql
		});
		if (!res.ok && res.status !== 200) {
			const text = await res.text();
			errors.push(`${m.name}: HTTP ${res.status} — ${text}`);
		}
	} catch (e) {
		errors.push(`${m.name}: ${e.message}`);
	}
	return {
		success: errors.length === 0,
		executed: migrations.length - errors.length,
		total: migrations.length,
		errors,
		message: errors.length ? "Some SQL endpoint migrations failed" : "All migrations applied via SQL endpoint"
	};
}
async function runViaRpc(migrations, supabaseUrl, serviceKey) {
	const { createClient } = await import("../_libs/supabase__supabase-js.mjs").then((n) => n.n);
	const db = createClient(supabaseUrl, serviceKey);
	const errors = [];
	for (const m of migrations) try {
		await db.rpc("exec_sql", { query: m.sql });
	} catch (e) {
		errors.push(`${m.name}: ${e.message}`);
	}
	return {
		success: errors.length === 0,
		executed: migrations.length - errors.length,
		total: migrations.length,
		errors,
		message: errors.length ? "Some RPC migrations failed" : "All migrations applied via RPC"
	};
}
var autoMigrate_createServerFn_handler = createServerRpc({
	id: "12c2bc75ef5b6655286d73de5a35cd244e289e3e776a49a87f7e4b918be2e42b",
	name: "autoMigrate",
	filename: "src/lib/setup.functions.ts"
}, (opts) => autoMigrate.__executeServer(opts));
var autoMigrate = createServerFn({ method: "POST" }).handler(autoMigrate_createServerFn_handler, async () => {
	const migrations = readMigrations();
	const mgmtKey = processModule.env.SUPABASE_MANAGEMENT_API_KEY || "";
	const serviceKey = processModule.env.SUPABASE_SERVICE_ROLE_KEY || "";
	const supabaseUrl = processModule.env.SUPABASE_URL || "";
	const projectRef = processModule.env.SUPABASE_PROJECT_ID || "";
	if (mgmtKey) return runViaMgmtApi(migrations, mgmtKey, projectRef);
	if (serviceKey && supabaseUrl) {
		const r1 = await runViaSqlEndpoint(migrations, supabaseUrl, serviceKey);
		if (r1.success) return r1;
		return runViaRpc(migrations, supabaseUrl, serviceKey);
	}
	return {
		success: false,
		executed: 0,
		total: migrations.length,
		errors: [],
		message: "No API key available — run SQL manually in Supabase Dashboard > SQL Editor"
	};
});
//#endregion
export { autoMigrate_createServerFn_handler, checkSetup_createServerFn_handler, getMigrationSql_createServerFn_handler };
