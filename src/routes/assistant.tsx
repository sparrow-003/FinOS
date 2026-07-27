import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useRef, useEffect, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { Send, Sparkles, Bot, User, Plus, Mic, MicOff, Loader2, ThumbsUp, ThumbsDown, Volume2, VolumeX, Trash2, Copy, Clock, Check, MessageSquare, PanelLeftClose, PanelLeft, MoreHorizontal } from "lucide-react";
import { useAccounts, useLiveAnalytics } from "@/lib/data-service";
import { AIResponseRenderer, ChatMarkdown } from "@/components/chat-components";
import { OpenRouterSettings, useOpenRouterKey } from "@/components/openrouter-settings";
import { callOpenRouter, buildSystemPrompt, parseAIResponse, loadAgentKnowledge } from "@/lib/openrouter";
import { getAllTools, executeTools, describeCall, setNavigationHandler, type ConfirmFn } from "@/lib/chat/tools";
import { loadFacts } from "@/lib/chat/memory";
import type { AIResponse } from "@/lib/chat-engine";
import type { OpenRouterMessage } from "@/lib/openrouter";
import { useVoice } from "@/hooks/use-voice";
import { VOICE_HELP } from "@/lib/voice-commands";
import { cn } from "@/lib/utils";
import { useDebounce } from "@/hooks/use-debounce";
import { useRateLimit } from "@/hooks/use-rate-limit";
import { useConfirm } from "@/hooks/use-confirm";

export const Route = createFileRoute("/assistant")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => ({
    q: typeof search.q === "string" && search.q.trim() ? search.q : undefined,
  }),
  head: () => ({
    meta: [
      { title: "AI Assistant · SOICA finOS" },
      { name: "description", content: "Self-learning AI financial assistant with live data, conversation history, and tool execution." },
    ],
  }),
  component: Assistant,
});

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  response?: AIResponse;
  timestamp: number;
  streaming?: boolean;
};

type ChatThread = {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
};

const STORAGE_KEY = "finos.chat.threads";
const SUGGESTIONS = [
  "What's my balance?",
  "How am I spending?",
  "Any fraud alerts?",
  "What's my savings rate?",
  "How's my financial health?",
  "Predict my spending",
  "Give me budget advice",
  "What can you do?",
];

const FOLLOW_UP_SUGGESTIONS: Record<string, string[]> = {
  balance: ["How does that compare to last month?", "What's my biggest expense?", "Should I move money to savings?"],
  spend: ["Which category is highest?", "How can I reduce spending?", "Set a budget for me"],
  fraud: ["How do I report this?", "What caused the alert?", "Is my account safe?"],
  health: ["How do I improve my score?", "What's my biggest risk?", "Give me actionable tips"],
  savings: ["How do I save more?", "What's a good savings goal?", "Should I invest?"],
  dashboard: ["Show spending breakdown", "Compare income vs expenses", "What's my budget status?"],
};

const DEFAULT_SUGGESTIONS = ["Show my financial dashboard", "How much did I spend this month?", "What's my current balance?", "Tell me more"];

function isGeneratingJson(text: string): boolean {
  const t = text.trim();
  if (t.startsWith("{") || t.startsWith("```json")) return true;
  if (t.includes("```json")) return true;
  const braceIdx = t.indexOf('{"');
  if (braceIdx <= 0) return false;
  const beforeBrace = t.slice(0, braceIdx).trim();
  return beforeBrace.length > 0 && beforeBrace.length < 80;
}

