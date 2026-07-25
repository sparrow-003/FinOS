// Client preferences — one localStorage-backed store for everything the user
// toggles, chooses, edits, or dismisses in the UI.
//
// Why a store and not useState per page: a <Toggle> holding its own useState
// forgets the choice on the next render/reload, which is what made the settings
// page look wired but do nothing.
//
// ponytail: localStorage + useSyncExternalStore, no zustand/redux. Swap the
// load/save pair for a server call if prefs ever need to follow the user across
// devices.
import { useSyncExternalStore } from "react";

export type Prefs = {
  // notifications
  pushNotifications: boolean;
  emailDigests: boolean;
  billReminders: boolean;
  // security
  twoFactor: boolean;
  twoFactorLargeTransfers: boolean;
  biometric: boolean;
  // regional
  currency: "USD" | "EUR" | "GBP" | "INR";
  language: "en" | "es" | "fr";
  // appearance
  theme: "system" | "light" | "dark";
  compact: boolean;
  // profile edits (session only carries name + email)
  profileName: string | null;
  profilePhone: string;
  profileAddress: string;
  // recommendations: id -> decision
  recommendations: Record<string, { status: "applied" | "snoozed"; at: number }>;
  // revoked device ids
  revokedDevices: string[];
  // notification ids — alerts are generated from live data, so read/dismissed
  // state is the only thing worth storing
  readNotifications: string[];
  dismissedNotifications: string[];
  // voice assistant
  voiceAutoSpeak: boolean;
  voiceHandsFree: boolean;
  voiceLang: string;
};

export const DEFAULT_PREFS: Prefs = {
  pushNotifications: true,
  emailDigests: true,
  billReminders: true,
  twoFactor: true,
  twoFactorLargeTransfers: true,
  biometric: false,
  // The OBIE sandbox reports in GBP, so that's the honest default.
  currency: "GBP",
  language: "en",
  theme: "system",
  compact: false,
  profileName: null,
  profilePhone: "+1 (415) 555-0199",
  profileAddress: "San Francisco, CA",
  recommendations: {},
  revokedDevices: [],
  readNotifications: [],
  dismissedNotifications: [],
  // Speaking replies aloud is opt-in: it would be startling as a default.
  voiceAutoSpeak: false,
  voiceHandsFree: false,
  voiceLang: "en-US",
};

export const CURRENCIES = {
  USD: { symbol: "$", locale: "en-US", label: "USD ($)" },
  EUR: { symbol: "€", locale: "de-DE", label: "EUR (€)" },
  GBP: { symbol: "£", locale: "en-GB", label: "GBP (£)" },
  INR: { symbol: "₹", locale: "en-IN", label: "INR (₹)" },
} as const;

export const LANGUAGES = { en: "English", es: "Español", fr: "Français" } as const;

const KEY = "finos.prefs";
const listeners = new Set<() => void>();

// Starts at defaults so SSR and the first client render agree; hydrate() pulls
// the stored values in once we're past hydration.
let state: Prefs = DEFAULT_PREFS;
let hydrated = false;

function emit() {
  for (const l of listeners) l();
}

export function getPrefs(): Prefs {
  return state;
}

export function setPref<K extends keyof Prefs>(key: K, value: Prefs[K]): void {
  state = { ...state, [key]: value };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* private mode / quota — keep the in-memory value */
  }
  applyToDocument();
  emit();
}

export function resetPrefs(): void {
  state = DEFAULT_PREFS;
  try {
    localStorage.removeItem(KEY);
  } catch { /* ignore */ }
  applyToDocument();
  emit();
}

/** Read stored prefs and apply them. Call once, after hydration. */
export function hydratePrefs(): void {
  if (hydrated) return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<Prefs>) };
  } catch {
    /* corrupt payload — stay on defaults */
  }
  applyToDocument();
  emit();

  // Follow the OS when theme is "system".
  window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (state.theme === "system") applyToDocument();
  });
}

export function systemPrefersDark(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches === true;
}

/** The two prefs with a visual effect: theme and density. */
export function applyToDocument(): void {
  if (typeof document === "undefined") return;
  const dark = state.theme === "dark" || (state.theme === "system" && systemPrefersDark());
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.classList.toggle("compact", state.compact);
}

export function usePrefs(): Prefs {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getPrefs,
    () => DEFAULT_PREFS,
  );
}

// --- currency formatting -------------------------------------------------
// finos-data.currency() calls these so a change on the settings page moves
// every amount in the app, not just this page.

export function activeCurrency() {
  return CURRENCIES[state.currency] ?? CURRENCIES.USD;
}

export function formatAmount(n: number, opts: { compact?: boolean; sign?: boolean } = {}): string {
  const { symbol, locale } = activeCurrency();
  const abs = Math.abs(n);
  const formatted = opts.compact
    ? new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(abs)
    : new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(abs);
  const sign = opts.sign ? (n < 0 ? "−" : "+") : n < 0 ? "−" : "";
  return `${sign}${symbol}${formatted}`;
}
