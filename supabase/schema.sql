-- Payout.cash — initial schema (v0.1)
-- Run against a fresh Supabase project. Assumes Supabase Auth is enabled;
-- users.id refers to auth.users(id).

create extension if not exists "pgcrypto";

-- Projects belong to a user and hold API keys + split configs.
create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  api_key text not null unique,
  webhook_url text,
  created_at timestamptz not null default now()
);

create index if not exists projects_user_idx on projects(user_id);

-- A named split rule (e.g. "song-42 royalties").
create table if not exists split_configs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create index if not exists split_configs_project_idx on split_configs(project_id);

-- Recipients within a split config. bps = basis points (1/100 of a percent).
-- Sum of bps across a split_config must equal 10000; enforced at app layer.
create table if not exists split_recipients (
  id uuid primary key default gen_random_uuid(),
  split_config_id uuid not null references split_configs(id) on delete cascade,
  label text,
  address text not null,
  bps int not null check (bps > 0 and bps <= 10000),
  created_at timestamptz not null default now()
);

create index if not exists split_recipients_config_idx on split_recipients(split_config_id);

-- Invoices: one per sale.
create type invoice_status as enum (
  'pending',    -- created, awaiting payment
  'submitted',  -- wallet submitted signed tx
  'confirmed',  -- on-chain confirmed
  'expired',    -- 15-min window passed without payment
  'failed'      -- broadcast rejected
);

create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  split_config_id uuid not null references split_configs(id) on delete restrict,
  total_sats bigint not null check (total_sats > 0),
  memo text,
  status invoice_status not null default 'pending',
  raw_tx text,
  tx_id text,
  submitted_at timestamptz,
  confirmed_at timestamptz,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists invoices_project_idx on invoices(project_id);
create index if not exists invoices_status_idx on invoices(status);
create index if not exists invoices_expires_idx on invoices(expires_at) where status = 'pending';

-- Snapshot of the outputs for each invoice. Copied from split_recipients at
-- invoice creation so that later edits to the split config don't affect old
-- invoices.
create table if not exists invoice_outputs (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references invoices(id) on delete cascade,
  address text not null,
  amount_sats bigint not null check (amount_sats > 0),
  created_at timestamptz not null default now()
);

create index if not exists invoice_outputs_invoice_idx on invoice_outputs(invoice_id);

-- Webhook delivery log for auditability and retries.
create type webhook_event as enum (
  'invoice.submitted',
  'invoice.confirmed',
  'invoice.expired',
  'invoice.failed'
);

create table if not exists webhook_deliveries (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  invoice_id uuid references invoices(id) on delete set null,
  event webhook_event not null,
  payload jsonb not null,
  status_code int,
  response_body text,
  attempt int not null default 1,
  delivered_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists webhook_deliveries_project_idx on webhook_deliveries(project_id);
