import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { SectionHeading } from "@/components/finos-ui";
import { CheckCircle2, XCircle, Loader2, Database, Copy, Play, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { useConfirm } from "@/hooks/use-confirm";

export const Route = createFileRoute("/setup")({
  head: () => ({ meta: [
    { title: "Setup · SOICA finOS" },
    { name: "description", content: "Database setup and migration status." },
  ]}),
  component: Setup,
});

function Setup() {
  const { confirm, ConfirmDialog } = useConfirm();
  const [copied, setCopied] = useState(false);
  const { data: status, isLoading, refetch } = useQuery({
    queryKey: ["setup-status"],
    queryFn: async () => {
      const { checkSetup } = await import("@/lib/setup.functions");
      return checkSetup();
    },
  });

  const { data: migrationSql } = useQuery({
    queryKey: ["migration-sql"],
    queryFn: async () => {
      const { getMigrationSql } = await import("@/lib/setup.functions");
      return getMigrationSql();
    },
  });

  const migrateMut = useMutation({
    mutationFn: async () => {
      const { autoMigrate } = await import("@/lib/setup.functions");
      return autoMigrate();
    },
    onSuccess: () => refetch(),
  });

  const allSql = migrationSql?.map((m) => m.sql).join("\n\n-- =======================================\n\n") ?? "";

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="System" title="Database Setup" description="Verify and initialize your Supabase database tables." />

      {isLoading && (
        <div className="p-12 text-center text-muted-foreground">
          <Loader2 className="size-6 mx-auto mb-2 animate-spin" />
          <p className="text-sm">Checking database status...</p>
        </div>
      )}

      {status && (
        <>
          <div className="p-6 rounded-2xl border" style={{ borderColor: status.allExist ? "hsl(var(--success))" : "hsl(var(--destructive))", background: status.allExist ? "hsl(var(--success) / 0.05)" : "hsl(var(--destructive) / 0.05)" }}>
            <div className="flex items-center gap-3">
              {status.allExist ? <CheckCircle2 className="size-6 text-success" /> : <XCircle className="size-6 text-destructive" />}
              <div>
                <p className="font-bold font-display">{status.allExist ? "All tables ready" : "Migrations needed"}</p>
                <p className="text-sm text-muted-foreground">
                  {status.allExist ? "Your database is fully set up." : "Some tables are missing. Run the migrations below."}
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 bg-card border border-border rounded-xl">
              <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Service role key</p>
              <p className={"text-lg font-bold mt-1 " + (status.hasServiceKey ? "text-success" : "text-destructive")}>
                {status.hasServiceKey ? "Configured" : "Missing"}
              </p>
              {!status.hasServiceKey && <p className="text-xs text-muted-foreground mt-1">Add SUPABASE_SERVICE_ROLE_KEY to .env for auto-migration</p>}
            </div>
            <div className="p-4 bg-card border border-border rounded-xl">
              <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Management API key</p>
              <p className={"text-lg font-bold mt-1 " + (status.hasMgmtKey ? "text-success" : "text-muted")}>
                {status.hasMgmtKey ? "Configured" : "Optional"}
              </p>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h2 className="font-bold font-display text-sm">Table status</h2>
            </div>
            <div className="divide-y divide-border">
              {status.tables.map((t) => (
                <div key={t.table} className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm font-mono">{t.table}</span>
                  {t.exists ? <CheckCircle2 className="size-4 text-success" /> : <XCircle className="size-4 text-destructive" />}
                </div>
              ))}
            </div>
          </div>

          {!status.allExist && (
            <>
              {status.hasMgmtKey && (
                <button
                  onClick={async () => { const ok = await confirm("Auto-migrate?", "This will create missing database tables."); if (!ok) return; migrateMut.mutate(); }}
                  disabled={migrateMut.isPending}
                  className="h-11 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-2"
                >
                  {migrateMut.isPending ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />}
                  {migrateMut.isPending ? "Running..." : "Auto-migrate"}
                </button>
              )}

              {migrateMut.data && (
                <div className={"p-4 rounded-xl border " + (migrateMut.data.success ? "border-success/30 bg-success/5" : "border-destructive/30 bg-destructive/5")}>
                  <p className="font-semibold">{migrateMut.data.message}</p>
                  {(migrateMut.data.errors?.length ?? 0) > 0 && (
                    <ul className="mt-2 text-xs text-destructive space-y-1">
                      {migrateMut.data.errors!.map((e, i) => <li key={i}>{e}</li>)}
                    </ul>
                  )}
                </div>
              )}

              <div className="bg-card border border-border rounded-xl overflow-hidden">
                <div className="p-4 border-b border-border flex items-center justify-between">
                  <h2 className="font-bold font-display text-sm flex items-center gap-2">
                    <Database className="size-4" /> Migration SQL
                  </h2>
                  <button
                    onClick={() => { navigator.clipboard.writeText(allSql); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                    className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                  >
                    <Copy className="size-3" /> {copied ? "Copied!" : "Copy all"}
                  </button>
                </div>
                <pre className="p-4 text-xs overflow-x-auto max-h-96 overflow-y-auto text-muted-foreground">{allSql}</pre>
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-br from-accent/10 to-transparent border border-accent/20 flex items-start gap-3">
                <AlertTriangle className="size-5 text-accent-foreground shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">Manual migration steps</p>
                  <ol className="mt-2 text-xs text-muted-foreground space-y-1 list-decimal list-inside">
                    <li>Open <span className="font-mono">https://supabase.com/dashboard/project/{status.projectRef}/sql/new</span></li>
                    <li>Copy the SQL above and paste it into the editor</li>
                    <li>Click <strong>Run</strong> — all tables will be created</li>
                    <li>Refresh this page to verify</li>
                  </ol>
                </div>
              </div>
            </>
          )}
        </>
      )}
      <ConfirmDialog />
    </div>
  );
}
