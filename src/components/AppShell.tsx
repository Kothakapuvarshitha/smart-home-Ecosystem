import { Link, useLocation } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Cpu,
  Network,
  ShieldAlert,
  Bug,
  Siren,
  FlaskConical,
  FileText,
  ShieldCheck,
  Inbox,
  ScrollText,
} from "lucide-react";

const nav = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/architecture", label: "Architecture", icon: Network },
  { to: "/devices", label: "Devices", icon: Cpu },
  { to: "/vulnerabilities", label: "Vulnerabilities", icon: Bug },
  { to: "/scans", label: "Scan Ingest", icon: Inbox },
  { to: "/audit", label: "Ingest Audit", icon: ScrollText },
  { to: "/controls", label: "Security Controls", icon: ShieldCheck },
  { to: "/ids", label: "IDS / Alerts", icon: Siren },
  { to: "/pentest", label: "Pen Testing", icon: FlaskConical },
  { to: "/reports", label: "Reports", icon: FileText },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  return (
    <div className="min-h-screen flex">
      <aside className="w-64 shrink-0 border-r border-border bg-sidebar/95 backdrop-blur sticky top-0 h-screen flex flex-col">
        <div className="px-5 py-5 border-b border-border">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="size-9 rounded-lg bg-gradient-cyber grid place-items-center shadow-glow">
              <ShieldAlert className="size-5 text-primary-foreground" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight text-foreground">SmartHome SecOps</div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Protection Framework</div>
            </div>
          </Link>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {nav.map((item) => {
            const active = location.pathname === item.to;
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                  active
                    ? "bg-accent text-foreground shadow-glow"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                }`}
              >
                <Icon className="size-4" />
                <span>{item.label}</span>
                {active && <span className="ml-auto size-1.5 rounded-full bg-primary pulse-ring" />}
              </Link>
            );
          })}
        </nav>
        <div className="px-4 py-4 border-t border-border">
          <div className="rounded-md bg-surface p-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="size-2 rounded-full bg-success blink" />
              IDS engine online
            </div>
            <div className="mt-1 text-xs font-mono text-foreground">Suricata 7.0 · Snort 3</div>
          </div>
        </div>
      </aside>
      <main className="flex-1 min-w-0">
        <header className="sticky top-0 z-10 backdrop-blur bg-background/70 border-b border-border">
          <div className="px-8 py-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Smart Home Ecosystem</div>
              <h1 className="text-lg font-semibold text-foreground">Security Assessment & Protection Framework</h1>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-success/15 text-success border border-success/30 font-mono">TLS · ENFORCED</span>
              <span className="px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/30 font-mono">VLAN · 10/20/30</span>
              <span className="px-2.5 py-1 rounded-full bg-warning/15 text-warning border border-warning/30 font-mono">2 OPEN ALERTS</span>
            </div>
          </div>
        </header>
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
