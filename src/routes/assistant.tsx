import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Sparkles, Bot, User, Plus } from "lucide-react";
import { matchIntent, type AIResponse } from "@/lib/chat-engine";
import { AIResponseRenderer } from "@/components/chat-components";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "AI Assistant · SOICA finOS" },
      {
        name: "description",
        content:
          "Ask anything about your money in natural language — get charts, metrics, and insights.",
      },
      {
        property: "og:title",
        content: "AI Assistant · SOICA finOS",
      },
      {
        property: "og:description",
        content: "Conversational AI CFO with live charts and financial visuals — voice or text.",
      },
    ],
  }),
  component: Assistant,
});

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Message = {
  id: string;
  role: "user" | "assistant";
  response: AIResponse;
  timestamp: number;
};

const SUGGESTIONS = [
  "What's my net worth?",
  "Show my spending by category",
  "What's my cash flow forecast?",
  "Show my account balances",
  "How are my investments doing?",
  "Show my monthly income vs expenses",
  "What's my savings rate?",
  "Show flagged transactions",
  "Analyze my subscriptions",
  "Give me a financial health check",
  "What bills are due?",
  "Am I on budget?",
];

// Welcome message
const WELCOME: AIResponse = {
  text: `Hi! 👋 I'm your AI financial assistant. I can generate live charts, metrics, and insights from your account data in real time.

Try one of these questions or just ask me anything about your finances:`,
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

function Assistant() {
  const [msgs, setMsgs] = useState<Message[]>([
    { id: "welcome", role: "assistant", response: WELCOME, timestamp: Date.now() },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      requestAnimationFrame(() => {
        el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
      });
    }
  }, [msgs]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || busy) return;

      // Add user message
      const userMsg: Message = {
        id: crypto.randomUUID(),
        role: "user",
        response: { text: trimmed },
        timestamp: Date.now(),
      };
      setMsgs((m) => [...m, userMsg]);
      setInput("");
      setBusy(true);

      // Simulate thinking delay (300-800ms based on complexity)
      const delay = 300 + Math.random() * 500;
      await new Promise((r) => setTimeout(r, delay));

      // Get AI response
      const result = matchIntent(trimmed);
      const aiMsg: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        response: {
          text: result.text,
          charts: result.charts,
          metrics: result.metrics,
          transactions: result.transactions,
          diagram: result.diagram,
          insight: result.insight,
        },
        timestamp: Date.now(),
      };
      setMsgs((m) => [...m, aiMsg]);
      setBusy(false);
    },
    [busy],
  );

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Header */}
      <div className="shrink-0 px-4 sm:px-6 lg:px-8 pt-6 pb-2 border-b border-border">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-1">
            <div className="size-9 rounded-xl gradient-primary grid place-items-center shadow-glow shrink-0">
              <Bot className="size-4 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold font-display tracking-tight">AI Assistant</h1>
              <p className="text-xs text-muted-foreground">
                Chat with your finances · Charts · Insights · Visuals
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {msgs.map((m) => (
            <div
              key={m.id}
              className={cn(
                "flex gap-3 animate-fade-in-up",
                m.role === "user" ? "flex-row-reverse" : "",
              )}
            >
              {/* Avatar */}
              <div
                className={cn(
                  "size-9 rounded-full grid place-items-center shrink-0 mt-1 shadow-sm ring-2 ring-background",
                  m.role === "user" ? "bg-muted ring-border" : "gradient-primary ring-primary/20",
                )}
              >
                {m.role === "user" ? (
                  <User className="size-4 text-muted-foreground" />
                ) : (
                  <Sparkles className="size-4 text-primary-foreground" />
                )}
              </div>

              {/* Bubble */}
              <div
                className={cn(
                  "min-w-0 max-w-[85%] sm:max-w-[75%]",
                  m.role === "user" ? "flex justify-end" : "",
                )}
              >
                <div
                  className={cn(
                    "p-4 rounded-2xl text-sm leading-relaxed",
                    m.role === "user"
                      ? "bg-primary text-primary-foreground rounded-tr-sm shadow-sm"
                      : "bg-card border border-border rounded-tl-sm shadow-card",
                  )}
                >
                  {m.role === "user" ? (
                    <p className="whitespace-pre-wrap">{m.response.text}</p>
                  ) : (
                    <AIResponseRenderer response={m.response} />
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {busy && (
            <div className="flex gap-3 animate-fade-in">
              <div className="size-9 rounded-full gradient-primary grid place-items-center shrink-0 ring-2 ring-primary/20">
                <Sparkles className="size-4 text-primary-foreground" />
              </div>
              <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-5 py-4 shadow-card">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <span className="size-2 rounded-full bg-primary animate-bounce" />
                    <span
                      className="size-2 rounded-full bg-primary animate-bounce"
                      style={{ animationDelay: "0.15s" }}
                    />
                    <span
                      className="size-2 rounded-full bg-primary animate-bounce"
                      style={{ animationDelay: "0.3s" }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground ml-2">Thinking...</span>
                </div>
              </div>
            </div>
          )}

          {/* Bottom spacer for scroll */}
          <div className="h-2" />
        </div>
      </div>

      {/* Suggestions (shown when only welcome message) */}
      {msgs.length === 1 && !busy && (
        <div className="shrink-0 px-4 sm:px-6 lg:px-8 pb-3">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted/70 border border-border text-xs font-medium text-muted-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-200"
                >
                  <Plus className="size-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Input bar */}
      <div className="shrink-0 px-4 sm:px-6 lg:px-8 py-4 border-t border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-4xl mx-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="relative"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about your money…"
              disabled={busy}
              className="w-full h-12 pl-5 pr-14 rounded-2xl bg-card border border-border focus:border-primary focus:shadow-glow focus:outline-none text-sm placeholder:text-muted-foreground/60 disabled:opacity-50 transition-all"
            />
            <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
              <button
                type="submit"
                disabled={!input.trim() || busy}
                className={cn(
                  "size-9 rounded-xl grid place-items-center transition-all",
                  input.trim() && !busy
                    ? "gradient-primary text-primary-foreground shadow-glow hover:opacity-90"
                    : "bg-muted text-muted-foreground",
                )}
                aria-label="Send"
              >
                <Send className="size-4" />
              </button>
            </div>
          </form>
          <p className="mt-1.5 text-[10px] text-muted-foreground text-center">
            SOICA finOS AI · Responses are computed from your live account data
          </p>
        </div>
      </div>
    </div>
  );
}
