export type Message = {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: number;
};

export type Intent = {
  id: string;
  patterns: string[];
  response: string | ((vars: Record<string, string>, context: ChatContext) => string);
  category: string;
  priority: number;
  learnable: boolean;
};

export type ChatContext = {
  recentMessages: Message[];
  userName?: string;
  accountsCount?: number;
  monthlyIncome?: number;
  monthlyExpenses?: number;
  monthlySavings?: number;
  savingsRate?: number;
  healthScore?: number;
  flaggedTxns?: number;
  lastSyncAt?: string;
};

const MAX_MEMORY = 50;

export class ChatMemory {
  private messages: Message[] = [];
  private learnedPatterns: Map<string, string> = new Map();

  addMessage(msg: Message): void {
    this.messages.push(msg);
    if (this.messages.length > MAX_MEMORY) {
      this.messages = this.messages.slice(-MAX_MEMORY);
    }
  }

  getRecent(limit = 10): Message[] {
    return this.messages.slice(-limit);
  }

  getAll(): Message[] {
    return this.messages;
  }

  learn(pattern: string, response: string): void {
    this.learnedPatterns.set(pattern.toLowerCase(), response);
  }

  findLearned(input: string): string | null {
    const lower = input.toLowerCase();
    for (const [pattern, response] of this.learnedPatterns) {
      if (lower.includes(pattern)) return response;
    }
    return null;
  }

  getLearnedCount(): number {
    return this.learnedPatterns.size;
  }

  clear(): void {
    this.messages = [];
  }
}

export const chatMemory = new ChatMemory();

// ---------------------------------------------------------------------------
// Long-term memory — facts the user told us, kept across threads and reloads
// ---------------------------------------------------------------------------

export type Fact = { text: string; at: number };

const FACTS_KEY = "finos.chat.facts";
const MAX_FACTS = 40;
// ponytail: localStorage, same store as the chat threads. Move to the
// user_settings table if facts need to follow the user across devices.

export function loadFacts(): Fact[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = JSON.parse(localStorage.getItem(FACTS_KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((f) => typeof f?.text === "string") : [];
  } catch {
    return [];
  }
}

function saveFacts(facts: Fact[]): void {
  try {
    localStorage.setItem(FACTS_KEY, JSON.stringify(facts.slice(-MAX_FACTS)));
  } catch { /* quota or private mode — memory is best-effort */ }
}

/** Stores one fact. Same text twice is one fact, refreshed. */
export function rememberFact(text: string): Fact[] {
  const clean = text.trim().slice(0, 240);
  if (!clean) return loadFacts();
  const next = [...loadFacts().filter((f) => f.text.toLowerCase() !== clean.toLowerCase()), { text: clean, at: Date.now() }];
  saveFacts(next);
  return next;
}

/** Drops facts containing `match`; no match given clears everything. */
export function forgetFacts(match?: string): number {
  const before = loadFacts();
  const q = match?.trim().toLowerCase();
  const next = q ? before.filter((f) => !f.text.toLowerCase().includes(q)) : [];
  saveFacts(next);
  return before.length - next.length;
}
