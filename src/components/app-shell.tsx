import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  Command,
  LayoutDashboard,
  Wallet,
  CreditCard,
  Receipt,
  Search,
  BarChart3,
  Bot,
  Target,
  Workflow,
  Shield,
  FileText,
  User,
  Settings,
  LogOut,
  Menu,
  Moon,
  Sun,
  X,
  ChevronDown,
  Sparkles,
  Mic,
  MicOff,
  VolumeX,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { getSession, signOut } from "@/lib/session";
import { useRemoteNotifications, useDataSource } from "@/lib/data-service";
import { usePrefs, setPref, systemPrefersDark } from "@/lib/prefs";
import { useVoice } from "@/hooks/use-voice";
import { cn } from "@/lib/utils";

type NavItem = { to: string; label: string };
type NavGroup = { id: string; label: string; icon: LucideIcon; to?: string; items?: NavItem[] };

const NAV: NavGroup[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, to: "/dashboard" },
  {
    id: "accounts",
    label: "Accounts",
    icon: Wallet,
    items: [
      { to: "/accounts", label: "All Accounts" },
      { to: "/balances", label: "Balances" },
    ],
  },
  {
    id: "tx",
    label: "Transactions",
    icon: Receipt,
    items: [
      { to: "/transactions", label: "History" },
      { to: "/categories", label: "Categories" },
      { to: "/search", label: "Search" },
    ],
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: BarChart3,
    items: [
      { to: "/spending", label: "Spending Analysis" },
      { to: "/income", label: "Income vs Expense" },
      { to: "/cashflow", label: "Cash Flow" },
      { to: "/health", label: "Financial Health" },
    ],
  },
  {
    id: "ai",
    label: "AI Assistant",
    icon: Bot,
    items: [
      { to: "/assistant", label: "Chat" },
      { to: "/insights", label: "Insights" },
      { to: "/recommendations", label: "Recommendations" },
    ],
  },
  {
    id: "budget",
    label: "Budget & Savings",
    icon: Target,
    items: [
      { to: "/budget", label: "Budget Planner" },
      { to: "/goals", label: "Savings Goals" },
    ],
  },
  {
    id: "flows",
    label: "Smart Workflows",
    icon: Workflow,
    items: [
      { to: "/smart-workflows", label: "Automation" },
      { to: "/rules", label: "Rules" },
    ],
  },
  { id: "payments", label: "Payments", icon: CreditCard, to: "/payments" },
  { id: "fraud", label: "Fraud Detection", icon: Shield, to: "/fraud" },
  { id: "notif", label: "Notifications", icon: Bell, to: "/notifications" },
  { id: "reports", label: "Reports", icon: FileText, to: "/reports" },
  { id: "profile", label: "Profile", icon: User, to: "/profile" },
  { id: "settings", label: "Settings", icon: Settings, to: "/settings" },
  { id: "setup", label: "Setup", icon: Settings, to: "/setup" },
];

function isActive(pathname: string, item: NavItem | NavGroup): boolean {
  const to = "to" in item ? item.to : undefined;
  if (to && pathname === to) return true;
  if ("items" in item && item.items) return item.items.some((i) => pathname === i.to);
  return false;
}

/**
 * Global voice control. Lives in the shell so "open my transactions" or "what's my
 * net worth" works from any page, not just the assistant. Anything it can't handle
 * locally is handed to the assistant page, which has the full agent.
 */
function VoiceButton() {
  const navigate = useNavigate();
  const voice = useVoice({
    onFallback: (transcript) => {
      // Not a command — let the full agent answer it on the assistant page.
      navigate({ to: "/assistant", search: { q: transcript } as never });
    },
  });

  if (!voice.supported) return null;

  return (
    <div className="flex items-center gap-1">
      {(voice.listening || voice.speaking) && (
        <span className="hidden md:inline text-[10px] text-muted-foreground max-w-[180px] truncate">
          {voice.listening ? voice.interim || "Listening…" : "Speaking…"}
        </span>
      )}
      {voice.speaking && (
        <button
          onClick={voice.silence}
          className="size-9 rounded-lg grid place-items-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Stop speaking"
          title="Stop speaking"
        >
          <VolumeX className="size-4" />
        </button>
      )}
      <button
        onClick={voice.toggle}
        aria-label={voice.listening ? "Stop listening" : "Voice command"}
        aria-pressed={voice.listening}
        title={voice.listening ? "Stop listening" : "Voice command — try “open my transactions”"}
        className={cn(
          "size-9 rounded-lg grid place-items-center transition-all",
          voice.listening
            ? "bg-destructive text-destructive-foreground animate-pulse"
            : "text-muted-foreground hover:text-foreground hover:bg-muted",
        )}
      >
        {voice.listening ? <MicOff className="size-4" /> : <Mic className="size-4" />}
      </button>
    </div>
  );
}

