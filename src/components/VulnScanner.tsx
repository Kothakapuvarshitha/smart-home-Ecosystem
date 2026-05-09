import { useState, useRef, useEffect } from "react";
import { Play, Square, Radar, Terminal } from "lucide-react";
import { devices, vulnerabilities, type Vulnerability } from "@/lib/mock-data";
import { SeverityBadge } from "./SeverityBadge";

type Tool = "Nmap" | "OpenVAS" | "OWASP ZAP" | "Wireshark";
const tools: Tool[] = ["Nmap", "OpenVAS", "OWASP ZAP", "Wireshark"];

interface LogLine {
  t: string;
  text: string;
  kind: "info" | "ok" | "warn" | "crit";
}

function bannerFor(tool: Tool, target: string): LogLine[] {
  const ts = () => new Date().toLocaleTimeString();
  switch (tool) {
    case "Nmap":
      return [
        { t: ts(), text: `$ nmap -sV -sC -O -p- ${target}`, kind: "info" },
        { t: ts(), text: `Starting Nmap 7.94 ( https://nmap.org )`, kind: "info" },
        { t: ts(), text: `Scanning ${target} [65535 ports]`, kind: "info" },
      ];
    case "OpenVAS":
      return [
        { t: ts(), text: `$ gvm-cli --xml "<get_tasks/>" → launching scan on ${target}`, kind: "info" },
        { t: ts(), text: `Loading NVT feed (88,432 plugins)…`, kind: "info" },
      ];
    case "OWASP ZAP":
      return [
        { t: ts(), text: `$ zap-cli quick-scan --self-contained https://${target}`, kind: "info" },
        { t: ts(), text: `Spidering target… 0/?`, kind: "info" },
        { t: ts(), text: `Active scan policy: Default Policy`, kind: "info" },
      ];
    case "Wireshark":
      return [
        { t: ts(), text: `$ tshark -i mirror0 -f "host ${target}" -Y "mqtt || http"`, kind: "info" },
        { t: ts(), text: `Capturing on mirror0 (IoT-VLAN20 SPAN)…`, kind: "info" },
      ];
  }
}

