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
