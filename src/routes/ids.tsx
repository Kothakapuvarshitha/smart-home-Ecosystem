import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { idsAlerts } from "@/lib/mock-data";
import { SeverityBadge } from "@/components/SeverityBadge";
import { Siren } from "lucide-react";

export const Route = createFileRoute("/ids")({
  head: () => ({ meta: [{ title: "IDS Alerts · Smart Home SecOps" }] }),
  component: IdsPage,
});

const actionStyle = {
  alert: "text-info",
  drop: "text-warning",
  block: "text-destructive",
} as const;

function IdsPage() {
  return (
    <AppShell>
      <div className="grid gap-6">
        <header className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-primary font-mono">Detection · Snort + Suricata</div>
            <h2 className="text-2xl font-semibold text-foreground mt-1">Intrusion Detection Alerts</h2>
            <p className="text-muted-foreground text-sm mt-1">Live alert stream from the IDS engines monitoring the IoT VLAN.</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-3 flex items-center gap-2 text-xs">
            <span className="size-2 rounded-full bg-success blink" />
            <span className="font-mono text-muted-foreground">capture iface:</span>
            <span className="font-mono text-primary">eth0.20 (mirror)</span>
          </div>
        </header>

        <section className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center gap-2">
            <Siren className="size-4 text-warning" />
            <h3 className="text-sm font-semibold text-foreground">Live alert feed</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground bg-surface">
                <tr>
                  <th className="text-left py-2 px-4">Time</th>
                  <th className="text-left py-2 px-4">Severity</th>
                  <th className="text-left py-2 px-4">Signature</th>
                  <th className="text-left py-2 px-4">Source</th>
                  <th className="text-left py-2 px-4">Destination</th>
                  <th className="text-left py-2 px-4">Proto</th>
                  <th className="text-left py-2 px-4">Action</th>
                  <th className="text-left py-2 px-4">Engine</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono text-xs">
                {idsAlerts.map(a => (
                  <tr key={a.id} className="hover:bg-surface/40">
                    <td className="py-2.5 px-4 text-muted-foreground">{a.time}</td>
                    <td className="py-2.5 px-4"><SeverityBadge severity={a.severity} /></td>
                    <td className="py-2.5 px-4 text-foreground">{a.signature}</td>
                    <td className="py-2.5 px-4 text-muted-foreground">{a.src}</td>
                    <td className="py-2.5 px-4 text-muted-foreground">{a.dst}</td>
                    <td className="py-2.5 px-4 text-primary">{a.protocol}</td>
                    <td className={`py-2.5 px-4 uppercase ${actionStyle[a.action]}`}>{a.action}</td>
                    <td className="py-2.5 px-4 text-muted-foreground">{a.engine}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-3">Sample raw Suricata event</h3>
          <pre className="rounded-md border border-border bg-background p-3 text-[11px] font-mono text-foreground overflow-x-auto whitespace-pre">{`{
  "timestamp": "2025-05-08T12:05:22.317Z",
  "event_type": "alert",
  "src_ip": "203.0.113.7", "src_port": 51223,
  "dest_ip": "10.0.20.12", "dest_port": 80,
  "proto": "TCP",
  "alert": {
    "action": "blocked",
    "signature_id": 2034567,
    "signature": "ET WEB_SPECIFIC IP Camera RCE Attempt",
    "category": "Attempted Administrator Privilege Gain",
    "severity": 1
  }
}`}</pre>
        </section>
      </div>
    </AppShell>
  );
}
