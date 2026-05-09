import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { rateLimit, maybeSweep } from "@/lib/rate-limit.server";
import { createHash } from "crypto";
import { z } from "zod";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Ingest-Token, apikey",
  "Content-Type": "application/json",
};

const SOURCES = ["nmap", "wireshark", "zap", "openvas"] as const;
type Source = (typeof SOURCES)[number];

// Per-IP: 30 ingest requests / minute. Per-token: 120 / minute.
const IP_LIMIT = 30;
const TOKEN_LIMIT = 120;
const WINDOW_MS = 60_000;

const FindingSchema = z.object({
  target: z.string().max(255).optional(),
  title: z.string().min(1).max(500),
  summary: z.string().max(4000).optional(),
  severity: z.enum(["critical", "high", "medium", "low", "info"]).default("info"),
  cve: z.string().regex(/^CVE-\d{4}-\d{4,7}$/i).optional(),
  cvss: z.number().min(0).max(10).optional(),
  port: z.number().int().min(0).max(65535).optional(),
  protocol: z.string().max(32).optional(),
  raw: z.unknown().optional(),
});

const PayloadSchema = z.object({
  findings: z.array(FindingSchema).min(1).max(500),
});

function json(body: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, ...extra } });
}

function clientIp(request: Request): string {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return request.headers.get("cf-connecting-ip") || request.headers.get("x-real-ip") || "unknown";
}

function extractToken(request: Request): string {
  const auth = request.headers.get("authorization") || "";
  const bearer = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  return bearer || request.headers.get("x-ingest-token") || request.headers.get("apikey") || "";
}

function fingerprint(token: string): string | null {
  if (!token) return null;
  return createHash("sha256").update(token).digest("hex").slice(0, 16);
}

async function audit(row: {
  source: string;
  client_ip: string;
  user_agent: string | null;
  outcome: string;
  status_code: number;
  finding_count?: number;
  token_fingerprint: string | null;
  notes?: string | null;
}) {
  try {
    await supabaseAdmin.from("ingest_audit").insert({
      source: row.source,
      client_ip: row.client_ip,
      user_agent: row.user_agent,
      outcome: row.outcome,
      status_code: row.status_code,
      finding_count: row.finding_count ?? 0,
      token_fingerprint: row.token_fingerprint,
      notes: row.notes ?? null,
    });
  } catch (e) {
    console.error("[ingest-audit] failed to write", e);
  }
}

export const Route = createFileRoute("/api/public/scans/$source")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
      POST: async ({ request, params }) => {
        maybeSweep();
        const source = params.source;
        const ip = clientIp(request);
        const ua = request.headers.get("user-agent");
        const token = extractToken(request);
        const fp = fingerprint(token);

        if (!SOURCES.includes(source as Source)) {
          await audit({ source, client_ip: ip, user_agent: ua, outcome: "unknown_source", status_code: 404, token_fingerprint: fp });
          return json({ error: `Unsupported source. Use one of: ${SOURCES.join(", ")}` }, 404);
        }

        // Rate limit by IP first (cheap defence against unauthenticated floods).
        const ipRl = rateLimit(`ip:${ip}`, IP_LIMIT, WINDOW_MS);
        const headers = {
          "X-RateLimit-Limit": String(ipRl.limit),
          "X-RateLimit-Remaining": String(ipRl.remaining),
          "X-RateLimit-Reset": String(Math.floor(ipRl.resetAt / 1000)),
        };
        if (!ipRl.allowed) {
          await audit({ source, client_ip: ip, user_agent: ua, outcome: "rate_limited_ip", status_code: 429, token_fingerprint: fp, notes: `ip exceeded ${IP_LIMIT}/min` });
          return json({ error: "Too many requests", retryAfterSec: ipRl.retryAfterSec }, 429, { ...headers, "Retry-After": String(ipRl.retryAfterSec) });
        }

        // Auth check.
        const expected = process.env.SUPABASE_PUBLISHABLE_KEY;
        if (!expected || !token || token !== expected) {
          await audit({ source, client_ip: ip, user_agent: ua, outcome: "unauthorized", status_code: 401, token_fingerprint: fp });
          return json({ error: "Unauthorized — provide apikey or Bearer token" }, 401, headers);
        }

        // Per-token bucket on top of per-IP.
        const tokRl = rateLimit(`tok:${fp}`, TOKEN_LIMIT, WINDOW_MS);
        if (!tokRl.allowed) {
          await audit({ source, client_ip: ip, user_agent: ua, outcome: "rate_limited_token", status_code: 429, token_fingerprint: fp, notes: `token exceeded ${TOKEN_LIMIT}/min` });
          return json({ error: "Too many requests for this token", retryAfterSec: tokRl.retryAfterSec }, 429, { ...headers, "Retry-After": String(tokRl.retryAfterSec) });
        }

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          await audit({ source, client_ip: ip, user_agent: ua, outcome: "bad_json", status_code: 400, token_fingerprint: fp });
          return json({ error: "Invalid JSON body" }, 400, headers);
        }

        const parsed = PayloadSchema.safeParse(body);
        if (!parsed.success) {
          await audit({ source, client_ip: ip, user_agent: ua, outcome: "validation_failed", status_code: 422, token_fingerprint: fp, notes: parsed.error.issues[0]?.message ?? null });
          return json({ error: "Validation failed", issues: parsed.error.issues }, 422, headers);
        }

        const rows = parsed.data.findings.map((f) => ({
          source: source as Source,
          target: f.target ?? null,
          title: f.title,
          summary: f.summary ?? null,
          severity: f.severity,
          cve: f.cve?.toUpperCase() ?? null,
          cvss: f.cvss ?? null,
          port: f.port ?? null,
          protocol: f.protocol ?? null,
          raw: (f.raw ?? {}) as never,
        }));

        const { data, error } = await supabaseAdmin.from("scan_results").insert(rows).select("id");

        if (error) {
          console.error(`[scan-ingest:${source}]`, error);
          await audit({ source, client_ip: ip, user_agent: ua, outcome: "error", status_code: 500, token_fingerprint: fp, notes: error.message });
          return json({ error: "Failed to persist findings", detail: error.message }, 500, headers);
        }

        await audit({ source, client_ip: ip, user_agent: ua, outcome: "accepted", status_code: 201, finding_count: data?.length ?? 0, token_fingerprint: fp });
        return json({ source, ingested: data?.length ?? 0, ids: data?.map((r) => r.id) ?? [] }, 201, headers);
      },
    },
  },
});
