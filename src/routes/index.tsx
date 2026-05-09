import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { StatCard } from "@/components/StatCard";
import { SeverityBadge } from "@/components/SeverityBadge";
import {
  devices,
  vulnerabilities,
  idsAlerts,
  trafficSeries,
  protocolBreakdown,
  severityCounts,
  securityScore,
} from "@/lib/mock-data";
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { Activity, Cpu, ShieldAlert, Bug, Wifi, Lock } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview · Smart Home SecOps" },
      { name: "description", content: "Real-time smart home security overview: devices, alerts, vulnerabilities and traffic." },
    ],
  }),
  component: Overview,
});

const COLORS = ["var(--color-primary)", "var(--color-success)", "var(--color-warning)", "var(--color-destructive)", "var(--color-cyber)"];

function Overview() {
  const compromised = devices.filter(d => d.status === "compromised").length;
  const onlinePct = Math.round((devices.filter(d => d.status === "online").length / devices.length) * 100);

  return (
    <AppShell>
      <div className="grid gap-6">
        {/* Hero security score */}
        <section className="relative overflow-hidden rounded-2xl border border-border bg-gradient-surface p-8 grid-bg">
          <div className="grid md:grid-cols-[1fr_auto] gap-8 items-center relative">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-primary font-mono">Security Posture</div>
              <h2 className="mt-2 text-4xl font-bold text-foreground tracking-tight">
                Your smart home is <span className="text-glow text-primary">moderately protected</span>
              </h2>
              <p className="mt-3 text-muted-foreground max-w-2xl">
                {compromised} device flagged as compromised. Network segmentation is active across 3 VLANs,
                and the IDS engine has processed {idsAlerts.length} alerts in the last 15 minutes.
              </p>
              <div className="mt-5 flex flex-wrap gap-3 text-xs font-mono">
                <span className="px-3 py-1.5 rounded-md bg-success/10 text-success border border-success/30">FW: 47 rules active</span>
                <span className="px-3 py-1.5 rounded-md bg-primary/10 text-primary border border-primary/30">JWT RS256 enforced</span>
                <span className="px-3 py-1.5 rounded-md bg-cyber/10 text-cyber border border-cyber/30">AES-256 telemetry</span>
              </div>
            </div>
            <ScoreRing score={securityScore} />
          </div>
        </section>

        {/* Stat cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Connected Devices" value={devices.length} sub={`${onlinePct}% online`} tone="primary" icon={<Cpu className="size-4" />} />
          <StatCard label="Open Vulnerabilities" value={vulnerabilities.length} sub={`${severityCounts.critical} critical · ${severityCounts.high} high`} tone="destructive" icon={<Bug className="size-4" />} />
          <StatCard label="IDS Alerts (15m)" value={idsAlerts.length} sub="Snort + Suricata" tone="warning" icon={<ShieldAlert className="size-4" />} />
          <StatCard label="Encrypted Traffic" value="92%" sub="MQTT/TLS · HTTPS" tone="success" icon={<Lock className="size-4" />} />
        </section>

        {/* Charts */}
        <section className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Network Traffic (24h)</h3>
                <p className="text-xs text-muted-foreground">Inbound / outbound / blocked (KB·s)</p>
              </div>
              <Activity className="size-4 text-primary" />
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trafficSeries}>
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.6} />
                      <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-success)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="var(--color-success)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-destructive)" stopOpacity={0.6} />
                      <stop offset="100%" stopColor="var(--color-destructive)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
                  <XAxis dataKey="hour" stroke="var(--color-muted-foreground)" fontSize={10} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={10} />
                  <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8, fontSize: 12 }} />
                  <Area type="monotone" dataKey="inbound" stroke="var(--color-primary)" fill="url(#g1)" />
                  <Area type="monotone" dataKey="outbound" stroke="var(--color-success)" fill="url(#g2)" />
                  <Area type="monotone" dataKey="blocked" stroke="var(--color-destructive)" fill="url(#g3)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Protocol Mix</h3>
                <p className="text-xs text-muted-foreground">Communication breakdown</p>
              </div>
              <Wifi className="size-4 text-primary" />
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={protocolBreakdown} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                    {protocolBreakdown.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="var(--color-card)" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Recent alerts + top vulns */}
        <section className="grid lg:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Latest IDS Alerts</h3>
            <div className="space-y-2">
              {idsAlerts.slice(0, 5).map(a => (
                <div key={a.id} className="flex items-center gap-3 p-2 rounded border border-border/50 bg-surface/40">
                  <SeverityBadge severity={a.severity} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-foreground truncate">{a.signature}</div>
                    <div className="text-[10px] font-mono text-muted-foreground">{a.src} → {a.dst} · {a.protocol}</div>
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground">{a.time}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Top Vulnerabilities</h3>
            <div className="space-y-2">
              {[...vulnerabilities].sort((a, b) => b.cvss - a.cvss).slice(0, 5).map(v => (
                <div key={v.id} className="flex items-center gap-3 p-2 rounded border border-border/50 bg-surface/40">
                  <SeverityBadge severity={v.severity} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-foreground truncate">{v.title}</div>
                    <div className="text-[10px] font-mono text-muted-foreground">{v.cve} · {v.device}</div>
                  </div>
                  <span className="text-[10px] font-mono text-primary">CVSS {v.cvss}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function ScoreRing({ score }: { score: number }) {
  const r = 56;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  return (
    <div className="relative grid place-items-center">
      <svg width="160" height="160" className="-rotate-90">
        <circle cx="80" cy="80" r={r} stroke="var(--color-border)" strokeWidth="10" fill="none" />
        <circle cx="80" cy="80" r={r} stroke="var(--color-primary)" strokeWidth="10" fill="none"
                strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round"
                style={{ filter: "drop-shadow(0 0 8px var(--color-primary))" }} />
      </svg>
      <div className="absolute text-center">
        <div className="text-3xl font-bold text-foreground font-mono">{score}</div>
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Sec Score</div>
      </div>
    </div>
  );
}
