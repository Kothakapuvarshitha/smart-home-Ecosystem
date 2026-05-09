export type Severity = "critical" | "high" | "medium" | "low" | "info";
export type DeviceStatus = "online" | "offline" | "compromised" | "isolated";

export interface SmartDevice {
  id: string;
  name: string;
  type: "bulb" | "camera" | "lock" | "thermostat" | "speaker" | "hub";
  protocol: "Wi-Fi" | "MQTT" | "HTTPS" | "Zigbee" | "Bluetooth";
  ip: string;
  mac: string;
  vlan: string;
  firmware: string;
  status: DeviceStatus;
  riskScore: number; // 0-100
  lastSeen: string;
  openPorts: number[];
  vulnerabilities: number;
}

export const devices: SmartDevice[] = [
  { id: "dev-01", name: "Living Room Bulb", type: "bulb", protocol: "MQTT", ip: "10.0.20.11", mac: "A4:CF:12:8B:01:11", vlan: "IoT-VLAN20", firmware: "v1.2.0", status: "online", riskScore: 22, lastSeen: "2s ago", openPorts: [1883], vulnerabilities: 1 },
  { id: "dev-02", name: "Front Door Camera", type: "camera", protocol: "HTTPS", ip: "10.0.20.12", mac: "B8:27:EB:11:22:33", vlan: "IoT-VLAN20", firmware: "v3.4.1", status: "compromised", riskScore: 91, lastSeen: "now", openPorts: [80, 443, 554, 8080], vulnerabilities: 6 },
  { id: "dev-03", name: "Smart Door Lock", type: "lock", protocol: "Zigbee", ip: "10.0.20.13", mac: "00:17:88:AA:BB:CC", vlan: "IoT-VLAN20", firmware: "v2.0.5", status: "online", riskScore: 38, lastSeen: "12s ago", openPorts: [443], vulnerabilities: 2 },
  { id: "dev-04", name: "Bedroom Thermostat", type: "thermostat", protocol: "Wi-Fi", ip: "10.0.20.14", mac: "D8:A0:1D:55:66:77", vlan: "IoT-VLAN20", firmware: "v4.1.2", status: "online", riskScore: 14, lastSeen: "5s ago", openPorts: [443], vulnerabilities: 0 },
  { id: "dev-05", name: "Kitchen Speaker", type: "speaker", protocol: "Wi-Fi", ip: "10.0.20.15", mac: "FC:65:DE:88:99:AA", vlan: "IoT-VLAN20", firmware: "v5.0.0", status: "online", riskScore: 28, lastSeen: "1s ago", openPorts: [80, 8009, 8443], vulnerabilities: 1 },
  { id: "dev-06", name: "Garage Camera", type: "camera", protocol: "HTTPS", ip: "10.0.20.16", mac: "B8:27:EB:44:55:66", vlan: "IoT-VLAN20", firmware: "v2.9.0", status: "isolated", riskScore: 76, lastSeen: "1m ago", openPorts: [80, 554], vulnerabilities: 4 },
  { id: "dev-07", name: "Home Hub", type: "hub", protocol: "MQTT", ip: "10.0.10.5", mac: "DC:A6:32:00:11:22", vlan: "Mgmt-VLAN10", firmware: "v6.2.1", status: "online", riskScore: 18, lastSeen: "now", openPorts: [443, 1883, 8883], vulnerabilities: 1 },
  { id: "dev-08", name: "Bathroom Bulb", type: "bulb", protocol: "Zigbee", ip: "10.0.20.17", mac: "A4:CF:12:8B:02:22", vlan: "IoT-VLAN20", firmware: "v1.0.4", status: "offline", riskScore: 44, lastSeen: "3h ago", openPorts: [1883], vulnerabilities: 2 },
];

export interface Vulnerability {
  id: string;
  cve: string;
  title: string;
  device: string;
  severity: Severity;
  cvss: number;
  category: string;
  description: string;
  remediation: string;
  detectedBy: "Nmap" | "OpenVAS" | "OWASP ZAP" | "Wireshark" | "Manual";
}

