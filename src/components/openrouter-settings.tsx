import { useState, useEffect } from "react";
import { Settings2, Key, ExternalLink, Check, X, Loader2, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const LS_KEY = "openrouter_api_key";
const OR_MODEL_KEY = "openrouter_model";
const DEFAULT_MODEL = "google/gemini-2.0-flash-exp:free";

const FREE_MODELS = [
  { id: "google/gemini-2.0-flash-exp:free", label: "Gemini 2.0 Flash · free (recommended)" },
  { id: "meta-llama/llama-3.3-70b-instruct:free", label: "Llama 3.3 70B · free" },
  { id: "deepseek/deepseek-chat-v3.1:free", label: "DeepSeek Chat v3.1 · free" },
  { id: "meta-llama/llama-3.1-8b-instruct:free", label: "Llama 3.1 8B · free" },
  { id: "mistralai/mistral-7b-instruct:free", label: "Mistral 7B · free" },
  { id: "openrouter/auto", label: "Auto (best available)" },
];

export function OpenRouterSettings() {
  const [open, setOpen] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [configured, setConfigured] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(LS_KEY);
    const storedModel = localStorage.getItem(OR_MODEL_KEY) || DEFAULT_MODEL;
    setConfigured(!!stored);
    setApiKey(stored || "");
    setModel(storedModel);
  }, []);

  const handleSave = async () => {
    if (!apiKey.trim()) {
      setError("Please enter an API key");
      return;
    }
    setSaving(true);
    setError("");

    localStorage.setItem(LS_KEY, apiKey.trim());
    localStorage.setItem(OR_MODEL_KEY, model);
    setConfigured(true);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);

    try {
      const { storeApiKey } = await import("@/lib/ml.functions");
      await storeApiKey({ data: { key: "openrouter_api_key", value: apiKey.trim() } });
      await storeApiKey({ data: { key: "openrouter_model", value: model } });
    } catch {
      // Supabase sync is best-effort; localStorage is the primary store
    }

    setSaving(false);
  };

  const handleClear = () => {
    localStorage.removeItem(LS_KEY);
    localStorage.removeItem(OR_MODEL_KEY);
    setApiKey("");
    setConfigured(false);
    setSaved(false);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={cn(
          "size-9 rounded-xl grid place-items-center transition-all shrink-0",
          configured
            ? "bg-primary/10 text-primary hover:bg-primary/20"
            : "bg-muted text-muted-foreground hover:bg-muted/80",
        )}
        title={configured ? "OpenRouter: Configured" : "OpenRouter: Not configured"}
      >
        <Settings2 className="size-4" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Key className="size-4" /> OpenRouter AI Settings
            </DialogTitle>
            <DialogDescription>
              Connect a free AI model via OpenRouter to power the chat with real intelligence instead of basic responses.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {configured && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-success/10 text-success text-xs font-medium">
                <Check className="size-3.5" />
                AI model configured and ready
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">API Key</label>
              <Input
                type="password"
                value={apiKey}
                onChange={(e) => { setApiKey(e.target.value); setError(""); }}
                placeholder="sk-or-v1-..."
                className="font-mono text-xs"
              />
              <p className="text-[10px] text-muted-foreground">
                Get a free key from{" "}
                <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-0.5">
                  openrouter.ai/keys <ExternalLink className="size-2.5" />
                </a>
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Free Model</label>
              <div className="grid gap-1.5">
                {FREE_MODELS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setModel(m.id)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg border text-left text-xs transition-all",
                      model === m.id
                        ? "border-primary bg-primary/5 text-foreground"
                        : "border-border bg-card text-muted-foreground hover:border-primary/30",
                    )}
                  >
                    <div className={cn(
                      "size-3 rounded-full border-2 grid place-items-center shrink-0 transition-all",
                      model === m.id ? "border-primary" : "border-muted-foreground/30",
                    )}>
                      {model === m.id && <div className="size-1.5 rounded-full bg-primary" />}
                    </div>
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            {configured && (
              <Button variant="outline" size="sm" onClick={handleClear} className="gap-1.5 text-muted-foreground">
                <Trash2 className="size-3" /> Clear Key
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave} disabled={saving || !apiKey.trim()} className="gap-1.5">
              {saving ? <Loader2 className="size-3.5 animate-spin" /> : saved ? <Check className="size-3.5" /> : null}
              {saving ? "Saving..." : saved ? "Saved!" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function useOpenRouterKey() {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(LS_KEY);
    if (stored) {
      setApiKey(stored);
      setModel(localStorage.getItem(OR_MODEL_KEY) || DEFAULT_MODEL);
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const { getApiKey } = await import("@/lib/ml.functions");
        const result = await getApiKey({ data: { key: "openrouter_api_key" } });
        if (result.value) {
          localStorage.setItem(LS_KEY, result.value);
          setApiKey(result.value);
          const m = await getApiKey({ data: { key: "openrouter_model" } });
          if (m.value) {
            localStorage.setItem(OR_MODEL_KEY, m.value);
            setModel(m.value);
          }
        }
      } catch {
        // Not authenticated or Supabase unavailable — use localStorage only
      }
      setLoading(false);
    })();
  }, []);

  return { apiKey, model, loading };
}
