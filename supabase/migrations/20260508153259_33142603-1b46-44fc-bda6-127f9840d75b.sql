
create type public.scan_source as enum ('nmap','wireshark','zap','openvas');
create type public.scan_severity as enum ('critical','high','medium','low','info');

create table public.scan_results (
  id uuid primary key default gen_random_uuid(),
  source public.scan_source not null,
  target text,
  title text not null,
  summary text,
  severity public.scan_severity not null default 'info',
  cve text,
  cvss numeric(3,1),
  port integer,
  protocol text,
  raw jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index scan_results_source_idx on public.scan_results(source);
create index scan_results_created_idx on public.scan_results(created_at desc);
create index scan_results_severity_idx on public.scan_results(severity);

alter table public.scan_results enable row level security;

-- Public read for the academic dashboard
create policy "scan_results readable by anyone"
on public.scan_results for select
using (true);

-- Writes only via service role (ingestion endpoints)
