import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  Command,
  LayoutDashboard,
  LineChart,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  PieChart,
  Search,
  Shield,
  Sparkles,
  Sun,
  Wallet,
  Workflow,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { getSession, signOut } from "@/lib/session";

const NAV = [
  { to: "/dashboard", label: "Command",         icon: LayoutDashboard, group: "overview" },
  { to: "/accounts",  label: "Accounts",        icon: Wallet,          group: "overview" },
  { to: "/insights",  label: "Insights",        icon: PieChart,        group: "overview" },
  { to: "/shield",    label: "ScamShield",      icon: Shield,          group: "intelligence" },
  { to: "/twin",      label: "Financial Twin",  icon: LineChart,       group: "intelligence" },
  { to: "/workflows", label: "Workflows",       icon: Workflow,        group: "automation" },
  { to: "/copilot",   label: "Copilot",         icon: MessageSquare,   group: "automation" },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const session = getSession();
  const initials = (session?.name ?? "JD").split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();

  function handleSignOut() {
    signOut();
    navigate({ to: "/login" });
  }

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  // Close mobile drawer on route change
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  // Lock body scroll when drawer open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = ""; };
    }
  }, [mobileOpen]);

  const sidebarWidth = collapsed ? "md:w-[80px]" : "md:w-[280px]";

  return (
    <div className="min-h-screen flex w-full bg-background text-foreground">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden animate-fade-in"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={
          "fixed md:sticky top-0 left-0 z-50 h-screen flex flex-col shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground " +
          "transition-transform md:transition-[width] duration-300 ease-out w-[280px] " +
          sidebarWidth + " " +
          (mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0")
        }
      >
        <div className="h-16 flex items-center gap-3 px-5 border-b border-sidebar-border">
          <div className="size-9 rounded-xl gradient-primary grid place-items-center shadow-glow shrink-0">
            <Command className="size-4 text-primary-foreground" strokeWidth={2.25} />
          </div>
          {!collapsed && (
            <div className="animate-fade-in min-w-0 flex-1">
              <div className="text-sm font-bold font-display tracking-tight leading-none truncate">
                SOICA <span className="text-primary">finOS</span>
              </div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1">
                v1.0 · Live
              </div>
            </div>
          )}
          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden size-8 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground"
            aria-label="Close menu"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto overscroll-contain">
          {(["overview", "intelligence", "automation"] as const).map((group) => (
            <div key={group}>
              {!collapsed && (
                <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/70">
                  {group}
                </p>
              )}
              <div className="space-y-1">
                {NAV.filter((n) => n.group === group).map(({ to, label, icon: Icon }) => {
                  const active = pathname === to;
                  return (
                    <Link
                      key={to}
                      to={to}
                      className={
                        "group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 " +
                        (active
                          ? "bg-primary/10 text-primary shadow-glow"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground active:scale-[0.98]")
                      }
                    >
                      <Icon
                        className={"size-[18px] shrink-0 " + (active ? "text-primary" : "")}
                        strokeWidth={active ? 2.25 : 1.75}
                      />
                      {!collapsed && <span className="truncate">{label}</span>}
                      {!collapsed && active && (
                        <span className="ml-auto size-1.5 rounded-full bg-primary animate-pulse-ring" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-sidebar-border space-y-2">
          {!collapsed ? (
            <div className="p-3 rounded-xl bg-muted/60 border border-border">
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="size-3.5 text-accent shrink-0" />
                <p className="text-xs font-semibold truncate">{session?.name ?? "Acme Holdings"}</p>
              </div>
              <p className="text-[11px] text-muted-foreground truncate">{session?.email ?? "3 accounts synced"}</p>
            </div>
          ) : (
            <div className="grid place-items-center py-2">
              <div className="size-8 rounded-full gradient-primary grid place-items-center text-primary-foreground text-[11px] font-bold">
                {initials}
              </div>
            </div>
          )}
          <button
            onClick={handleSignOut}
            className={"w-full flex items-center gap-2 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors " + (collapsed ? "justify-center px-2 py-2" : "px-3 py-2")}
            aria-label="Sign out"
          >
            <LogOut className="size-4 shrink-0" />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0 w-full">
        <header className="h-16 shrink-0 border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-30 flex items-center gap-2 sm:gap-3 px-3 sm:px-6">
          <button
            onClick={() => setMobileOpen(true)}
            className="md:hidden size-9 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground hover:text-foreground transition-colors shrink-0"
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden md:grid size-9 rounded-lg hover:bg-muted place-items-center text-muted-foreground hover:text-foreground transition-colors shrink-0"
            aria-label="Toggle sidebar"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <rect x="1.5" y="2.5" width="13" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <line x1="6" y1="3" x2="6" y2="13" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>

          <div className="relative flex-1 min-w-0 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              placeholder="Search…"
              className="w-full h-9 pl-9 pr-3 sm:pr-16 rounded-lg bg-muted/60 border border-transparent hover:border-border focus:border-primary focus:bg-background focus:outline-none focus:shadow-glow text-sm transition-all"
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden lg:inline-flex items-center px-1.5 h-5 rounded border border-border bg-background text-[10px] font-mono text-muted-foreground">
              ⌘K
            </kbd>
          </div>

          <div className="ml-auto flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              onClick={() => setDark((d) => !d)}
              className="size-9 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Toggle theme"
            >
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
            <button className="size-9 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground hover:text-foreground transition-colors relative" aria-label="Notifications">
              <Bell className="size-4" />
              <span className="absolute top-2 right-2 size-1.5 rounded-full bg-accent animate-pulse-ring" />
            </button>
            <button onClick={handleSignOut} className="ml-1 flex items-center gap-2 pl-2 sm:pl-3 border-l border-border group" aria-label="Sign out">
              <div className="size-8 rounded-full gradient-primary grid place-items-center text-primary-foreground text-xs font-bold shrink-0">
                {initials}
              </div>
              <div className="hidden xl:block text-xs leading-tight text-left">
                <p className="font-semibold group-hover:text-primary transition-colors">{session?.name ?? "Guest"}</p>
                <p className="text-muted-foreground truncate max-w-[140px]">{session?.email ?? "Sign in"}</p>
              </div>
            </button>
          </div>
        </header>

        <main key={pathname} className="flex-1 overflow-y-auto animate-fade-in-up">
          {children}
        </main>
      </div>
    </div>
  );
}