function describeTool(name: string): string {
  const known: Record<string, string> = {
    getAccounts: "Reading your accounts",
    getTransactions: "Looking through your transactions",
    getAnalytics: "Crunching your numbers",
    getBudgets: "Checking your budgets",
    getGoals: "Checking your savings goals",
    getWorkflows: "Reading your workflows",
    getRules: "Reading your rules",
    getFraudAlerts: "Scanning for fraud",
    getNotifications: "Checking notifications",
    getSpendByCategory: "Breaking down your spending",
    getCashflowForecast: "Forecasting your cash flow",
    getPreferences: "Reading your settings",
    createGoal: "Creating the goal",
    updateGoal: "Updating the goal",
    contributeToGoal: "Adding to the goal",
    deleteGoal: "Deleting the goal",
    createRule: "Creating the rule",
    toggleRule: "Switching the rule",
    deleteRule: "Deleting the rule",
    createWorkflow: "Creating the workflow",
    toggleWorkflow: "Switching the workflow",
    runWorkflow: "Running the workflow",
    deleteWorkflow: "Deleting the workflow",
    makePayment: "Setting up the payment",
    updatePreferences: "Updating your settings",
    dismissNotification: "Dismissing the notification",
    setBudget: "Setting the budget",
    deleteBudget: "Removing the budget",
    predictSpending: "Running the forecast model",
    getRecommendations: "Working out what to recommend",
    remember: "Committing that to memory",
    forget: "Clearing memory",
    getMemory: "Recalling what I know about you",
    navigate: "Opening the page",
    getAutomationCatalog: "Checking what automations can do",
    previewRule: "Testing that rule against your transactions",
  };
  if (known[name]) return known[name];
  return name.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()).trim() + "\u2026";
}

function loadThreads(): ChatThread[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveThreads(threads: ChatThread[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(threads)); } catch { }
}

function generateTitle(text: string): string {
  const clean = text.replace(/[^\w\s]/g, "").trim();
  return clean.length > 42 ? clean.slice(0, 39) + "..." : clean || "New chat";
}

function getFollowUps(text: string): string[] {
  const lower = text.toLowerCase();
  for (const [key, suggestions] of Object.entries(FOLLOW_UP_SUGGESTIONS)) {
    if (lower.includes(key)) return suggestions;
  }
  return DEFAULT_SUGGESTIONS;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60000) return "Just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString();
}

