import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { Send, Mic, Sparkles } from "lucide-react";
import { SectionHeading } from "@/components/finos-ui";
import {
  totalLiquidity, monthlyExpenses, monthlyIncome, spendByCategory, spendByMerchant,
  upcomingBills, healthScore, subscriptions, currency, TRANSACTIONS,
} from "@/lib/finos-data";

export const Route = createFileRoute("/assistant")({
  head: () => ({ meta: [
    { title: "AI Assistant · SOICA finOS" },
    { name: "description", content: "Ask anything about your money in natural language." },
    { property: "og:title", content: "AI Assistant · SOICA finOS" },
    { property: "og:description", content: "Conversational AI CFO — voice or text." },
  ]}),
  component: Assistant,
});

type Msg = { id: string; role: "user" | "assistant"; text: string };

const SUGGESTIONS = [
  "How much did I spend today?",
  "Show my grocery expenses",
  "What's my current balance?",
  "Did I receive my salary?",
  "What bills are due this week?",
  "Can I afford a $1,000 laptop?",
  "Where can I reduce spending?",
  "Predict next month's expenses",
];

function answer(q: string): string {
  const s = q.toLowerCase();
  if (s.includes("balance")) return `Your total liquid balance across checking + savings is **${currency(totalLiquidity())}**. Investments add another ${currency(42180)} and you owe ${currency(20947)} across cards + loans.`;
  if (s.includes("salary") || s.includes("paid")) return `Yes — your last payroll of **$4,820.55** landed in Chase Everyday Checking 3 hours ago. Freelance income of $1,450 from Acme is expected in 4 days.`;
  if (s.includes("today")) {
    const today = TRANSACTIONS.filter(t => t.date.startsWith("2026-07-25") && t.amount < 0);
    const total = Math.abs(today.reduce((s, t) => s + t.amount, 0));
    return `You spent **${currency(total)}** across ${today.length} transactions today. Biggest: ${today[0]?.merchant ?? "—"}.`;
  }
  if (s.includes("groc")) {
    const g = spendByCategory().find(c => c.category === "groceries");
    return `Groceries this month: **${currency(g?.amount ?? 0)}** — mostly Whole Foods and Trader Joe's. That's 12% under your $600 budget.`;
  }
  if (s.includes("bill")) {
    const b = upcomingBills().slice(0, 3);
    return "Due this week:\n" + b.map(x => `• **${x.name}** — ${currency(x.amount)} on ${new Date(x.dueDate).toLocaleDateString()}${x.autopay ? " (autopay ✓)" : ""}`).join("\n");
  }
  if (s.includes("afford")) {
    const cash = totalLiquidity();
    return `Yes. After buying, you'd have **${currency(cash - 1000)}** in liquid cash — still 2.8 months of expenses. Emergency fund untouched.`;
  }
  if (s.includes("reduce") || s.includes("save")) {
    return `Biggest wins right now:\n• Cancel duplicate Netflix — save $23/mo\n• Move idle Chase cash to Marcus (4.5%) — earn $18/mo\n• Cook 2 more nights/week — save ~$80/mo\nTotal potential: **~$121/mo** ($1,452/year).`;
  }
  if (s.includes("predict") || s.includes("next month")) {
    return `Predicted spend next month: **${currency(monthlyExpenses())}**. Expected income: **${currency(monthlyIncome())}**. Net savings: **${currency(monthlyIncome() - monthlyExpenses())}**.`;
  }
  if (s.includes("subscription")) {
    return `Active subscriptions: ${subscriptions().length}. Total **${currency(subscriptions().reduce((s, x) => s + x.amount, 0))}/mo**. Duplicate detected: Netflix ($15.99) + Netflix Premium ($22.99).`;
  }
  if (s.includes("score") || s.includes("health")) {
    return `Your financial health score is **${healthScore()} / 100**. Strengths: savings rate + emergency fund. Focus: credit card balance.`;
  }
  if (s.includes("highest") || s.includes("top")) {
    const top = spendByMerchant().slice(0, 3);
    return "Top merchants this month:\n" + top.map((m, i) => `${i + 1}. **${m.merchant}** — ${currency(m.amount)}`).join("\n");
  }
  return `I looked across your ${TRANSACTIONS.length} recent transactions but I'm not sure how to answer that yet. Try asking about balances, spending, bills, or savings.`;
}

function Assistant() {
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: "0", role: "assistant", text: "Hi 👋 I'm your AI financial assistant. Ask me anything about your money — balances, spending, bills, or predictions." },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [msgs]);

  async function send(text: string) {
    if (!text.trim() || busy) return;
    const user: Msg = { id: crypto.randomUUID(), role: "user", text };
    setMsgs(m => [...m, user]);
    setInput("");
    setBusy(true);
    await new Promise(r => setTimeout(r, 500));
    setMsgs(m => [...m, { id: crypto.randomUUID(), role: "assistant", text: answer(text) }]);
    setBusy(false);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col h-[calc(100vh-4rem)]">
      <SectionHeading eyebrow="AI Assistant" title="Chat with your money" description="Natural language + voice. Every answer computed from your real accounts." />

      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 py-4">
        {msgs.map(m => (
          <div key={m.id} className={"flex gap-3 " + (m.role === "user" ? "flex-row-reverse" : "")}>
            <div className={"size-9 rounded-full grid place-items-center shrink-0 " + (m.role === "user" ? "bg-muted" : "gradient-primary")}>
              {m.role === "user" ? <span className="text-xs font-bold">You</span> : <Sparkles className="size-4 text-primary-foreground" />}
            </div>
            <div className={"max-w-[80%] p-4 rounded-2xl text-sm whitespace-pre-line " + (m.role === "user" ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-card border border-border rounded-tl-none")}>
              {m.text.split(/(\*\*[^*]+\*\*)/g).map((chunk, i) =>
                chunk.startsWith("**") ? <strong key={i}>{chunk.slice(2, -2)}</strong> : <span key={i}>{chunk}</span>
              )}
            </div>
          </div>
        ))}
        {busy && (
          <div className="flex gap-3">
            <div className="size-9 rounded-full gradient-primary grid place-items-center"><Sparkles className="size-4 text-primary-foreground" /></div>
            <div className="p-4 rounded-2xl bg-card border border-border flex gap-1">
              <span className="size-2 rounded-full bg-muted-foreground animate-bounce" />
              <span className="size-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0.15s" }} />
              <span className="size-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0.3s" }} />
            </div>
          </div>
        )}
      </div>

      {msgs.length <= 1 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {SUGGESTIONS.map(s => (
            <button key={s} onClick={() => send(s)} className="px-3 py-1.5 rounded-full bg-muted text-xs font-medium hover:bg-primary hover:text-primary-foreground transition-colors">{s}</button>
          ))}
        </div>
      )}

      <form onSubmit={e => { e.preventDefault(); send(input); }} className="relative shrink-0">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask anything…"
          className="w-full h-14 pl-5 pr-24 rounded-2xl bg-card border border-border focus:border-primary focus:shadow-glow focus:outline-none text-sm"
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
          <button type="button" className="size-10 rounded-xl hover:bg-muted grid place-items-center text-muted-foreground" aria-label="Voice input"><Mic className="size-4" /></button>
          <button type="submit" disabled={!input.trim()} className="size-10 rounded-xl gradient-primary grid place-items-center text-primary-foreground disabled:opacity-50" aria-label="Send"><Send className="size-4" /></button>
        </div>
      </form>
    </div>
  );
}
