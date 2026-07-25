import { createFileRoute } from "@tanstack/react-router";
import { NOTIFICATIONS } from "@/lib/finos-data";
import { SectionHeading } from "@/components/finos-ui";
import { Bell, AlertTriangle, CheckCircle2, Info, ShieldAlert } from "lucide-react";

export const Route = createFileRoute("/notifications")({
  head: () => ({ meta: [
    { title: "Notifications · SOICA finOS" },
    { name: "description", content: "Every alert, in one feed." },
    { property: "og:title", content: "Notifications · SOICA finOS" },
    { property: "og:description", content: "Smart real-time alerts for your money." },
  ]}),
  component: Notes,
});

const ICON = { danger: ShieldAlert, warn: AlertTriangle, success: CheckCircle2, info: Info };
const TONE = {
  danger:  "bg-destructive/10 text-destructive border-destructive/20",
  warn:    "bg-accent/10 text-accent-foreground border-accent/20",
  success: "bg-success/10 text-success border-success/20",
  info:    "bg-primary/10 text-primary border-primary/20",
};

function Notes() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <SectionHeading eyebrow="Alerts" title="Notifications" description="Everything worth knowing — surfaced the moment it matters."
        right={<button className="text-xs text-primary hover:underline">Mark all as read</button>} />

      <div className="space-y-3">
        {NOTIFICATIONS.map(n => {
          const Icon = ICON[n.kind];
          return (
            <div key={n.id} className={"p-5 rounded-xl border " + TONE[n.kind]}>
              <div className="flex items-start gap-4">
                <div className="size-10 rounded-lg bg-background/60 grid place-items-center shrink-0">
                  <Icon className="size-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{n.title}</p>
                    <span className="text-xs text-muted-foreground shrink-0">{n.time}</span>
                  </div>
                  <p className="text-sm mt-1 text-muted-foreground">{n.body}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
