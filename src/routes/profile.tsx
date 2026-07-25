import { createFileRoute } from "@tanstack/react-router";
import { getSession } from "@/lib/session";
import { SectionHeading } from "@/components/finos-ui";
import { ACCOUNTS } from "@/lib/finos-data";
import { Shield, Mail, Phone, MapPin, Calendar, Building2 } from "lucide-react";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [
    { title: "Profile · SOICA finOS" },
    { name: "description", content: "Manage your identity and KYC details." },
    { property: "og:title", content: "Profile · SOICA finOS" },
    { property: "og:description", content: "Your profile, KYC, and linked institutions." },
  ]}),
  component: Profile,
});

function Profile() {
  const s = getSession();
  const initials = (s?.name ?? "JD").split(" ").map(x => x[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Account" title="Profile" description="Identity, verification, and linked banks." />

      <div className="p-8 bg-card border border-border rounded-2xl shadow-card">
        <div className="flex flex-wrap items-center gap-6">
          <div className="size-24 rounded-full gradient-primary grid place-items-center text-primary-foreground text-3xl font-bold">{initials}</div>
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold font-display">{s?.name ?? "Guest User"}</h2>
            <p className="text-muted-foreground">{s?.email ?? "not signed in"}</p>
            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-success/10 text-success text-xs font-semibold">
              <Shield className="size-3.5" /> KYC verified · Level 2
            </div>
          </div>
          <button className="h-10 px-4 rounded-lg border border-border text-sm font-semibold hover:bg-muted">Edit profile</button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 bg-card border border-border rounded-xl">
          <h3 className="font-bold font-display mb-4">Personal information</h3>
          <div className="space-y-3 text-sm">
            <Row icon={<Mail className="size-4" />} label="Email" value={s?.email ?? "—"} />
            <Row icon={<Phone className="size-4" />} label="Phone" value="+1 (415) 555-0199" />
            <Row icon={<MapPin className="size-4" />} label="Address" value="San Francisco, CA" />
            <Row icon={<Calendar className="size-4" />} label="Member since" value="Mar 2024" />
          </div>
        </div>

        <div className="p-6 bg-card border border-border rounded-xl">
          <h3 className="font-bold font-display mb-4">Linked institutions ({ACCOUNTS.length})</h3>
          <div className="space-y-2">
            {ACCOUNTS.map(a => (
              <div key={a.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                <div className="size-9 rounded-lg grid place-items-center" style={{ background: `${a.color}20`, color: a.color }}><Building2 className="size-4" /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{a.bank}</p>
                  <p className="text-xs text-muted-foreground truncate">{a.name} · •••• {a.last4}</p>
                </div>
                <span className="text-[10px] font-semibold text-success">CONNECTED</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="size-8 rounded-lg bg-muted grid place-items-center text-muted-foreground shrink-0">{icon}</div>
      <div>
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}
