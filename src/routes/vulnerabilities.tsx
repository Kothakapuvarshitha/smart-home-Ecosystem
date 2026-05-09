import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { vulnerabilities, severityCounts } from "@/lib/mock-data";
import { SeverityBadge } from "@/components/SeverityBadge";
import { StatCard } from "@/components/StatCard";
import { VulnScanner } from "@/components/VulnScanner";
import { useState } from "react";
import { Search } from "lucide-react";

export const Route = createFileRoute("/vulnerabilities")({
  head: () => ({ meta: [{ title: "Vulnerabilities · Smart Home SecOps" }] }),
  component: VulnsPage,
});

function VulnsPage() {
  const [q, setQ] = useState("");
  const [sev, setSev] = useState<string>("all");
  const filtered = vulnerabilities.filter(v =>
    (sev === "all" || v.severity === sev) &&
    (v.title.toLowerCase().includes(q.toLowerCase()) ||
      v.cve.toLowerCase().includes(q.toLowerCase()) ||
      v.device.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <AppShell>
      <div className="grid gap-6">
        <header>
          <div className="text-[11px] uppercase tracking-widest text-primary font-mono">Step 2 — Vulnerability Assessment</div>
          <h2 className="text-2xl font-semibold text-foreground mt-1">Vulnerability Catalog</h2>
          <p className="text-muted-foreground text-sm mt-1">
            Aggregated findings from Nmap, OpenVAS, OWASP ZAP, and packet inspection — mapped to CVEs and CVSS.
          </p>
        </header>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Critical" value={severityCounts.critical} tone="destructive" />
          <StatCard label="High" value={severityCounts.high} tone="warning" />
          <StatCard label="Medium" value={severityCounts.medium} tone="primary" />
          <StatCard label="Low" value={severityCounts.low} />
        </section>

        <VulnScanner />

        <section className="rounded-xl border border-border bg-card p-4">
          <div className="flex flex-wrap gap-3 items-center mb-4">
            <div className="relative flex-1 min-w-60">
              <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search CVE, device, title…"
                className="w-full pl-9 pr-3 py-2 rounded-md bg-surface border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
              />
            </div>
            <div className="flex gap-1 text-xs font-mono">
              {(["all", "critical", "high", "medium", "low"] as const).map(s => (
                <button key={s} onClick={() => setSev(s)}
                  className={`px-3 py-2 rounded-md border ${sev === s ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[10px] font-mono uppercase tracking-widest text-muted-foreground border-b border-border">
                  <th className="py-2 pr-3">Severity</th>
                  <th className="py-2 pr-3">CVE</th>
                  <th className="py-2 pr-3">Title</th>
                  <th className="py-2 pr-3">Device</th>
                  <th className="py-2 pr-3">CVSS</th>
                  <th className="py-2 pr-3">Detected by</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map(v => (
                  <tr key={v.id} className="hover:bg-surface/40">
                    <td className="py-3 pr-3"><SeverityBadge severity={v.severity} /></td>
                    <td className="py-3 pr-3 font-mono text-xs text-primary">{v.cve}</td>
                    <td className="py-3 pr-3">
                      <div className="text-foreground">{v.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5 max-w-xl">{v.description}</div>
                      <div className="text-[10px] mt-1 text-success">→ {v.remediation}</div>
                    </td>
                    <td className="py-3 pr-3 text-xs text-muted-foreground">{v.device}</td>
                    <td className="py-3 pr-3 font-mono text-xs">{v.cvss}</td>
                    <td className="py-3 pr-3 text-xs text-muted-foreground">{v.detectedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
