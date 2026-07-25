import { createFileRoute } from "@tanstack/react-router";
import { useRemoteNotifications, useMarkNotificationRead, useMarkAllNotificationsRead, useDeleteNotification } from "@/lib/data-service";
import { SectionHeading } from "@/components/finos-ui";
import { Bell, AlertTriangle, CheckCircle2, Info, ShieldAlert, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useConfirm } from "@/hooks/use-confirm";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications · SOICA finOS" },
      { name: "description", content: "Every alert, in one feed." },
      { property: "og:title", content: "Notifications · SOICA finOS" },
      { property: "og:description", content: "Smart real-time alerts for your money." },
    ],
  }),
  component: Notes,
});

const ICON: Record<string, typeof Bell> = { danger: ShieldAlert, warn: AlertTriangle, success: CheckCircle2, info: Info };
const TONE: Record<string, string> = {
  danger: "bg-destructive/10 text-destructive border-destructive/20",
  warn: "bg-accent/10 text-accent-foreground border-accent/20",
  success: "bg-success/10 text-success border-success/20",
  info: "bg-primary/10 text-primary border-primary/20",
};

function Notes() {
  const { data: notifications = [] } = useRemoteNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const deleteNotification = useDeleteNotification();
  const { confirm, ConfirmDialog } = useConfirm();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <SectionHeading
        eyebrow="Alerts"
        title="Notifications"
        description={`${unreadCount} unread · Everything worth knowing — surfaced the moment it matters.`}
        right={
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button onClick={() => markAllRead.mutate()} className="text-xs text-primary hover:underline">
                Mark all as read
              </button>
            )}
          </div>
        }
      />

      <div className="space-y-3">
        {notifications.length === 0 && (
          <div className="p-12 text-center text-muted-foreground">
            <Bell className="size-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No notifications. You're all caught up!</p>
          </div>
        )}
        {notifications.map((n) => {
          const Icon = ICON[n.kind] ?? Bell;
          return (
            <div
              key={n.id}
              onClick={() => { if (!n.read) markRead.mutate(n.id); }}
              className={cn(
                "p-5 rounded-xl border cursor-pointer transition-all hover:shadow-sm",
                TONE[n.kind] ?? TONE.info,
                !n.read && "ring-1 ring-primary/30",
              )}
            >
              <div className="flex items-start gap-4">
                <div className="size-10 rounded-lg bg-background/60 grid place-items-center shrink-0">
                  <Icon className="size-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold flex items-center gap-2">
                      {n.title}
                      {!n.read && <span className="size-2 rounded-full bg-primary animate-pulse" />}
                    </p>
                    <span className="text-xs text-muted-foreground shrink-0">{n.time}</span>
                  </div>
                  <p className="text-sm mt-1 text-muted-foreground">{n.body}</p>
                </div>
                <button
                  onClick={async (e) => {
                    e.stopPropagation();
                    const ok = await confirm("Dismiss notification?", `Remove "${n.title}"?`);
                    if (!ok) return;
                    deleteNotification.mutate(n.id);
                  }}
                  className="size-8 rounded-lg hover:bg-background/60 grid place-items-center opacity-0 hover:opacity-100 transition-opacity shrink-0"
                  aria-label="Dismiss"
                >
                  <Trash2 className="size-3.5 text-muted-foreground" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20">
        <p className="text-xs uppercase tracking-widest text-primary font-semibold">
          Real-time alerts
        </p>
        <p className="mt-2 text-sm">
          Notifications update in real time via <span className="font-bold">Supabase Realtime</span>
          . When the bank detects unusual activity, bills due, or milestones reached — you'll know
          instantly.
        </p>
      </div>
      <ConfirmDialog />
    </div>
  );
}