export const vulnerabilities: Vulnerability[] = [
  { id: "v-001", cve: "CVE-2023-49606", title: "Default credentials on RTSP camera stream", device: "Front Door Camera", severity: "critical", cvss: 9.8, category: "Authentication", description: "Camera ships with admin:admin RTSP credentials, allowing unauthenticated stream access on port 554.", remediation: "Force credential rotation on first boot; disable RTSP if unused; enforce strong password policy.", detectedBy: "Nmap" },
  { id: "v-002", cve: "CVE-2024-21887", title: "Unencrypted MQTT telemetry channel", device: "Living Room Bulb", severity: "high", cvss: 7.5, category: "Encryption", description: "Telemetry transmitted over MQTT/1883 without TLS, exposing device state and commands.", remediation: "Migrate broker to MQTT over TLS (port 8883) and pin client certificates.", detectedBy: "Wireshark" },
  { id: "v-003", cve: "CVE-2022-30525", title: "Outdated firmware with known RCE", device: "Front Door Camera", severity: "critical", cvss: 9.6, category: "Firmware", description: "Firmware v3.4.1 vulnerable to unauthenticated remote command injection in /cgi-bin/.", remediation: "Update firmware to v3.5.2; segment device on isolated VLAN until patched.", detectedBy: "OpenVAS" },
  { id: "v-004", cve: "CVE-2023-1234", title: "Weak Zigbee join key", device: "Smart Door Lock", severity: "high", cvss: 7.1, category: "Crypto", description: "Lock uses well-known Zigbee default network key, enabling adjacent attacker to join mesh.", remediation: "Rotate to install-code based key; require user-confirmed pairing window.", detectedBy: "Manual" },
  { id: "v-005", cve: "CVE-2024-5544", title: "Reflected XSS in admin web UI", device: "Front Door Camera", severity: "medium", cvss: 6.1, category: "Web", description: "OWASP ZAP detected reflected XSS via the `device` parameter on /admin/search.", remediation: "Encode output, apply Content-Security-Policy, restrict admin UI to mgmt VLAN.", detectedBy: "OWASP ZAP" },
  { id: "v-006", cve: "CVE-2023-9912", title: "Insecure firmware update channel", device: "Garage Camera", severity: "high", cvss: 8.1, category: "Firmware", description: "Firmware downloaded over HTTP without signature verification.", remediation: "Enforce HTTPS + signed firmware (e.g. ECDSA) with rollback protection.", detectedBy: "Wireshark" },
  { id: "v-007", cve: "CVE-2024-7720", title: "Open Telnet management port", device: "Garage Camera", severity: "critical", cvss: 9.4, category: "Exposure", description: "Port 23 open and responsive with vendor backdoor account.", remediation: "Disable Telnet; block port 23 at firewall; replace device if unpatchable.", detectedBy: "Nmap" },
  { id: "v-008", cve: "CVE-2024-0042", title: "JWT none-algorithm acceptance", device: "Home Hub", severity: "high", cvss: 7.8, category: "API", description: "Hub REST API accepts JWTs with `alg: none`, bypassing signature verification.", remediation: "Pin JWT algorithm to RS256 or HS256; reject `none`; rotate signing keys.", detectedBy: "OWASP ZAP" },
  { id: "v-009", cve: "CVE-2023-7100", title: "UPnP exposed to WAN", device: "Kitchen Speaker", severity: "medium", cvss: 5.9, category: "Network", description: "SSDP/UPnP responding on WAN-facing interface.", remediation: "Disable UPnP on router; restrict SSDP to LAN.", detectedBy: "Nmap" },
  { id: "v-010", cve: "CVE-2024-3300", title: "Verbose error disclosure", device: "Bedroom Thermostat", severity: "low", cvss: 3.7, category: "Web", description: "Stack traces returned in HTTP 500 responses.", remediation: "Suppress stack traces in production; log internally.", detectedBy: "OWASP ZAP" },
];

export interface IdsAlert {
  id: string;
  time: string;
  signature: string;
  severity: Severity;
  src: string;
  dst: string;
  protocol: string;
  action: "alert" | "drop" | "block";
  engine: "Snort" | "Suricata";
}

