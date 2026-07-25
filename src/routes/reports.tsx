import { createFileRoute } from "@tanstack/react-router";
import { SectionHeading } from "@/components/finos-ui";
import { FileText, Download, Calendar } from "lucide-react";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [
    { title: "Reports · SOICA finOS" },
    { name: "description", content: "Auto-generated monthly & yearly financial reports." },
    { property: "og:title", content: "Reports · SOICA finOS" },
    { property: "og:description", content: "PDF, CSV, tax-ready reports on demand." },
  ]}),
  component: Reports,
});

const REPORTS = [
  { title: "July 2026 · Monthly Statement",   size: "2.4 MB", period: "Jul 1 – Jul 31", type: "PDF" },
  { title: "June 2026 · Monthly Statement",   size: "2.1 MB", period: "Jun 1 – Jun 30", type: "PDF" },
  { title: "Q2 2026 · Quarterly Overview",    size: "3.8 MB", period: "Apr – Jun 2026", type: "PDF" },
  { title: "2025 · Tax Summary",              size: "5.2 MB", period: "Full Year 2025", type: "PDF" },
  { title: "All Transactions (2026 YTD)",     size: "612 KB", period: "Jan – Jul 2026", type: "CSV" },
  { title: "Subscriptions Audit",             size: "128 KB", period: "Last 90 days",   type: "CSV" },
];

function Reports() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Reports" title="Financial reports" description="Download-ready statements, tax summaries, and audit trails." />

      <div className="grid md:grid-cols-2 gap-4">
        {REPORTS.map((r, i) => (
          <div key={i} className="p-5 bg-card border border-border rounded-xl shadow-card hover-lift">
            <div className="flex items-start gap-4">
              <div className="size-12 rounded-xl bg-primary/10 text-primary grid place-items-center shrink-0"><FileText className="size-5" /></div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold">{r.title}</p>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1"><Calendar className="size-3" /> {r.period}</span>
                  <span>·</span>
                  <span>{r.size}</span>
                  <span className="px-1.5 py-0.5 rounded bg-muted text-[10px] font-bold">{r.type}</span>
                </p>
              </div>
              <button className="size-9 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground hover:text-foreground" aria-label="Download"><Download className="size-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
