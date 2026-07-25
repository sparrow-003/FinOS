import { formatAmount } from "./prefs";

export type AccountType = "checking" | "savings" | "credit" | "loan" | "investment";

export type Account = {
  id: string;
  bank: string;
  name: string;
  last4: string;
  type: AccountType;
  balance: number;
  limit?: number;
  apr?: number;
  color: string;
  syncedAt?: string;
};

export type Category =
  | "groceries" | "dining" | "fuel" | "shopping" | "entertainment"
  | "utilities" | "rent" | "salary" | "transfer" | "subscription"
  | "health" | "travel" | "education" | "investment" | "other";

export type Transaction = {
  id: string;
  date: string;
  accountId: string;
  merchant: string;
  category: Category;
  amount: number;
  risk: number;
  reasons: string[];
  isNewPayee?: boolean;
  isSubscription?: boolean;
};

export type Bill = { id: string; name: string; amount: number; dueDate: string; category: Category; autopay: boolean };
export type Goal = { id: string; name: string; target: number; saved: number; deadline: string; emoji: string };
export type Budget = { category: Category; monthly: number; icon: string };
export type Notification = { id: string; kind: "info" | "warn" | "success" | "danger"; title: string; body: string; time: string };
export type Workflow = { id: string; name: string; trigger: string; action: string; enabled: boolean; runs: number };
export type Rule = { id: string; when: string; then: string; enabled: boolean };

export const riskLevel = (r: number): "safe" | "low" | "medium" | "high" =>
  r >= 70 ? "high" : r >= 40 ? "medium" : r >= 20 ? "low" : "safe";

export const currency = (n: number, opts: { compact?: boolean; sign?: boolean } = {}) =>
  formatAmount(n, opts);

export const categoryColor = (c: Category): string => ({
  groceries: "hsl(160 84% 39%)",
  dining: "hsl(24 95% 53%)",
  fuel: "hsl(48 96% 50%)",
  shopping: "hsl(215 89% 47%)",
  entertainment: "hsl(268 83% 58%)",
  utilities: "hsl(199 100% 40%)",
  rent: "hsl(340 82% 52%)",
  salary: "hsl(160 84% 39%)",
  transfer: "hsl(220 9% 46%)",
  subscription: "hsl(280 60% 50%)",
  health: "hsl(0 84% 60%)",
  travel: "hsl(190 90% 45%)",
  education: "hsl(45 93% 47%)",
  investment: "hsl(150 60% 40%)",
  other: "hsl(220 9% 46%)",
}[c]);
