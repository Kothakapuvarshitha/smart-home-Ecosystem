import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { ShieldCheck, KeyRound, Network as NetIcon, Lock, Eye, Filter } from "lucide-react";

export const Route = createFileRoute("/controls")({
  head: () => ({ meta: [{ title: "Security Controls · Smart Home SecOps" }] }),
  component: Controls,
});

const controls = [
  {
    icon: Filter, name: "Edge Firewall", state: "Active", rules: 47,
    desc: "iptables/nftables on the home gateway. Denies inbound by default; outbound restricted by destination ASN.",
    config: `# Block Telnet & deny inbound
iptables -A INPUT -p tcp --dport 23 -j DROP
iptables -A INPUT -m conntrack --ctstate NEW -i wan0 -j DROP
# Allow MQTT/TLS only
iptables -A FORWARD -p tcp --dport 8883 -s 10.0.20.0/24 -d 10.0.10.5 -j ACCEPT`,
  },
  {
    icon: NetIcon, name: "VLAN Segmentation", state: "3 VLANs", rules: 3,
    desc: "Mgmt (10), IoT (20), Guest (30). Inter-VLAN routing only via firewall with explicit rules.",
    config: `vlan 10 name mgmt
vlan 20 name iot
vlan 30 name guest
interface vlan20 ; ip access-group IOT_ACL in`,
  },
  {
    icon: ShieldCheck, name: "IDS/IPS", state: "Suricata + Snort", rules: 18000,
    desc: "Mirror-port traffic capture; ET rules + custom MQTT/Zigbee signatures; auto-block on critical.",
    config: `alert tcp any any -> $IOT_NET 23 (msg:"Telnet to IoT"; sid:1000010;)
alert tcp $IOT_NET any -> any any (msg:"MQTT plaintext"; content:"MQIsdp"; sid:1000011;)`,
  },
  {
    icon: Lock, name: "Encryption", state: "TLS 1.3 + AES-256", rules: 0,
    desc: "MQTT over TLS (port 8883), HTTPS for all device APIs, AES-256 for at-rest device payload storage.",
    config: `mosquitto.conf:
listener 8883
cafile /etc/ssl/ca.pem
require_certificate true`,
  },
  {
    icon: KeyRound, name: "Authentication", state: "JWT RS256 + bcrypt", rules: 0,
    desc: "Backend uses bcrypt(12) for passwords, JWT signed with RS256, refresh tokens rotated, RBAC via roles.",
    config: `app.use(helmet()); app.use(rateLimit({windowMs:60000,max:60}));
jwt.sign(payload,key,{algorithm:'RS256',expiresIn:'15m'})`,
  },
  {
    icon: Eye, name: "Monitoring & Logging", state: "Real-time", rules: 0,
    desc: "Syslog → ELK pipeline. Alerts on auth failures, IDS hits, device drop-offs and config changes.",
    config: `*.* @@10.0.10.5:514
filebeat.inputs: [{type: log, paths: ["/var/log/suricata/*.log"]}]`,
  },
];

function Controls() {
  return (
    <AppShell>
      <div className="grid gap-6">
        <header>
          <div className="text-[11px] uppercase tracking-widest text-primary font-mono">Steps 3 & 4 — Controls & Implementation</div>
          <h2 className="text-2xl font-semibold text-foreground mt-1">Defense-in-Depth Controls</h2>
          <p className="text-muted-foreground text-sm mt-1 max-w-3xl">
            Layered security controls applied across network, device, and application tiers — each with its
            implementation snippet for reproducibility.
          </p>
        </header>

        <div className="grid md:grid-cols-2 gap-4">
          {controls.map((c) => {
            const Icon = c.icon;
            return (
              <article key={c.name} className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-lg bg-gradient-shield grid place-items-center text-primary-foreground">
                      <Icon className="size-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-foreground">{c.name}</div>
                      <div className="text-[10px] font-mono uppercase tracking-widest text-success">{c.state}</div>
                    </div>
                  </div>
                  {c.rules > 0 && <span className="text-[10px] font-mono text-muted-foreground">{c.rules.toLocaleString()} rules</span>}
                </div>
                <p className="mt-3 text-xs text-muted-foreground">{c.desc}</p>
                <pre className="mt-3 rounded-md border border-border bg-background p-3 text-[11px] font-mono text-foreground overflow-x-auto whitespace-pre">{c.config}</pre>
              </article>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
