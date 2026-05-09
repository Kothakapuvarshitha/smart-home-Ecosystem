create table public.ingest_audit (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  client_ip text,
  user_agent text,
  outcome text not null,
  status_code integer not null,
  finding_count integer not null default 0,
  token_fingerprint text,
  notes text,
  created_at timestamptz not null default now()
);

create index ingest_audit_created_at_idx on public.ingest_audit (created_at desc);
create index ingest_audit_source_idx on public.ingest_audit (source);
create index ingest_audit_outcome_idx on public.ingest_audit (outcome);

alter table public.ingest_audit enable row level security;

create policy "ingest_audit readable by anyone"
  on public.ingest_audit for select
  using (true);