export const idsAlerts: IdsAlert[] = [
  { id: "a-1001", time: "12:04:11", signature: "ET MALWARE Mirai Variant Inbound Scan", severity: "critical", src: "185.220.101.34", dst: "10.0.20.12", protocol: "TCP/23", action: "drop", engine: "Suricata" },
  { id: "a-1002", time: "12:04:48", signature: "ET POLICY MQTT CONNECT Without TLS", severity: "medium", src: "10.0.20.11", dst: "10.0.10.5", protocol: "TCP/1883", action: "alert", engine: "Snort" },
  { id: "a-1003", time: "12:05:22", signature: "ET WEB_SPECIFIC IP Camera RCE Attempt", severity: "critical", src: "203.0.113.7", dst: "10.0.20.12", protocol: "TCP/80", action: "block", engine: "Suricata" },
  { id: "a-1004", time: "12:06:03", signature: "GPL ATTACK_RESPONSE id check returned root", severity: "high", src: "10.0.20.12", dst: "203.0.113.7", protocol: "TCP/4444", action: "block", engine: "Snort" },
  { id: "a-1005", time: "12:06:55", signature: "ET SCAN Nmap Scripting Engine User-Agent", severity: "low", src: "10.0.99.10", dst: "10.0.20.0/24", protocol: "TCP/multi", action: "alert", engine: "Suricata" },
  { id: "a-1006", time: "12:08:12", signature: "ET POLICY SSH Brute Force Attempt", severity: "high", src: "45.79.10.22", dst: "10.0.10.5", protocol: "TCP/22", action: "drop", engine: "Suricata" },
  { id: "a-1007", time: "12:09:40", signature: "ARP Spoofing Detected (MITM)", severity: "high", src: "10.0.20.99", dst: "10.0.20.1", protocol: "ARP", action: "alert", engine: "Suricata" },
];

export const trafficSeries = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i.toString().padStart(2, "0")}:00`,
  inbound: Math.round(40 + Math.sin(i / 3) * 25 + Math.random() * 30),
  outbound: Math.round(28 + Math.cos(i / 4) * 18 + Math.random() * 22),
  blocked: Math.round(Math.random() * 12 + (i > 11 && i < 16 ? 18 : 2)),
}));

export const protocolBreakdown = [
  { name: "MQTT", value: 38 },
  { name: "HTTPS", value: 27 },
  { name: "Zigbee", value: 14 },
  { name: "Wi-Fi mgmt", value: 12 },
  { name: "Bluetooth", value: 9 },
];

export const severityCounts = {
  critical: vulnerabilities.filter(v => v.severity === "critical").length,
  high: vulnerabilities.filter(v => v.severity === "high").length,
  medium: vulnerabilities.filter(v => v.severity === "medium").length,
  low: vulnerabilities.filter(v => v.severity === "low").length,
};

export interface PentestCase {
  id: string;
  name: string;
  technique: string;
  target: string;
  tool: string;
  status: "passed" | "mitigated" | "vulnerable";
  outcome: string;
}

export const pentestCases: PentestCase[] = [
  { id: "pt-1", name: "Brute force door lock PIN", technique: "Credential attack", target: "Smart Door Lock", tool: "Hydra", status: "mitigated", outcome: "Lockout after 5 attempts triggered; alert raised." },
  { id: "pt-2", name: "MITM on MQTT broker", technique: "ARP spoof + sniff", target: "Living Room Bulb", tool: "Ettercap + Wireshark", status: "vulnerable", outcome: "Plaintext payloads captured. Mitigation: enforce MQTT/TLS." },
  { id: "pt-3", name: "Replay attack on garage door", technique: "RF replay", target: "Garage Camera", tool: "HackRF (sim)", status: "mitigated", outcome: "Rolling code rejected replay." },
  { id: "pt-4", name: "Camera RCE exploit", technique: "Command injection", target: "Front Door Camera", tool: "Metasploit", status: "vulnerable", outcome: "Reverse shell obtained — device quarantined to isolation VLAN." },
  { id: "pt-5", name: "JWT 'alg:none' bypass", technique: "Auth bypass", target: "Home Hub API", tool: "Burp Suite", status: "mitigated", outcome: "Server enforced RS256; token rejected." },
  { id: "pt-6", name: "Network port scan", technique: "Recon", target: "IoT VLAN", tool: "Nmap", status: "passed", outcome: "Only expected ports exposed; IDS alerted on scan." },
];

export const securityScore = 78; // out of 100