export function VulnScanner() {
  const [tool, setTool] = useState<Tool>("Nmap");
  const [targetId, setTargetId] = useState(devices[1].id);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [found, setFound] = useState<Vulnerability[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const logEnd = useRef<HTMLDivElement>(null);

  const target = devices.find((d) => d.id === targetId)!;

  useEffect(() => {
    logEnd.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [logs]);

  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);

  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setRunning(false);
  };

  const run = () => {
    stop();
    setRunning(true);
    setProgress(0);
    setFound([]);
    const initial = bannerFor(tool, target.ip);
    setLogs(initial);

    const matches = vulnerabilities.filter(
      (v) => v.device === target.name && (tool === "Wireshark" ? v.detectedBy === "Wireshark" : v.detectedBy === tool)
    );
    // Fallback: if no exact match for this tool/device, surface any device vulns
    const pool = matches.length
      ? matches
      : vulnerabilities.filter((v) => v.device === target.name).slice(0, 2);

    const totalSteps = 10;
    const ts = () => new Date().toLocaleTimeString();

    for (let i = 1; i <= totalSteps; i++) {
      const t = setTimeout(() => {
        setProgress(Math.round((i / totalSteps) * 100));
        // Discovery messages
        if (i === 2) {
          setLogs((l) => [...l, { t: ts(), text: `Host ${target.ip} is up (${target.mac}) — ${target.openPorts.length} open ports`, kind: "ok" }]);
        }
        if (i === 4 && tool === "Nmap") {
          setLogs((l) => [...l, { t: ts(), text: `PORT     STATE SERVICE  VERSION`, kind: "info" }]);
          target.openPorts.forEach((p) => {
            setLogs((l) => [...l, { t: ts(), text: `${String(p).padEnd(8)} open  ${p === 1883 ? "mqtt" : p === 554 ? "rtsp" : p === 23 ? "telnet" : "http"}`, kind: "info" }]);
          });
        }
        if (i === 5 && tool === "Wireshark") {
          setLogs((l) => [...l, { t: ts(), text: `Captured 412 packets — 38% MQTT plaintext, 12% HTTP`, kind: "warn" }]);
        }
        // Reveal findings
        const findingIndex = i - 5;
        if (findingIndex >= 0 && findingIndex < pool.length) {
          const v = pool[findingIndex];
          setFound((f) => [...f, v]);
          setLogs((l) => [
            ...l,
            {
              t: ts(),
              text: `[!] ${v.severity.toUpperCase()} ${v.cve} — ${v.title}`,
              kind: v.severity === "critical" ? "crit" : v.severity === "high" ? "warn" : "info",
            },
          ]);
        }
        if (i === totalSteps) {
          setLogs((l) => [
            ...l,
            { t: ts(), text: pool.length ? `Scan complete. ${pool.length} finding(s) on ${target.name}.` : `Scan complete. No new findings on ${target.name}.`, kind: pool.length ? "warn" : "ok" },
          ]);
          setRunning(false);
        }
      }, i * 600);
      timers.current.push(t);
    }
  };

  const lineColor = (k: LogLine["kind"]) =>
    k === "crit" ? "text-destructive" : k === "warn" ? "text-warning" : k === "ok" ? "text-success" : "text-muted-foreground";

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Radar className="size-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">Discover Vulnerabilities</h3>
        <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground ml-2">
          Interactive scan simulator
        </span>
      </div>

      <div className="grid lg:grid-cols-[280px_1fr] gap-5">
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Tool</label>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {tools.map((t) => (
                <button
                  key={t}
                  onClick={() => setTool(t)}
                  disabled={running}
                  className={`px-2 py-1.5 rounded-md border text-xs font-mono transition ${
                    tool === t
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:text-foreground"
                  } ${running ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Target device</label>
            <select
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              disabled={running}
              className="mt-2 w-full px-3 py-2 rounded-md bg-surface border border-border text-sm text-foreground focus:outline-none focus:border-primary disabled:opacity-50"
            >
              {devices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.ip}
                </option>
              ))}
            </select>
            <div className="mt-2 text-[11px] text-muted-foreground font-mono">
              {target.protocol} · {target.vlan} · risk {target.riskScore}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={run}
              disabled={running}
              className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 disabled:opacity-50"
            >
              <Play className="size-3.5" /> {running ? "Scanning…" : "Run scan"}
            </button>
            <button
              onClick={stop}
              disabled={!running}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md border border-border text-sm text-muted-foreground hover:text-foreground disabled:opacity-50"
            >
              <Square className="size-3.5" />
            </button>
          </div>

          <div>
            <div className="flex justify-between text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-surface overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-primary/40 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {found.length > 0 && (
            <div className="rounded-md border border-border bg-surface p-3 space-y-2">
              <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                Findings ({found.length})
              </div>
              {found.map((v) => (
                <div key={v.id} className="text-xs">
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={v.severity} />
                    <span className="font-mono text-primary">{v.cve}</span>
                  </div>
                  <div className="text-foreground mt-1">{v.title}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-md border border-border bg-[oklch(0.18_0.02_260)] overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-surface/40">
            <Terminal className="size-3.5 text-muted-foreground" />
            <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
              {tool.toLowerCase().replace(" ", "-")}@secops:~
            </span>
            {running && <span className="ml-auto size-2 rounded-full bg-success blink" />}
          </div>
          <div className="h-80 overflow-y-auto p-3 font-mono text-xs leading-relaxed">
            {logs.length === 0 ? (
              <div className="text-muted-foreground/60 italic">
                Select a tool & target, then click "Run scan" to discover vulnerabilities…
              </div>
            ) : (
              logs.map((l, i) => (
                <div key={i} className={lineColor(l.kind)}>
                  <span className="text-muted-foreground/50 mr-2">[{l.t}]</span>
                  {l.text}
                </div>
              ))
            )}
            <div ref={logEnd} />
          </div>
        </div>
      </div>
    </section>
  );
}
