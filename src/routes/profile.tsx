import { createFileRoute } from "@tanstack/react-router";
import { getSession } from "@/lib/session";
import { SectionHeading } from "@/components/finos-ui";
import { useAccounts } from "@/lib/data-service";
import { Shield, Mail, Phone, MapPin, Calendar, Building2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { usePrefs, setPref } from "@/lib/prefs";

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
  const { data: accounts = [] } = useAccounts();
  const prefs = usePrefs();

  const name = prefs.profileName ?? s?.name ?? "Guest User";
  const initials = name.split(" ").map(x => x[0]).slice(0, 2).join("").toUpperCase();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name, phone: prefs.profilePhone, address: prefs.profileAddress });

  const openEdit = () => {
    setForm({ name, phone: prefs.profilePhone, address: prefs.profileAddress });
    setEditing(true);
  };

  const save = () => {
    if (!form.name.trim()) return toast.error("Name can't be empty");
    setPref("profileName", form.name.trim());
    setPref("profilePhone", form.phone.trim());
    setPref("profileAddress", form.address.trim());
    setEditing(false);
    toast.success("Profile updated");
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Account" title="Profile" description="Identity, verification, and linked banks." />

      <div className="p-8 bg-card border border-border rounded-2xl shadow-card">
        <div className="flex flex-wrap items-center gap-6">
          <div className="size-24 rounded-full gradient-primary grid place-items-center text-primary-foreground text-3xl font-bold">{initials}</div>
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold font-display">{name}</h2>
            <p className="text-muted-foreground">{s?.email ?? "not signed in"}</p>
            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-success/10 text-success text-xs font-semibold">
              <Shield className="size-3.5" /> KYC verified · Level 2
            </div>
          </div>
          <button onClick={openEdit} className="h-10 px-4 rounded-lg border border-border text-sm font-semibold hover:bg-muted">Edit profile</button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 bg-card border border-border rounded-xl">
          <h3 className="font-bold font-display mb-4">Personal information</h3>
          <div className="space-y-3 text-sm">
            <Row icon={<Mail className="size-4" />} label="Email" value={s?.email ?? "—"} />
            <Row icon={<Phone className="size-4" />} label="Phone" value={prefs.profilePhone || "—"} />
            <Row icon={<MapPin className="size-4" />} label="Address" value={prefs.profileAddress || "—"} />
            <Row icon={<Calendar className="size-4" />} label="Member since" value="Mar 2024" />
          </div>
        </div>

        <div className="p-6 bg-card border border-border rounded-xl">
          <h3 className="font-bold font-display mb-4">Linked institutions ({accounts.length})</h3>
          <div className="space-y-2">
            {accounts.map(a => (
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

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setEditing(false)}>
          <div className="w-full max-w-md bg-card border border-border rounded-2xl p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold font-display">Edit profile</h2>
              <button onClick={() => setEditing(false)} className="size-8 rounded-lg hover:bg-muted grid place-items-center"><X className="size-4" /></button>
            </div>
            <div className="space-y-3">
              {([
                { key: "name", label: "Full name", placeholder: "Jane Doe" },
                { key: "phone", label: "Phone", placeholder: "+1 (415) 555-0199" },
                { key: "address", label: "Address", placeholder: "San Francisco, CA" },
              ] as const).map((f, i) => (
                <label key={f.key} className="block">
                  <span className="text-xs font-semibold text-muted-foreground">{f.label}</span>
                  <input
                    autoFocus={i === 0}
                    value={form[f.key]}
                    placeholder={f.placeholder}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    onKeyDown={(e) => e.key === "Enter" && save()}
                    className="mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
                  />
                </label>
              ))}
              <p className="text-[11px] text-muted-foreground">
                Email comes from your sign-in and can't be changed here.
              </p>
              <button onClick={save} className="w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90">
                Save changes
              </button>
            </div>
          </div>
        </div>
      )}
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
