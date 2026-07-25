import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, Zap } from "lucide-react";
import {
  currency, flaggedTransactions, healthScore, runwayMonths, totalLiquidity,
} from "@/lib/finos-data";
import { SectionHeading } from "@/components/finos-ui";

export const Route = createFileRoute("/copilot")({
  component: CopilotPage,
  head: () => ({
    meta: [
      { title: "Copilot · SOICA finOS" },
      { name: "description", content: "Ask anything about your finances. Grounded answers with citations." },
      { property: "og:title", content: "Copilot · SOICA finOS" },
      { property: "og:description", content: "Your conversational AI CFO." },
    ],
  }),
});

type Msg = { id: string; from: "ai" | "user"; text: string; cite?: string; streaming?: boolean };

const SUGGESTED = [
  "How much runway do I have?",
  "Show me anomalous transactions this week",
  "Can I afford to hire 2 engineers?",
  "What's my top expense category?",
];

// Grounded, deterministic answers — the AI narrates, never calculates.
function answer(q: string): { text: string; cite?: string } {
  const s = q.toLowerCase();
  if (s.includes("runway"))
    return {
      text: `Current runway is ${runwayMonths().toFixed(1)} months. That's derived from ${currency(totalLiquidity(), { compact: true })} in liquidity across 3 accounts, against net monthly burn.`,
      cite: "Computed · totalLiquidity() ÷ netBurn()",
    };
  if (s.includes("anomal") || s.includes("fraud") || s.includes("risk"))
    return {
      text: `I flagged ${flaggedTransactions().length} transactions above 40 risk. The highest is "${flaggedTransactions()[0]?.merchant}" at risk ${flaggedTransactions()[0]?.risk}/100 — new payee routing through an unlinked jurisdiction.`,
      cite: "ScamShield · rule set v3",
    };
  if (s.includes("hire") || s.includes("engineer"))
    return {
      text: `Hiring 2 senior engineers costs about $32k/mo fully loaded. That drops runway from ${runwayMonths().toFixed(1)} to ${runwayMonths(-32000).toFixed(1)} months. Still above your 12-month floor — safe to proceed.`,
      cite: "Financial Twin · scenario hire-2",
    };
  if (s.includes("expense") || s.includes("category") || s.includes("spend"))
    return {
      text: `Payroll is your top expense, followed by cloud infrastructure and vendors. Cloud is trending up 12% MoM — I'd flag it for review.`,
      cite: "spendByCategory() · last 15d",
    };
  if (s.includes("health") || s.includes("score"))
    return {
      text: `Your Financial Health Score is ${healthScore()}/100 — Strong. That's runway of ${runwayMonths().toFixed(1)} months, low flag rate, and diversified across 3 banks.`,
      cite: "healthScore() · deterministic",
    };
  return {
    text: `I can answer questions about runway, burn, spend categories, fraud flags, hiring impact, or specific vendors. Try one of the suggestions above.`,
    cite: "Copilot fallback",
  };
}

function CopilotPage() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: "m0", from: "ai",
      text: `Hi Jamie — I've synced 3 accounts and 42 transactions. Financial health is ${healthScore()}/100. Ask me anything.`,
      cite: "Cold start · " + new Date().toLocaleTimeString(),
    },
  ]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  const ask = (q: string) => {
    if (!q.trim() || thinking) return;
    const userMsg: Msg = { id: `u${Date.now()}`, from: "user", text: q };
    setMessages((m) => [...m, userMsg]);
    setDraft("");
    setThinking(true);

    setTimeout(() => {
      const a = answer(q);
      const id = `a${Date.now()}`;
      // Simulate token stream
      let i = 0;
      setMessages((m) => [...m, { id, from: "ai", text: "", cite: a.cite, streaming: true }]);
      const iv = setInterval(() => {
        i += 3;
        setMessages((m) =>
          m.map((msg) => (msg.id === id ? { ...msg, text: a.text.slice(0, i) } : msg)),
        );
        if (i >= a.text.length) {
          clearInterval(iv);
          setMessages((m) => m.map((msg) => (msg.id === id ? { ...msg, text: a.text, streaming: false } : msg)));
          setThinking(false);
        }
      }, 22);
    }, 500);
  };

  return (
    <div className="max-w-4xl mx-auto px-8 py-10 h-[calc(100vh-4rem)] flex flex-col">
      <SectionHeading
        eyebrow="Copilot"
        title="Ask anything about your finances."
        description="Every answer grounded in your data, with a citation you can trace."
      />

      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-6 pr-2 -mr-2">
        {messages.map((m) => (
          <div key={m.id} className={"animate-fade-in-up " + (m.from === "user" ? "flex justify-end" : "flex")}>
            {m.from === "user" ? (
              <div className="max-w-[75%] px-4 py-2.5 rounded-2xl rounded-br-md bg-primary text-primary-foreground text-sm leading-relaxed shadow-glow">
                {m.text}
              </div>
            ) : (
              <div className="max-w-[85%] flex gap-3">
                <div className="size-8 rounded-lg gradient-primary grid place-items-center shrink-0 mt-0.5">
                  <Sparkles className="size-4 text-primary-foreground" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">
                    {m.text}
                    {m.streaming && <span className="inline-block w-1.5 h-4 bg-primary ml-0.5 -mb-0.5 animate-pulse" />}
                  </p>
                  {m.cite && !m.streaming && (
                    <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-muted text-[10px] text-muted-foreground font-mono">
                      <Zap className="size-3 text-primary" />
                      {m.cite}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
        {thinking && !messages[messages.length - 1]?.streaming && (
          <div className="flex gap-3 animate-fade-in">
            <div className="size-8 rounded-lg gradient-primary grid place-items-center">
              <Sparkles className="size-4 text-primary-foreground animate-pulse" />
            </div>
            <div className="flex items-center gap-1 pt-2">
              <span className="size-1.5 rounded-full bg-muted-foreground animate-pulse" />
              <span className="size-1.5 rounded-full bg-muted-foreground animate-pulse" style={{ animationDelay: "150ms" }} />
              <span className="size-1.5 rounded-full bg-muted-foreground animate-pulse" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        )}
      </div>

      {/* Suggested chips */}
      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-2 mb-4 animate-fade-in">
          {SUGGESTED.map((s) => (
            <button
              key={s}
              onClick={() => ask(s)}
              className="px-3 py-1.5 rounded-full text-xs font-medium bg-muted hover:bg-primary/10 hover:text-primary transition-colors border border-transparent hover:border-primary/20"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => { e.preventDefault(); ask(draft); }}
        className="mt-4 relative"
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask Copilot about runway, spend, or any transaction…"
          className="w-full h-12 pl-4 pr-14 rounded-xl bg-card border border-border focus:border-primary focus:shadow-glow focus:outline-none text-sm transition-all"
        />
        <button
          type="submit"
          disabled={thinking || !draft.trim()}
          className="absolute right-2 top-1/2 -translate-y-1/2 size-8 rounded-lg gradient-primary text-primary-foreground grid place-items-center disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
        >
          <Send className="size-4" />
        </button>
      </form>
    </div>
  );
}
