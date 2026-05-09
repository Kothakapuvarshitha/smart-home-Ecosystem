import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { SeverityBadge } from "@/components/SeverityBadge";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useState } from "react";
import { Copy, Database, RefreshCw } from "lucide-react";

export const Route = createFileRoute("/scans")({
  head: () => ({ meta: [{ title: "Ingested Scans · Smart Home SecOps" }] }),
  component: ScansPage,
});

type Row = Tables<"scan_results">;
const SOURCES = ["all", "nmap", "wireshark", "zap", "openvas"] as const;

function ScansPage() {
  const [source, setSource] = useState<(typeof SOURCES)[number]>("all");

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["scan_results", source],
    queryFn: async () => {
      let q = supabase.from("scan_results").select("*").order("created_at", { ascending: false }).limit(200);
      if (source !== "all") q = q.eq("source", source);
      const { data, error } = await q;
      if (error) throw error;
      return data as Row[];
    },
  });

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  const example = `curl -X POST ${baseUrl}/api/public/scans/nmap \\
  -H "Content-Type: application/json" \\
  -H "apikey: <YOUR_INGEST_TOKEN>" \\
  -d '{
    "findings": [
      {
        "target": "10.0.20.12",
        "title": "Open Telnet port detected",
        "summary": "Port 23 responds with vendor banner",
        "severity": "critical",
        "port": 23,
        "protocol": "TCP",
        "cve": "CVE-2024-7720",
        "cvss": 9.4,
        "raw": { "nmap": { "state": "open", "service": "telnet" } }
      }
    ]
  }'`;

  return (
    <AppShell>
      <div className="grid gap-6">
        <header className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-primary font-mono">Ingestion API</div>
            <h2 className="text-2xl font-semibold text-foreground mt-1">Scan Result Pipeline</h2>
            <p className="text-muted-foreground text-sm mt-1 max-w-3xl">
              Push findings from <span className="text-primary">Nmap</span>, <span className="text-primary">Wireshark</span>,
              <span className="text-primary"> OWASP ZAP</span> and <span className="text-primary">OpenVAS</span> via REST.
              Stored centrally and rendered live in the dashboard.
            </p>
          </div>
          <button onClick={() => refetch()} className="text-xs px-3 py-2 rounded-md border border-border bg-card hover:bg-accent flex items-center gap-2">
            <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} /> Refresh
          </button>
        </header>

        {/* Endpoint reference */}
        <section className="grid lg:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Database className="size-4 text-primary" /> Endpoints
            </h3>
            <ul className="space-y-2 text-xs font-mono">
              {[
                ["POST", "/api/public/scans/nmap", "Ingest Nmap findings"],
                ["POST", "/api/public/scans/wireshark", "Ingest packet-capture observations"],
                ["POST", "/api/public/scans/zap", "Ingest OWASP ZAP alerts"],
                ["POST", "/api/public/scans/openvas", "Ingest OpenVAS vulnerabilities"],
                ["GET ", "/api/public/scans?source=&severity=&limit=", "List recent results"],
              ].map(([m, p, d]) => (
                <li key={p} className="flex items-center gap-3 p-2 rounded border border-border/60 bg-surface/40">
                  <span className={`px-2 py-0.5 rounded text-[10px] ${m.trim() === "POST" ? "bg-primary/15 text-primary" : "bg-success/15 text-success"}`}>{m.trim()}</span>
                  <code className="text-foreground">{p}</code>
                  <span className="ml-auto text-muted-foreground">{d}</span>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-muted-foreground mt-3">
              Auth: send your dashboard <code className="text-primary">apikey</code> (or <code className="text-primary">Authorization: Bearer &lt;key&gt;</code> /
              <code className="text-primary"> X-Ingest-Token</code>). Body: <code>{`{ findings: Finding[] }`}</code> validated with Zod.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-foreground">Example Request</h3>
              <button onClick={() => navigator.clipboard.writeText(example)} className="text-xs text-primary inline-flex items-center gap-1 hover:text-glow">
                <Copy className="size-3" /> Copy
              </button>
            </div>
            <pre className="rounded-md border border-border bg-background p-3 text-[11px] font-mono text-foreground overflow-x-auto whitespace-pre">{example}</pre>
          </div>
        </section>

        {/* Filter pills */}
        <section className="rounded-xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-mono">Source</span>
            {SOURCES.map((s) => (
              <button
                key={s}
                onClick={() => setSource(s)}
                className={`px-3 py-1.5 rounded-md text-xs font-mono border ${
                  source === s ? "bg-primary/10 text-primary border-primary" : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {s}
              </button>
            ))}
            <span className="ml-auto text-xs text-muted-foreground">
              {isLoading ? "Loading…" : `${data?.length ?? 0} record${(data?.length ?? 0) === 1 ? "" : "s"}`}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground border-b border-border">
                <tr>
                  <th className="text-left py-2 pr-3">Time</th>
                  <th className="text-left py-2 pr-3">Source</th>
                  <th className="text-left py-2 pr-3">Severity</th>
                  <th className="text-left py-2 pr-3">Title</th>
                  <th className="text-left py-2 pr-3">Target</th>
                  <th className="text-left py-2 pr-3">CVE / CVSS</th>
                  <th className="text-left py-2 pr-3">Port</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono text-xs">
                {(data ?? []).map((r) => (
                  <tr key={r.id} className="hover:bg-surface/40">
                    <td className="py-2.5 pr-3 text-muted-foreground whitespace-nowrap">{new Date(r.created_at).toLocaleString()}</td>
                    <td className="py-2.5 pr-3"><span className="px-2 py-0.5 rounded bg-cyber/15 text-cyber border border-cyber/30 uppercase">{r.source}</span></td>
                    <td className="py-2.5 pr-3"><SeverityBadge severity={r.severity} /></td>
                    <td className="py-2.5 pr-3 text-foreground">
                      <div>{r.title}</div>
                      {r.summary && <div className="text-muted-foreground text-[11px] mt-0.5 max-w-xl">{r.summary}</div>}
                    </td>
                    <td className="py-2.5 pr-3 text-muted-foreground">{r.target ?? "—"}</td>
                    <td className="py-2.5 pr-3">
                      {r.cve && <span className="text-primary">{r.cve}</span>}
                      {r.cvss != null && <span className="text-muted-foreground ml-2">{r.cvss}</span>}
                      {!r.cve && r.cvss == null && <span className="text-muted-foreground">—</span>}
                    </td>
                    <td className="py-2.5 pr-3 text-muted-foreground">{r.port ? `${r.port}/${r.protocol ?? "tcp"}` : "—"}</td>
                  </tr>
                ))}
                {!isLoading && (data?.length ?? 0) === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-muted-foreground text-sm">
                      No scan results yet. Push findings to one of the ingestion endpoints above.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
