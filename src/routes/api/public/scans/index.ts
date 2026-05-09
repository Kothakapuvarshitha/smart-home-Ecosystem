import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json",
};

const ALLOWED_SOURCES = new Set(["nmap", "wireshark", "zap", "openvas"]);
const ALLOWED_SEV = new Set(["critical", "high", "medium", "low", "info"]);

export const Route = createFileRoute("/api/public/scans/")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const source = url.searchParams.get("source");
        const severity = url.searchParams.get("severity");
        const limitParam = Number(url.searchParams.get("limit") ?? 100);
        const limit = Math.min(Math.max(limitParam || 100, 1), 500);

        let query = supabaseAdmin
          .from("scan_results")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(limit);

        if (source && ALLOWED_SOURCES.has(source)) query = query.eq("source", source as "nmap");
        if (severity && ALLOWED_SEV.has(severity)) query = query.eq("severity", severity as "high");

        const { data, error } = await query;
        if (error) {
          return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: CORS });
        }
        return new Response(JSON.stringify({ count: data?.length ?? 0, results: data ?? [] }), { headers: CORS });
      },
    },
  },
});
