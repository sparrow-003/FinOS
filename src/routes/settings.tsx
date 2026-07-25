import { createFileRoute } from "@tanstack/react-router";
import { SectionHeading } from "@/components/finos-ui";
import { useState } from "react";
import { Bell, Shield, Palette, Globe, DollarSign, Smartphone } from "lucide-react";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [
    { title: "Settings · SOICA finOS" },
    { name: "description", content: "Preferences, security, notifications, integrations." },
    { property: "og:title", content: "Settings · SOICA finOS" },
    { property: "og:description", content: "Configure your finOS experience." },
  ]}),
  component: Settings,
});

function Toggle({ on: initial }: { on: boolean }) {
  const [on, setOn] = useState(initial);
  return (
    <button onClick={() => setOn(v => !v)} className={"relative w-11 h-6 rounded-full transition-colors " + (on ? "bg-primary" : "bg-muted")}>
      <span className={"absolute top-0.5 size-5 rounded-full bg-white transition-transform " + (on ? "translate-x-5" : "translate-x-0.5")} />
    </button>
  );
}

function Group({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
  return (
    <div className="p-6 bg-card border border-border rounded-xl shadow-card">
      <div className="flex items-center gap-3 mb-4">
        <div className="size-9 rounded-lg bg-primary/10 text-primary grid place-items-center"><Icon className="size-4" /></div>
        <h3 className="font-bold font-display">{title}</h3>
      </div>
      <div className="divide-y divide-border">{children}</div>
    </div>
  );
}

function Row({ label, desc, control }: { label: string; desc: string; control: React.ReactNode }) {
  return (
    <div className="py-3 flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  );
}

function Settings() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <SectionHeading eyebrow="Preferences" title="Settings" description="Fine-tune your finOS experience." />

      <Group icon={Bell} title="Notifications">
        <Row label="Push notifications" desc="Real-time alerts on your device" control={<Toggle on={true} />} />
        <Row label="Email digests" desc="Weekly financial summary every Sunday" control={<Toggle on={true} />} />
        <Row label="Fraud alerts" desc="Always on — cannot be disabled" control={<span className="text-xs text-muted-foreground">Always on</span>} />
        <Row label="Bill reminders" desc="3 days before due date" control={<Toggle on={true} />} />
      </Group>

      <Group icon={Shield} title="Security">
        <Row label="Two-factor authentication" desc="Required for logins from new devices" control={<Toggle on={true} />} />
        <Row label="Require 2FA for transfers > $500" desc="Extra layer for large moves" control={<Toggle on={true} />} />
        <Row label="Biometric unlock" desc="Face ID / fingerprint on this device" control={<Toggle on={false} />} />
      </Group>

      <Group icon={DollarSign} title="Regional">
        <Row label="Currency" desc="Primary display currency" control={<select className="h-9 px-3 rounded-lg bg-muted border border-border text-sm"><option>USD ($)</option><option>EUR (€)</option><option>GBP (£)</option><option>INR (₹)</option></select>} />
        <Row label="Language" desc="App interface language" control={<select className="h-9 px-3 rounded-lg bg-muted border border-border text-sm"><option>English</option><option>Español</option><option>Français</option></select>} />
      </Group>

      <Group icon={Palette} title="Appearance">
        <Row label="Theme" desc="Choose light, dark, or system" control={<select className="h-9 px-3 rounded-lg bg-muted border border-border text-sm"><option>System</option><option>Light</option><option>Dark</option></select>} />
        <Row label="Compact mode" desc="Denser layouts for pros" control={<Toggle on={false} />} />
      </Group>

      <Group icon={Smartphone} title="Devices">
        <Row label="MacBook Pro · Safari" desc="Signed in · San Francisco · today" control={<span className="text-xs font-semibold text-success">Active</span>} />
        <Row label="iPhone 17 Pro · iOS App" desc="Signed in · San Francisco · 2 days ago" control={<button className="text-xs text-destructive hover:underline">Revoke</button>} />
      </Group>
    </div>
  );
}
