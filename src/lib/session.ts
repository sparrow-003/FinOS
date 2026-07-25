// Client-side session store (demo portal — no backend).
// Any credentials work; email is persisted so the UI can personalize.

const KEY = "finos.session";

export type Session = { email: string; name: string; loginAt: number };

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function signIn(email: string): Session {
  const name = email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) || "Founder";
  const s: Session = { email, name, loginAt: Date.now() };
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new Event("finos:session"));
  return s;
}

export function signOut() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("finos:session"));
}
