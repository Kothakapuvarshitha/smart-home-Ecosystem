import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { FileText, Download, ShieldCheck, BugIcon, Sparkles } from "lucide-react";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [{ title: "Reports · Smart Home SecOps" }] }),
  component: ReportsPage,
});

const reports = [
  {
    icon: BugIcon, title: "Vulnerability Assessment Report",
    summary: "10 findings across 6 devices — 3 critical, 4 high, 2 medium, 1 low.",
    sections: ["Scope & methodology", "Asset inventory", "Findings by CVSS", "Evidence & PoC", "Remediation roadmap"],
  },
  {
    icon: ShieldCheck, title: "Penetration Testing Report",
    summary: "6 attack scenarios executed; 4 defenses held, 2 critical failures requiring patching.",
    sections: ["Executive summary", "Attack narratives", "MITM/replay/brute-force results", "IDS validation", "Risk ratings"],
  },
  {
    icon: Sparkles, title: "Security Improvement Report",
    summary: "Recommended uplifts including TLS migration, firmware signing, and zero-trust IoT VLAN policy.",
    sections: ["Current vs target posture", "Quick wins (≤1 week)", "Strategic initiatives", "Cost vs risk", "Adoption KPIs"],
  },
];

const recommendations = [
  ["Migrate all MQTT traffic from 1883 to 8883 (TLS) with mutual auth.", "high"],
  ["Replace Front Door Camera or upgrade firmware to v3.5.2 to remediate CVE-2022-30525.", "critical"],
  ["Disable Telnet on Garage Camera; quarantine until vendor patch available.", "critical"],
  ["Enforce JWT algorithm pinning (RS256 only) on the Home Hub API.", "high"],
  ["Rotate Zigbee join keys to install-code based pairing for all locks.", "medium"],
  ["Add Suricata custom rule for ARP spoofing within IoT VLAN.", "medium"],
  ["Enable signed OTA firmware updates for all bulbs and cameras.", "high"],
  ["Schedule quarterly OpenVAS scans; integrate findings into ticketing.", "low"],
] as const;

const sevColor: Record<string, string> = {
  critical: "text-destructive border-destructive/40",
  high: "text-warning border-warning/40",
  medium: "text-info border-info/40",
  low: "text-muted-foreground border-border",
};

function ReportsPage() {
  return (
    <AppShell>
      <div className="grid gap-6">
        <header>
          <div className="text-[11px] uppercase tracking-widest text-primary font-mono">Deliverables</div>
          <h2 className="text-2xl font-semibold text-foreground mt-1">Security Reports & Recommendations</h2>
          <p className="text-muted-foreground text-sm mt-1 max-w-3xl">
            Auto-generated from scan and pentest data. Each report can be exported and shared with stakeholders.
          </p>
        </header>

        <section className="grid md:grid-cols-3 gap-4">
          {reports.map(r => {
            const Icon = r.icon;
            return (
              <article key={r.title} className="rounded-xl border border-border bg-card p-5 flex flex-col">
                <div className="flex items-start justify-between">
                  <div className="size-10 rounded-lg bg-gradient-cyber grid place-items-center text-primary-foreground">
                    <Icon className="size-5" />
                  </div>
                  <FileText className="size-4 text-muted-foreground" />
                </div>
                <h3 className="text-sm font-semibold text-foreground mt-3">{r.title}</h3>
                <p className="text-xs text-muted-foreground mt-1 flex-1">{r.summary}</p>
                <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
                  {r.sections.map(s => <li key={s} className="flex gap-2"><span className="text-primary">›</span>{s}</li>)}
                </ul>
                <button className="mt-4 inline-flex items-center justify-center gap-2 text-xs font-medium px-3 py-2 rounded-md bg-primary text-primary-foreground hover:opacity-90 transition">
                  <Download className="size-3.5" /> Export PDF
                </button>
              </article>
            );
          })}
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Prioritized Recommendations</h3>
          <ul className="space-y-2">
            {recommendations.map(([text, sev], i) => (
              <li key={i} className="flex items-start gap-3 p-3 rounded-md border border-border/60 bg-surface/40">
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider border ${sevColor[sev]}`}>{sev}</span>
                <span className="text-sm text-foreground">{text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-primary/30 bg-gradient-surface p-6 grid-bg">
          <h3 className="text-sm font-semibold text-foreground">Academic Project Disclosure</h3>
          <p className="text-xs text-muted-foreground mt-2 max-w-3xl">
            This dashboard is a simulation built for educational and academic demonstration of the
            <span className="text-primary"> Smart Home Ecosystem Security Assessment & Protection Framework</span>.
            All devices, vulnerabilities, and IDS alerts shown are generated from a controlled lab dataset
            (Mosquitto + Home Assistant + Docker IoT containers). No real consumer devices were attacked.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
