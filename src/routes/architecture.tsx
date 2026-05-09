import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Cpu, Camera, Lightbulb, Lock, Speaker, Thermometer, Server, Globe, ShieldAlert, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/architecture")({
  head: () => ({ meta: [{ title: "Architecture · Smart Home SecOps" }] }),
  component: Architecture,
});

function Architecture() {
  return (
    <AppShell>
      <div className="grid gap-6">
        <header>
          <div className="text-[11px] uppercase tracking-widest text-primary font-mono">Step 1 — Ecosystem Analysis & Planning</div>
          <h2 className="text-2xl font-semibold text-foreground mt-1">Smart Home Architecture & Threat Model</h2>
          <p className="text-muted-foreground text-sm mt-1 max-w-3xl">
            Visual map of devices, network segmentation, and data flow across the home, plus the attack
            surface and threat categories considered when designing the framework.
          </p>
        </header>

        {/* Topology */}
        <section className="rounded-2xl border border-border bg-card p-6 grid-bg relative overflow-hidden">
          <h3 className="text-sm font-semibold text-foreground mb-4">Network Topology</h3>
          <div className="grid md:grid-cols-3 gap-6 relative">
            <Zone title="Internet" tag="WAN" tone="destructive">
              <Node icon={<Globe className="size-5" />} label="ISP Gateway" sub="203.0.113.1" />
              <Node icon={<ShieldAlert className="size-5" />} label="Edge Firewall" sub="iptables / nftables" tone="primary" />
            </Zone>

            <Zone title="Mgmt VLAN 10" tag="10.0.10.0/24" tone="primary">
              <Node icon={<Server className="size-5" />} label="Home Hub" sub="MQTT TLS · Mosquitto" tone="primary" />
              <Node icon={<ShieldCheck className="size-5" />} label="Suricata IDS" sub="span port mirror" tone="success" />
            </Zone>

            <Zone title="IoT VLAN 20" tag="10.0.20.0/24" tone="warning">
              <Node icon={<Camera className="size-4" />} label="Front Door Cam" sub="HTTPS · isolated" tone="destructive" />
              <Node icon={<Lock className="size-4" />} label="Door Lock" sub="Zigbee" />
              <Node icon={<Lightbulb className="size-4" />} label="Bulbs ×2" sub="MQTT/TLS" />
              <Node icon={<Thermometer className="size-4" />} label="Thermostat" sub="HTTPS" />
              <Node icon={<Speaker className="size-4" />} label="Smart Speaker" sub="HTTPS" />
            </Zone>
          </div>

          <div className="mt-8 grid md:grid-cols-3 gap-4 text-xs">
            <Flow label="Device → Hub" detail="MQTT over TLS (8883), client cert pinning" />
            <Flow label="Hub → Cloud" detail="HTTPS REST + JWT (RS256), rate-limited" />
            <Flow label="User → Dashboard" detail="HTTPS + bcrypt creds + RBAC + Helmet/CORS" />
          </div>
        </section>

        {/* Threat model + attack surface */}
        <section className="grid lg:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3">Threat Model (STRIDE)</h3>
            <ul className="space-y-2 text-sm">
              {[
                ["Spoofing", "MAC/IP spoofing on IoT VLAN, fake firmware update servers"],
                ["Tampering", "OTA firmware tampering, MQTT payload injection"],
                ["Repudiation", "Lack of audit logs on local hub APIs"],
                ["Information Disclosure", "Plaintext telemetry, RTSP eavesdropping"],
                ["Denial of Service", "Mirai-style botnet flooding camera/router"],
                ["Elevation of Privilege", "Default creds, JWT alg-none, command injection RCE"],
              ].map(([k, v]) => (
                <li key={k} className="flex gap-3">
                  <span className="text-primary font-mono text-xs w-32 shrink-0">{k}</span>
                  <span className="text-muted-foreground">{v}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3">Attack Surface</h3>
            <ul className="grid grid-cols-2 gap-2 text-xs">
              {[
                "Wi-Fi management frames",
                "MQTT broker (1883/8883)",
                "RTSP camera streams (554)",
                "HTTPS device admin UIs",
                "Zigbee mesh join keys",
                "Bluetooth pairing (BLE)",
                "OTA firmware channels",
                "Cloud companion APIs",
                "Mobile app intents",
                "UPnP / SSDP discovery",
              ].map((s) => (
                <li key={s} className="px-3 py-2 rounded-md border border-border/60 bg-surface/40 font-mono text-muted-foreground">
                  · {s}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Project plan */}
        <section className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Project Timeline</h3>
          <ol className="grid md:grid-cols-5 gap-3 text-sm">
            {[
              ["Step 1", "Analysis & Planning", "Architecture, threat model, attack surface."],
              ["Step 2", "Vulnerability Assessment", "Recon, scans, ZAP/OpenVAS, traffic capture."],
              ["Step 3", "Control Design", "Firewall, IDS, segmentation, encryption, AuthN/Z."],
              ["Step 4", "Implementation", "Snort/Suricata setup, HTTPS, JWT, rules, logs."],
              ["Step 5", "Testing & Validation", "Pentest, MITM, replay, brute force, validate IDS."],
            ].map(([n, t, d], i) => (
              <li key={i} className="rounded-lg border border-border/60 bg-surface/40 p-3">
                <div className="text-[10px] font-mono uppercase tracking-widest text-primary">{n}</div>
                <div className="text-foreground font-medium mt-1">{t}</div>
                <div className="text-xs text-muted-foreground mt-1">{d}</div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </AppShell>
  );
}

function Zone({ title, tag, tone, children }: { title: string; tag: string; tone: "primary" | "destructive" | "warning"; children: React.ReactNode }) {
  const ring = tone === "destructive" ? "border-destructive/40" : tone === "warning" ? "border-warning/40" : "border-primary/40";
  return (
    <div className={`rounded-xl border-2 border-dashed ${ring} bg-surface/40 p-4`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-foreground">{title}</span>
        <span className="text-[10px] font-mono text-muted-foreground">{tag}</span>
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Node({ icon, label, sub, tone }: { icon: React.ReactNode; label: string; sub: string; tone?: "primary" | "destructive" | "success" }) {
  const accent = tone === "destructive" ? "text-destructive" : tone === "success" ? "text-success" : tone === "primary" ? "text-primary" : "text-muted-foreground";
  return (
    <div className="flex items-center gap-3 p-2.5 rounded-md bg-card border border-border/60">
      <div className={`size-8 rounded-md grid place-items-center bg-background ${accent}`}>{icon}</div>
      <div className="min-w-0">
        <div className="text-xs text-foreground truncate">{label}</div>
        <div className="text-[10px] font-mono text-muted-foreground truncate">{sub}</div>
      </div>
    </div>
  );
}

function Flow({ label, detail }: { label: string; detail: string }) {
  return (
    <div className="rounded-md border border-primary/20 bg-primary/5 p-3">
      <div className="text-[10px] font-mono uppercase tracking-widest text-primary">{label}</div>
      <div className="text-xs text-foreground mt-1">{detail}</div>
    </div>
  );
}
