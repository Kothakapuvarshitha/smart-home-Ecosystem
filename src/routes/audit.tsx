import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useState } from "react";
import { RefreshCw, ShieldAlert, CheckCircle2, XCircle, Gauge } from "lucide-react";

export const Route = createFileRoute("/audit")({
  head: () => ({ meta: [{ title: "Ingestion Audit · Smart Home SecOps" }] }),
  component: AuditPage,
});

type Row = Tables<"ingest_audit">;
const OUTCOMES = ["all", "accepted", "unauthorized", "rate_limited_ip", "rate_limited_token", "validation_failed", "bad_json", "unknown_source", "error"] as const;

function outcomeStyle(o: string) {
  if (o === "accepted") return "bg-success/15 text-success border-success/30";
  if (o.startsWith("rate_limited")) return "bg-warning/15 text-warning border-warning/30";
  if (o === "unauthorized") return "bg-destructive/15 text-destructive border-destructive/30";
  return "bg-muted/40 text-muted-foreground border-border";
}

function AuditPage() {
  const [outcome, setOutcome] = useState<(typeof OUTCOMES)[number]>("all");

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["ingest_audit", outcome],
    queryFn: async () => {
      let q = supabase.from("ingest_audit").select("*").order("created_at", { ascending: false }).limit(300);
      if (outcome !== "all") q = q.eq("outcome", outcome);
      const { data, error } = await q;
      if (error) throw error;
      return data as Row[];
    },
    refetchInterval: 10_000,
  });

  const rows = data ?? [];
  const total = rows.length;
  const accepted = rows.filter((r) => r.outcome === "accepted").length;
  const limited = rows.filter((r) => r.outcome.startsWith("rate_limited")).length;
  const denied = rows.filter((r) => r.outcome === "unauthorized").length;

  return (
    <AppShell>
      <div className="grid gap-6">
        <header className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-primary font-mono">Abuse Monitoring</div>
            <h2 className="text-2xl font-semibold text-foreground mt-1">Ingestion Audit Log</h2>
            <p className="text-muted-foreground text-sm mt-1 max-w-3xl">
              Every call to <code className="text-primary">/api/public/scans/*</code> is logged with client IP, user-agent,
              outcome, and a hashed token fingerprint. Rate limiting: <span className="text-foreground">30 req/min per IP</span>,
              <span className="text-foreground"> 120 req/min per token</span>.
            </p>
          </div>
          <button onClick={() => refetch()} className="text-xs px-3 py-2 rounded-md border border-border bg-card hover:bg-accent flex items-center gap-2">
            <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} /> Refresh
          </button>
        </header>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total events", value: total, icon: Gauge, tone: "text-foreground" },
            { label: "Accepted", value: accepted, icon: CheckCircle2, tone: "text-success" },
            { label: "Rate limited", value: limited, icon: ShieldAlert, tone: "text-warning" },
            { label: "Unauthorized", value: denied, icon: XCircle, tone: "text-destructive" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="uppercase tracking-widest font-mono text-[10px]">{s.label}</span>
                <s.icon className={`size-4 ${s.tone}`} />
              </div>
              <div className={`text-2xl font-semibold mt-2 font-mono ${s.tone}`}>{s.value}</div>
            </div>
          ))}
        </section>

        <section className="rounded-xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-mono">Outcome</span>
            {OUTCOMES.map((o) => (
              <button
                key={o}
                onClick={() => setOutcome(o)}
                className={`px-3 py-1.5 rounded-md text-xs font-mono border ${
                  outcome === o ? "bg-primary/10 text-primary border-primary" : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {o}
              </button>
            ))}
            <span className="ml-auto text-xs text-muted-foreground">
              {isLoading ? "Loading…" : `${rows.length} event${rows.length === 1 ? "" : "s"}`}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground border-b border-border">
                <tr>
                  <th className="text-left py-2 pr-3">Time</th>
                  <th className="text-left py-2 pr-3">Source</th>
                  <th className="text-left py-2 pr-3">Outcome</th>
                  <th className="text-left py-2 pr-3">Status</th>
                  <th className="text-left py-2 pr-3">Client IP</th>
                  <th className="text-left py-2 pr-3">Token (sha256)</th>
                  <th className="text-left py-2 pr-3">Findings</th>
                  <th className="text-left py-2 pr-3">Notes / UA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono text-xs">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-surface/40 align-top">
                    <td className="py-2.5 pr-3 text-muted-foreground whitespace-nowrap">{new Date(r.created_at).toLocaleString()}</td>
                    <td className="py-2.5 pr-3"><span className="px-2 py-0.5 rounded bg-cyber/15 text-cyber border border-cyber/30 uppercase">{r.source}</span></td>
                    <td className="py-2.5 pr-3">
                      <span className={`px-2 py-0.5 rounded border ${outcomeStyle(r.outcome)}`}>{r.outcome}</span>
                    </td>
                    <td className="py-2.5 pr-3 text-foreground">{r.status_code}</td>
                    <td className="py-2.5 pr-3 text-muted-foreground">{r.client_ip ?? "—"}</td>
                    <td className="py-2.5 pr-3 text-muted-foreground">{r.token_fingerprint ?? "—"}</td>
                    <td className="py-2.5 pr-3 text-foreground">{r.finding_count}</td>
                    <td className="py-2.5 pr-3 text-muted-foreground max-w-md">
                      {r.notes && <div className="text-foreground">{r.notes}</div>}
                      {r.user_agent && <div className="truncate text-[11px]">{r.user_agent}</div>}
                    </td>
                  </tr>
                ))}
                {!isLoading && rows.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-muted-foreground text-sm">
                      No ingestion events yet. Submit a scan to populate the audit log.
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
