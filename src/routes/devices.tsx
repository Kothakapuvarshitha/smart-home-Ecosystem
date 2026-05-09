import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { devices, type SmartDevice } from "@/lib/mock-data";
import { Camera, Lightbulb, Lock, Speaker, Thermometer, Server } from "lucide-react";

export const Route = createFileRoute("/devices")({
  head: () => ({ meta: [{ title: "Devices · Smart Home SecOps" }] }),
  component: Devices,
});

const iconFor = (t: SmartDevice["type"]) => {
  const map = { camera: Camera, bulb: Lightbulb, lock: Lock, speaker: Speaker, thermostat: Thermometer, hub: Server };
  return map[t];
};

const statusStyle: Record<SmartDevice["status"], string> = {
  online: "bg-success/15 text-success border-success/30",
  offline: "bg-muted text-muted-foreground border-border",
  compromised: "bg-destructive/15 text-destructive border-destructive/40",
  isolated: "bg-warning/15 text-warning border-warning/40",
};

function risk(score: number) {
  if (score >= 75) return { color: "var(--color-destructive)", label: "critical" };
  if (score >= 50) return { color: "var(--color-warning)", label: "high" };
  if (score >= 25) return { color: "var(--color-info)", label: "moderate" };
  return { color: "var(--color-success)", label: "low" };
}

function Devices() {
  return (
    <AppShell>
      <div className="grid gap-6">
        <header>
          <div className="text-[11px] uppercase tracking-widest text-primary font-mono">Device Inventory</div>
          <h2 className="text-2xl font-semibold text-foreground mt-1">Connected Smart Home Devices</h2>
          <p className="text-muted-foreground text-sm mt-1">
            Discovered via Nmap host sweep + MQTT broker registry. Real-time status, firmware, exposure & risk score.
          </p>
        </header>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {devices.map(d => {
            const Icon = iconFor(d.type);
            const r = risk(d.riskScore);
            return (
              <article key={d.id} className="rounded-xl border border-border bg-card p-5 relative overflow-hidden">
                {d.status === "compromised" && <div className="absolute inset-0 scan-line pointer-events-none" />}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="size-11 rounded-lg bg-surface border border-border grid place-items-center text-primary">
                      <Icon className="size-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-foreground">{d.name}</div>
                      <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{d.type} · {d.protocol}</div>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase border ${statusStyle[d.status]}`}>{d.status}</span>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-y-1.5 text-xs font-mono">
                  <Row k="IP" v={d.ip} />
                  <Row k="MAC" v={d.mac} />
                  <Row k="VLAN" v={d.vlan} />
                  <Row k="Firmware" v={d.firmware} />
                  <Row k="Open ports" v={d.openPorts.join(", ") || "—"} />
                  <Row k="Last seen" v={d.lastSeen} />
                </dl>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1">
                    <span>Risk score</span>
                    <span style={{ color: r.color }}>{d.riskScore} · {r.label}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-surface overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${d.riskScore}%`, background: r.color, boxShadow: `0 0 10px ${r.color}` }} />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{d.vulnerabilities} known vulns</span>
                  <button className="text-primary hover:text-glow">Inspect →</button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <>
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="text-foreground text-right truncate">{v}</dd>
    </>
  );
}
