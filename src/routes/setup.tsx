import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { setupDatabase } from "@/lib/db-setup.server";
import { testBankConnection } from "@/lib/bank.functions";
import { Loader2, CheckCircle2, XCircle, RefreshCw, Copy, Check } from "lucide-react";

export const Route = createFileRoute("/setup")({
  head: () => ({
    meta: [
      { title: "Setup · SOICA finOS" },
      { name: "description", content: "System setup and diagnostics." },
    ],
  }),
  component: SetupPage,
});

type StepResult = {
  step: string;
  status: string;
  detail?: string;
};

function SetupPage() {
  const router = useRouter();
  const [dbStatus, setDbStatus] = useState<"idle" | "running" | "success" | "error">("idle");
  const [dbMessage, setDbMessage] = useState("");
  const [dbDetails, setDbDetails] = useState<string[]>([]);
  const [bankStatus, setBankStatus] = useState<"idle" | "running" | "success" | "error">("idle");
  const [bankResults, setBankResults] = useState<StepResult[]>([]);

  const handleDbSetup = async () => {
    setDbStatus("running");
    setDbMessage("");
    setDbDetails([]);
    try {
      const result = await setupDatabase();
      if (result.success) {
        setDbStatus("success");
      } else {
        setDbStatus("error");
      }
      setDbMessage(result.message);
      setDbDetails(result.details ?? []);
    } catch (e) {
      setDbStatus("error");
      setDbMessage(String(e));
    }
  };

  const handleBankTest = async () => {
    setBankStatus("running");
    setBankResults([]);
    try {
      const result = await testBankConnection();
      setBankResults(result.results);
      setBankStatus(result.success ? "success" : "error");
    } catch (e) {
      setBankStatus("error");
      setBankResults([{ step: "test", status: "error", detail: String(e) }]);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-display">System Setup</h1>
        <p className="text-muted-foreground mt-1">
          Initialize the database and test the bank API connection.
        </p>
      </div>

      {/* Database Setup */}
      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold font-display">Database Setup</h2>
            <p className="text-sm text-muted-foreground">
              Create linked_accounts and bank_tokens tables in Supabase.
            </p>
          </div>
          <button
            onClick={handleDbSetup}
            disabled={dbStatus === "running"}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {dbStatus === "running" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RefreshCw className="size-4" />
            )}
            {dbStatus === "running" ? "Running..." : "Run Setup"}
          </button>
        </div>

        {dbStatus === "success" && (
          <div className="flex items-center gap-2 text-sm text-success">
            <CheckCircle2 className="size-4" />
            {dbMessage}
          </div>
        )}

        {dbStatus === "error" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-destructive">
              <XCircle className="size-4" />
              {dbMessage}
            </div>
            {dbDetails.length > 0 && (
              <div className="bg-muted/30 rounded-lg p-4 max-h-80 overflow-y-auto">
                <pre className="text-[11px] text-muted-foreground whitespace-pre-wrap font-mono leading-relaxed">
                  {dbDetails.join("\n")}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bank API Test */}
      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold font-display">Bank API Connection Test</h2>
            <p className="text-sm text-muted-foreground">
              Verify end-to-end connectivity with the OBIE mock bank sandbox.
            </p>
          </div>
          <button
            onClick={handleBankTest}
            disabled={bankStatus === "running"}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {bankStatus === "running" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RefreshCw className="size-4" />
            )}
            {bankStatus === "running" ? "Testing..." : "Test Connection"}
          </button>
        </div>

        {bankResults.length > 0 && (
          <div className="space-y-2">
            {bankResults.map((r, i) => (
              <div
                key={i}
                className={`flex items-start gap-2 p-2 rounded-lg text-sm ${
                  r.status === "ok"
                    ? "bg-success/5 text-success"
                    : "bg-destructive/5 text-destructive"
                } ${i === bankResults.length - 1 ? "mb-0" : "mb-0"}`}
              >
                {r.status === "ok" ? (
                  <CheckCircle2 className="size-4 mt-0.5 shrink-0" />
                ) : (
                  <XCircle className="size-4 mt-0.5 shrink-0" />
                )}
                <div>
                  <div className="font-medium">{r.step}</div>
                  {r.detail && <div className="text-xs opacity-80">{r.detail}</div>}
                </div>
              </div>
            ))}
          </div>
        )}

        {bankResults.length === 0 && bankStatus === "idle" && (
          <div className="text-sm text-muted-foreground space-y-2">
            <p>Click "Test Connection" to verify connectivity with the OBIE mock bank sandbox.</p>
            <p className="text-xs">
              First tries <code className="bg-muted px-1 rounded">password</code> grant (needs
              BANK_USERNAME + BANK_PASSWORD in .env), falls back to{" "}
              <code className="bg-muted px-1 rounded">client_credentials</code> grant if empty.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