/** Says whether the numbers on screen came from the bank or from sample data. */
function DataSourceBadge() {
  const { isLive, accountCount, transactionCount, fetchedAt, error, scoredBy } = useDataSource();
  const title = isLive
    ? `Live OBIE data · ${accountCount} accounts · ${transactionCount} transactions${fetchedAt ? ` · fetched ${new Date(fetchedAt).toLocaleTimeString()}` : ""}${scoredBy === "python" ? " · risk scored by Python engine" : ""}`
    : `Sample data${error ? ` — bank unreachable: ${error}` : ""}`;
  return (
    <span
      title={title}
      className={
        "hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border " +
        (isLive
          ? "bg-success/10 text-success border-success/20"
          : "bg-accent/10 text-accent-foreground border-accent/20")
      }
    >
      <span className={"size-1.5 rounded-full " + (isLive ? "bg-success animate-pulse" : "bg-accent")} />
      {isLive ? `Live · ${accountCount} accts` : "Sample data"}
    </span>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  // Subscribing here means a currency or theme change on the settings page
  // re-renders every page immediately, and the header toggle and Settings ›
  // Appearance stay one source of truth instead of fighting over the dark class.
  const prefs = usePrefs();
  const dark = prefs.theme === "dark" || (prefs.theme === "system" && systemPrefersDark());
  const session = getSession();
  const initials = (session?.name ?? "JD")
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const { data: remoteNotifs = [] } = useRemoteNotifications();
  const unreadCount = remoteNotifs.filter((n) => !n.read).length;

  // Open groups: expand any that contains active route by default
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const g of NAV) if (g.items && g.items.some((i) => pathname === i.to)) init[g.id] = true;
    return init;
  });

  function handleSignOut() {
    signOut();
    navigate({ to: "/login" });
  }

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [mobileOpen]);

  return (
    <div className="min-h-screen flex w-full bg-background text-foreground">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden animate-fade-in"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={
          "fixed md:sticky top-0 left-0 z-50 h-screen flex flex-col shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground " +
          "transition-transform duration-300 ease-out w-[280px] " +
          (mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0")
        }
      >
        <div className="h-16 flex items-center gap-3 px-5 border-b border-sidebar-border shrink-0">
          <div className="size-9 rounded-xl gradient-primary grid place-items-center shadow-glow shrink-0">
            <Command className="size-4 text-primary-foreground" strokeWidth={2.25} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-bold font-display tracking-tight leading-none truncate">
              SOICA <span className="text-primary">finOS</span>
            </div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1">
              v1.0 · Live
            </div>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden size-8 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground"
            aria-label="Close menu"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto overscroll-contain">
          {NAV.map((g) => {
            const Icon = g.icon;
            const active = isActive(pathname, g);
            if (g.to) {
              return (
                <Link
                  key={g.id}
                  to={g.to}
                  className={
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all " +
                    (active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground")
                  }
                >
                  <Icon className="size-[18px] shrink-0" strokeWidth={active ? 2.25 : 1.75} />
                  <span className="truncate">{g.label}</span>
                  {active && (
                    <span className="ml-auto size-1.5 rounded-full bg-primary animate-pulse-ring" />
                  )}
                </Link>
              );
            }
            const open = openGroups[g.id] ?? false;
            return (
              <div key={g.id}>
                <button
                  onClick={() => setOpenGroups((o) => ({ ...o, [g.id]: !o[g.id] }))}
                  className={
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all " +
                    (active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted")
                  }
                >
                  <Icon className="size-[18px] shrink-0" strokeWidth={active ? 2.25 : 1.75} />
                  <span className="truncate flex-1 text-left">{g.label}</span>
                  <ChevronDown
                    className={"size-4 transition-transform " + (open ? "rotate-180" : "")}
                  />
                </button>
                {open && g.items && (
                  <div className="ml-4 mt-1 mb-1 pl-4 border-l border-border space-y-0.5">
                    {g.items.map((item) => {
                      const iactive = pathname === item.to;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          className={
                            "block px-3 py-1.5 rounded-md text-xs font-medium transition-colors " +
                            (iactive
                              ? "bg-primary/10 text-primary"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted")
                          }
                        >
                          {item.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="p-3 border-t border-sidebar-border space-y-2 shrink-0">
          <div className="p-3 rounded-xl bg-muted/60 border border-border">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="size-3.5 text-accent shrink-0" />
              <p className="text-xs font-semibold truncate">{session?.name ?? "Guest"}</p>
            </div>
            <p className="text-[11px] text-muted-foreground truncate">
              {session?.email ?? "Not signed in"}
            </p>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Sign out"
          >
            <LogOut className="size-4 shrink-0" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 w-full">
        <header className="h-16 shrink-0 border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-30 flex items-center gap-2 sm:gap-3 px-3 sm:px-6">
          <button
            onClick={() => setMobileOpen(true)}
            className="md:hidden size-9 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground hover:text-foreground transition-colors shrink-0"
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>

          <div className="relative flex-1 min-w-0 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Link
              to="/search"
              className="block w-full h-9 pl-9 pr-3 rounded-lg bg-muted/60 border border-transparent hover:border-border text-sm text-muted-foreground flex items-center"
            >
              Search transactions, merchants, categories…
            </Link>
          </div>

          <div className="ml-auto flex items-center gap-1 sm:gap-2 shrink-0">
            <DataSourceBadge />
            <VoiceButton />
            <button
              onClick={() => setPref("theme", dark ? "light" : "dark")}
              className="size-9 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground hover:text-foreground transition-colors"
              aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
              title={`Theme: ${prefs.theme}`}
            >
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="size-9 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground hover:text-foreground transition-colors relative"
                aria-label="Notifications"
              >
                <Bell className="size-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold grid place-items-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-card border border-border rounded-xl shadow-lg overflow-hidden animate-fade-in-up z-50">
                  <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                    <p className="text-sm font-semibold">Notifications</p>
                    <Link to="/notifications" className="text-xs text-primary hover:underline">
                      View all
                    </Link>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {remoteNotifs.slice(0, 5).map((n) => (
                      <div
                        key={n.id}
                        className="px-4 py-3 border-b border-border last:border-0 hover:bg-muted/50"
                      >
                        <div className="flex items-start gap-2">
                          <span
                            className={
                              "mt-1 size-2 rounded-full shrink-0 " +
                              (n.kind === "danger"
                                ? "bg-destructive"
                                : n.kind === "warn"
                                  ? "bg-accent"
                                  : n.kind === "success"
                                    ? "bg-primary"
                                    : "bg-muted-foreground")
                            }
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold truncate">{n.title}</p>
                            <p className="text-[11px] text-muted-foreground line-clamp-2">
                              {n.body}
                            </p>
                            <p className="text-[10px] text-muted-foreground mt-1">{n.time}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <Link
              to="/profile"
              className="ml-1 flex items-center gap-2 pl-2 sm:pl-3 border-l border-border group"
            >
              <div className="size-8 rounded-full gradient-primary grid place-items-center text-primary-foreground text-xs font-bold shrink-0">
                {initials}
              </div>
              <div className="hidden xl:block text-xs leading-tight text-left">
                <p className="font-semibold group-hover:text-primary transition-colors">
                  {session?.name ?? "Guest"}
                </p>
                <p className="text-muted-foreground truncate max-w-[140px]">
                  {session?.email ?? "Sign in"}
                </p>
              </div>
            </Link>
          </div>
        </header>

        <main key={pathname} className="flex-1 overflow-y-auto animate-fade-in-up">
          {children}
        </main>
      </div>
    </div>
  );
}