function Assistant() {
  const navigate = useNavigate();
  const { data: accounts = [] } = useAccounts();
  const live = useLiveAnalytics();
  const { apiKey: openRouterKey, model: openRouterModel, loading: keyLoading } = useOpenRouterKey();

  const [threads, setThreads] = useState<ChatThread[]>(() => loadThreads());
  const [activeId, setActiveId] = useState<string>(() => {
    const loaded = loadThreads();
    if (loaded.length > 0) return loaded[0].id;
    const fresh: ChatThread = { id: crypto.randomUUID(), title: "New chat", messages: [], createdAt: Date.now(), updatedAt: Date.now() };
    saveThreads([fresh]);
    return fresh.id;
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeThread = threads.find(t => t.id === activeId);
  const msgs = activeThread?.messages ?? [];

  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [activity, setActivity] = useState<string[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const spokenIdsRef = useRef<Set<string>>(new Set());

  const rateLimitedSend = useRateLimit(async (text: string) => text, 10, 60000);

  // Writes are proposed by the model and approved by the person. Nothing that
  // moves money or deletes data runs without this dialog being accepted.
  const { confirm, ConfirmDialog } = useConfirm();
  const approve = useCallback<ConfirmFn>(
    (name, args) => confirm("Approve this action?", describeCall(name, args)),
    [confirm],
  );

  // Lets the `navigate` tool drive the router instead of reloading the page.
  useEffect(() => {
    setNavigationHandler((path) => void navigate({ to: path }));
    return () => setNavigationHandler(null);
  }, [navigate]);

  // Action buttons inside assistant replies emit this event to feed a
  // follow-up question back into the chat without the user typing it.
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === "string" && detail.trim()) void send(detail);
    };
    window.addEventListener("finos:chat:ask", handler);
    return () => window.removeEventListener("finos:chat:ask", handler);
    // send is defined below; captured lazily via ref-free closure — safe because
    // the listener re-registers on rerender.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  });

  const updateThread = useCallback((threadId: string, updater: (t: ChatThread) => ChatThread) => {
    setThreads(prev => {
      const next = prev.map(t => t.id === threadId ? updater(t) : t);
      saveThreads(next);
      return next;
    });
  }, []);

  const addMessages = useCallback((threadId: string, newMsgs: ChatMessage[]) => {
    updateThread(threadId, t => ({
      ...t,
      messages: [...t.messages, ...newMsgs],
      updatedAt: Date.now(),
      title: t.title === "New chat" && newMsgs[0]?.role === "user" ? generateTitle(newMsgs[0].text) : t.title,
    }));
  }, [updateThread]);

  const updateMessage = useCallback((threadId: string, msgId: string, updater: (m: ChatMessage) => ChatMessage) => {
    updateThread(threadId, t => ({
      ...t,
      messages: t.messages.map(m => m.id === msgId ? updater(m) : m),
    }));
  }, [updateThread]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) requestAnimationFrame(() => el.scrollTo({ top: el.scrollHeight, behavior: "smooth" }));
  }, [msgs]);

  useEffect(() => { inputRef.current?.focus(); }, [activeId]);

  const newChat = useCallback(() => {
    const thread: ChatThread = { id: crypto.randomUUID(), title: "New chat", messages: [], createdAt: Date.now(), updatedAt: Date.now() };
    setThreads(prev => {
      const next = [thread, ...prev];
      saveThreads(next);
      return next;
    });
    setActiveId(thread.id);
    setSidebarOpen(true);
  }, []);

  const deleteThread = useCallback((e: React.MouseEvent, threadId: string) => {
    e.stopPropagation();
    setThreads(prev => {
      const next = prev.filter(t => t.id !== threadId);
      saveThreads(next);
      if (next.length === 0) {
        const fresh: ChatThread = { id: crypto.randomUUID(), title: "New chat", messages: [], createdAt: Date.now(), updatedAt: Date.now() };
        saveThreads([fresh]);
        setActiveId(fresh.id);
        return [fresh];
      }
      if (activeId === threadId) setActiveId(next[0].id);
      return next;
    });
  }, [activeId]);

  const copyMessage = useCallback((text: string, id: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  }, []);

  const deleteMessage = useCallback((threadId: string, msgId: string) => {
    updateThread(threadId, t => ({
      ...t,
      messages: t.messages.filter(m => m.id !== msgId),
    }));
  }, [updateThread]);

  const send = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    const rateOk = await rateLimitedSend.call(trimmed);
    if (!rateOk) return;

    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", text: trimmed, timestamp: Date.now() };
    addMessages(activeId, [userMsg]);
    setInput("");
    setBusy(true);
    abortRef.current = new AbortController();

    try {
      if (openRouterKey) {
        const knowledge = await loadAgentKnowledge();
        const systemPrompt = buildSystemPrompt({
          accountsCount: accounts.length,
          monthlyIncome: live.monthlyIncome,
          monthlyExpenses: live.monthlyExpenses,
          monthlySavings: live.monthlySavings,
          savingsRate: live.savingsRate,
          healthScore: live.healthScore,
          flaggedTxns: live.flaggedTransactions.length,
          lastSyncAt: accounts[0]?.syncedAt,
          facts: loadFacts().map(f => f.text),
        }, knowledge);

        const tools = getAllTools();
        const orMessages: OpenRouterMessage[] = [
          { role: "system", content: systemPrompt },
          ...msgs.filter(m => !m.streaming).map(m => ({ role: m.role as "user" | "assistant", content: m.text })),
          { role: "user", content: trimmed },
        ];

        const streamId = crypto.randomUUID();
        addMessages(activeId, [{ id: streamId, role: "assistant", text: "", timestamp: Date.now(), streaming: true }]);

        const writeChunk = (soFar: string) =>
          updateMessage(activeId, streamId, m => ({ ...m, text: soFar }));

        let finalText = "";
        let rounds = 10;

        while (rounds > 0) {
          rounds--;
          const result = await callOpenRouter(openRouterKey, orMessages, {
            model: openRouterModel,
            tools,
            onToken: (_chunk, soFar) => writeChunk(soFar),
            signal: abortRef.current?.signal,
          });

          if (result.type === "text") {
            finalText = result.content;
            break;
          }

          setActivity(result.calls.map(c => c.name));
          const results = await executeTools(result.calls, approve);
          setActivity([]);

          orMessages.push({
            role: "assistant",
            content: null,
            tool_calls: result.calls.map(c => ({
              id: c.id,
              type: "function" as const,
              function: { name: c.name, arguments: JSON.stringify(c.args) },
            })),
          });
          for (const r of results) {
            orMessages.push({ role: "tool", content: r.result, tool_call_id: r.id });
          }
        }

        if (!finalText) finalText = "I tried several approaches but couldn't complete that request. Could you **rephrase what you need** or **ask for something more specific**?";
        const parsed = parseAIResponse(finalText) as AIResponse | null;
        updateMessage(activeId, streamId, m => ({
          ...m, text: parsed?.text ?? finalText, response: parsed ?? undefined, streaming: false,
        }));
      } else {
        const { chatMessage } = await import("@/lib/ml.functions");
        const result = await chatMessage({
          data: {
            message: trimmed,
            context: {
              accountsCount: accounts.length,
              monthlyIncome: live.monthlyIncome,
              monthlyExpenses: live.monthlyExpenses,
              monthlySavings: live.monthlySavings,
              savingsRate: live.savingsRate,
              healthScore: live.healthScore,
              flaggedTxns: live.flaggedTransactions.length,
              lastSyncAt: accounts[0]?.syncedAt,
            },
          },
        });
        addMessages(activeId, [{
          id: crypto.randomUUID(), role: "assistant", text: result.response, timestamp: Date.now(),
        }]);
      }
    } catch (err: any) {
      const stopped = err?.name === "AbortError";
      const errText = stopped ? "_Stopped._" : `\u26a0\ufe0f ${err?.message ?? "Something went wrong"}`;
      const openIdx = msgs.findIndex(m => m.streaming);
      if (openIdx === -1) {
        addMessages(activeId, [{ id: crypto.randomUUID(), role: "assistant", text: errText, timestamp: Date.now() }]);
      } else {
        const streamMsg = msgs[openIdx];
        updateMessage(activeId, streamMsg.id, m => ({
          ...m, streaming: false, text: m.text ? `${m.text}\n\n${errText}` : errText,
        }));
      }
    } finally {
      setActivity([]);
      abortRef.current = null;
      setBusy(false);
    }
  }, [busy, openRouterKey, openRouterModel, rateLimitedSend, accounts, live, activeId, msgs, addMessages, updateMessage, approve]);

  const stopGenerating = useCallback(() => { abortRef.current?.abort(); }, []);

  const { q: spokenQuestion } = Route.useSearch();
  const askedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!spokenQuestion || askedRef.current === spokenQuestion) return;
    askedRef.current = spokenQuestion;
    void send(spokenQuestion);
    navigate({ to: "/assistant", search: {}, replace: true });
  }, [spokenQuestion, send, navigate]);

  const voice = useVoice({
    onFallback: (transcript) => { void send(transcript); },
    onInterim: (text) => setInput(text),
    onHandled: (transcript, spoken) => {
      setInput("");
      addMessages(activeId, [
        { id: crypto.randomUUID(), role: "user", text: transcript, timestamp: Date.now() },
        ...(spoken ? [{ id: crypto.randomUUID(), role: "assistant" as const, text: spoken, timestamp: Date.now() }] : []),
      ]);
    },
  });

  const speakLastResponse = useCallback(async (text: string) => {
    if (voice.speaking) { voice.silence(); return; }
    await voice.say(text);
  }, [voice]);

  useEffect(() => {
    if (!voice.autoSpeak || busy) return;
    const last = msgs[msgs.length - 1];
    if (!last || last.role !== "assistant" || spokenIdsRef.current.has(last.id)) return;
    spokenIdsRef.current.add(last.id);
    void voice.say(last.text);
  }, [msgs, busy, voice]);

  const feedbackMut = useMutation({
    mutationFn: async ({ msg, correct }: { msg: string; correct: string }) => {
      const { chatFeedback } = await import("@/lib/ml.functions");
      return chatFeedback({ data: { message: msg, correctResponse: correct } });
    },
  });

  const lastAiMsg = msgs.filter(m => m.role === "assistant" && !m.streaming).pop();
  const followUps = lastAiMsg ? getFollowUps(lastAiMsg.text) : [];

  return (
    <div className="h-[calc(100vh-4rem)] flex">
      <ConfirmDialog />
      {sidebarOpen && (
        <div className="hidden sm:flex flex-col w-64 shrink-0 border-r border-border bg-background/50 overflow-hidden">
          <div className="p-3 border-b border-border">
            <button onClick={newChat}
              className="w-full inline-flex items-center justify-center gap-2 h-9 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-all">
              <Plus className="size-3.5" /> New chat
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
            {threads.map(t => (
              <div key={t.id}
                onClick={() => { setActiveId(t.id); setSidebarOpen(true); }}
                className={cn(
                  "group flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-pointer text-xs transition-all",
                  t.id === activeId
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                )}>
                <MessageSquare className="size-3.5 shrink-0" />
                <span className="truncate flex-1">{t.title}</span>
                <button onClick={(e) => deleteThread(e, t.id)}
                  className="size-6 rounded-md grid place-items-center opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive transition-all shrink-0">
                  <Trash2 className="size-3" />
                </button>
              </div>
            ))}
          </div>
          <div className="p-2 border-t border-border text-[10px] text-muted-foreground text-center">
            {threads.length} conversation{threads.length !== 1 ? "s" : ""}
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <div className="shrink-0 px-4 sm:px-6 lg:px-8 pt-4 pb-2 border-b border-border">
          <div className="max-w-4xl mx-auto flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)}
              className="size-8 rounded-lg bg-muted grid place-items-center text-muted-foreground hover:text-foreground shrink-0 sm:hidden">
              {sidebarOpen ? <PanelLeftClose className="size-4" /> : <PanelLeft className="size-4" />}
            </button>
            <div className="size-9 rounded-xl gradient-primary grid place-items-center shadow-glow shrink-0">
              <Bot className="size-4 text-primary-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-bold font-display tracking-tight truncate">{activeThread?.title ?? "AI Assistant"}</h1>
              <p className="text-xs text-muted-foreground truncate">
                {voice.listening
                  ? (voice.interim ? `\u201c${voice.interim}\u201d` : "Listening \u2014 speak now")
                  : voice.speaking
                    ? "Speaking\u2026 say \u201cstop\u201d to interrupt"
                    : `${openRouterKey ? "AI agent" : "Self-learning"} \u00b7 ${msgs.length} messages \u00b7 ${voice.supported ? "Voice in/out" : "Voice out"}`}
              </p>
            </div>
            {voice.canSpeak && (
              <button onClick={() => { const next = !voice.autoSpeak; voice.setAutoSpeak(next); if (!next) voice.silence(); }}
                title={voice.autoSpeak ? "Voice replies on" : "Voice replies off"}
                aria-pressed={voice.autoSpeak}
                className={cn("size-9 rounded-xl grid place-items-center transition-all shrink-0", voice.autoSpeak ? "bg-primary/15 text-primary ring-1 ring-primary/30" : "bg-muted text-muted-foreground hover:text-foreground")}>
                {voice.autoSpeak ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
              </button>
            )}
            <button onClick={newChat} title="New chat"
              className="size-9 rounded-xl bg-muted grid place-items-center text-muted-foreground hover:text-foreground shrink-0">
              <Plus className="size-4" />
            </button>
            <OpenRouterSettings />
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="max-w-4xl mx-auto space-y-4">
            {msgs.length === 0 && !busy && (
              <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in-up">
                <div className="size-16 rounded-2xl gradient-primary grid place-items-center mb-4 shadow-glow">
                  <Sparkles className="size-7 text-primary-foreground" />
                </div>
                <h2 className="text-xl font-bold font-display mb-2">What can I help with?</h2>
                <p className="text-sm text-muted-foreground max-w-md">
                  Ask about your balance, spending, fraud alerts, savings goals, or financial health. I use your live data.
                </p>
              </div>
            )}

            {msgs.map((m, idx) => {
              const isLast = idx === msgs.length - 1;
              return (
                <div key={m.id} className={cn("flex gap-3 animate-fade-in-up group", m.role === "user" ? "flex-row-reverse" : "")}>
                  <div className={cn("size-9 rounded-full grid place-items-center shrink-0 mt-1 shadow-sm ring-2 ring-background", m.role === "user" ? "bg-muted ring-border" : "gradient-primary ring-primary/20")}>
                    {m.role === "user" ? <User className="size-4 text-muted-foreground" /> : <Sparkles className="size-4 text-primary-foreground" />}
                  </div>
                  <div className={cn("min-w-0 max-w-[85%] sm:max-w-[75%]", m.role === "user" ? "flex justify-end" : "")}>
                    <div className={cn("p-4 rounded-2xl text-sm leading-relaxed", m.role === "user" ? "bg-primary text-primary-foreground rounded-tr-sm shadow-sm" : "bg-card border border-border rounded-tl-sm shadow-card")}>
                      {m.role === "assistant" && m.response ? (
                        <>
                          <AIResponseRenderer response={m.response} />
                          <div className="mt-3 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => speakLastResponse(m.text)} className="text-[10px] text-muted-foreground hover:text-primary inline-flex items-center gap-1" aria-label="Read aloud">{voice.speaking ? "\uD83D\uDD0A" : "\uD83D\uDD08"} Listen</button>
                            <button onClick={() => feedbackMut.mutate({ msg: msgs[idx - 1]?.text ?? "", correct: m.text })} className="text-[10px] text-muted-foreground hover:text-primary inline-flex items-center gap-1"><ThumbsUp className="size-3" /> Helpful</button>
                            <button onClick={() => copyMessage(m.text, m.id)} className="text-[10px] text-muted-foreground hover:text-primary inline-flex items-center gap-1" title="Copy">
                              {copiedId === m.id ? <Check className="size-3" /> : <Copy className="size-3" />}
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          {m.streaming && isGeneratingJson(m.text) ? (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Loader2 className="size-3.5 animate-spin text-primary" />
                              Generating charts and analysis<span className="animate-pulse">...</span>
                            </div>
                          ) : m.streaming ? (
                            <div className="whitespace-pre-wrap">
                              {m.text}<span className="stream-caret" aria-hidden />
                            </div>
                          ) : (
                            <ChatMarkdown>{m.text}</ChatMarkdown>
                          )}
                          {m.role === "assistant" && !m.streaming && (
                            <div className="mt-2 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => speakLastResponse(m.text)} className="text-[10px] text-muted-foreground hover:text-primary inline-flex items-center gap-1" aria-label="Read aloud">{voice.speaking ? "\uD83D\uDD0A" : "\uD83D\uDD08"} Listen</button>
                              <button onClick={() => feedbackMut.mutate({ msg: msgs[idx - 1]?.text ?? "", correct: m.text })} className="text-[10px] text-muted-foreground hover:text-primary inline-flex items-center gap-1"><ThumbsUp className="size-3" /> Helpful</button>
                              <button onClick={() => copyMessage(m.text, m.id)} className="text-[10px] text-muted-foreground hover:text-primary inline-flex items-center gap-1" title="Copy">
                                {copiedId === m.id ? <Check className="size-3" /> : <Copy className="size-3" />}
                              </button>
                              <button onClick={() => deleteMessage(activeId, m.id)} className="text-[10px] text-muted-foreground hover:text-destructive inline-flex items-center gap-1" title="Delete"><Trash2 className="size-3" /></button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                    <div className={cn("flex items-center gap-2 mt-1 px-1", m.role === "user" ? "justify-end" : "")}>
                      <span className="text-[9px] text-muted-foreground/50">{formatTime(m.timestamp)}</span>
                    </div>
                  </div>
                </div>
              );
            })}

            {busy && !msgs.some(m => m.streaming) && (
              <div className="flex gap-3 animate-fade-in-up">
                <div className="size-9 rounded-full gradient-primary grid place-items-center shrink-0 ring-2 ring-primary/20">
                  <Sparkles className="size-4 text-primary-foreground animate-pulse" />
                </div>
                <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-5 py-4 shadow-card">
                  {activity.length > 0 ? (
                    <div className="space-y-1.5">
                      {activity.map(tool => (
                        <div key={tool} className="flex items-center gap-2 text-xs animate-fade-in">
                          <Loader2 className="size-3 animate-spin text-primary shrink-0" />
                          <span className="text-muted-foreground">{describeTool(tool)}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5" aria-label="Thinking">
                      <span className="typing-dot" />
                      <span className="typing-dot" style={{ animationDelay: "0.15s" }} />
                      <span className="typing-dot" style={{ animationDelay: "0.3s" }} />
                    </div>
                  )}
                </div>
              </div>
            )}

            {msgs.length > 1 && !busy && lastAiMsg && followUps.length > 0 && (
              <div className="flex gap-3">
                <div className="w-9 shrink-0" />
                <div className="flex flex-wrap gap-1.5">
                  {followUps.map((q, i) => (
                    <button key={i} onClick={() => send(q)}
                      className="px-3 py-1.5 rounded-full bg-muted/70 border border-border text-[11px] text-muted-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-200">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="h-2" />
          </div>
        </div>

        {msgs.length === 1 && activeThread?.messages.length === 1 && !busy && (
          <div className="shrink-0 px-4 sm:px-6 lg:px-8 pb-3">
            <div className="max-w-4xl mx-auto">
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map(s => (
                  <button key={s} onClick={() => send(s)}
                    className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted/70 border border-border text-xs font-medium text-muted-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-200">
                    <Plus className="size-3 opacity-0 group-hover:opacity-100 transition-opacity" />{s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="shrink-0 px-4 sm:px-6 lg:px-8 py-4 border-t border-border bg-background/80 backdrop-blur-md">
          <div className="max-w-4xl mx-auto">
            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="relative">
              <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)}
                placeholder={voice.listening ? (voice.interim || "Listening\u2026") : "Ask anything about your money, or press the mic"}
                disabled={busy}
                className="w-full h-12 pl-5 pr-24 rounded-2xl bg-card border border-border focus:border-primary focus:shadow-glow focus:outline-none text-sm placeholder:text-muted-foreground/60 disabled:opacity-50 transition-all" />
              <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button type="button" onClick={voice.toggle} disabled={busy}
                  className={cn("size-9 rounded-xl grid place-items-center transition-all", voice.listening ? "bg-destructive text-destructive-foreground animate-pulse shadow-glow" : "bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary")}
                  aria-label={voice.listening ? "Stop listening" : "Speak"}>
                  {voice.listening ? <MicOff className="size-4" /> : <Mic className="size-4" />}
                </button>
                {busy ? (
                  <button type="button" onClick={stopGenerating}
                    className="size-9 rounded-xl bg-destructive text-destructive-foreground grid place-items-center hover:opacity-90 shadow-glow" aria-label="Stop">
                    <div className="size-3.5 rounded-sm bg-current" />
                  </button>
                ) : (
                  <button type="submit" disabled={!input.trim()}
                    className={cn("size-9 rounded-xl grid place-items-center transition-all", input.trim() ? "gradient-primary text-primary-foreground shadow-glow hover:opacity-90" : "bg-muted text-muted-foreground")} aria-label="Send">
                    <Send className="size-4" />
                  </button>
                )}
              </div>
            </form>
            <p className="mt-1.5 text-[10px] text-muted-foreground text-center">
              {voice.supported
                ? <>Speak to ask \u2014 try <button type="button" onClick={() => setInput(VOICE_HELP[0])} className="underline hover:text-primary">\u201c{VOICE_HELP[0]}\u201d</button> \u00b7 </>
                : "Voice input needs a Chromium browser \u00b7 "}
              {openRouterKey ? "Powered by OpenRouter AI" : "AI self-learning \u00b7 Feedback helps me improve"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
