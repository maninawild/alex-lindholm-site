create extension if not exists pgcrypto;

create table if not exists public.atos_leads (
  id uuid primary key default gen_random_uuid(),
  source text not null check (char_length(source) between 1 and 80),
  external_id text not null check (char_length(external_id) between 1 and 200),
  project text not null check (project in ('bulgaria','inspirexchange','crash-test','relocating-expert','personal-consulting','career','other')),
  name text check (name is null or char_length(name) <= 180),
  email text check (email is null or char_length(email) <= 254),
  phone text check (phone is null or char_length(phone) <= 80),
  message text not null default '' check (char_length(message) <= 10000),
  source_url text check (source_url is null or char_length(source_url) <= 2000),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  status text not null default 'new' check (status in ('new','contacted','qualified','won','lost','spam')),
  delivery_state text not null default 'pending' check (delivery_state in ('pending','delivering','delivered','failed','disabled')),
  delivery_attempts smallint not null default 0 check (delivery_attempts >= 0),
  next_delivery_at timestamptz not null default now(),
  last_delivery_error text,
  telegram_chat_id bigint,
  telegram_message_id bigint,
  telegram_thread_id bigint,
  received_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source, external_id)
);

create table if not exists public.atos_lead_actions (
  id bigint generated always as identity primary key,
  lead_id uuid not null references public.atos_leads(id) on delete cascade,
  action text not null check (char_length(action) between 1 and 80),
  actor_ref text not null check (char_length(actor_ref) between 1 and 180),
  payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object'),
  created_at timestamptz not null default now()
);

create table if not exists public.atos_business_connections (
  id text primary key,
  user_chat_id bigint not null,
  telegram_user_id bigint not null,
  enabled boolean not null default true,
  rights jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.atos_messages (
  id uuid primary key default gen_random_uuid(),
  scope text not null check (scope in ('business','community','channel')),
  external_id text not null,
  chat_id bigint not null,
  message_id bigint not null,
  sender_id bigint,
  business_connection_id text references public.atos_business_connections(id) on delete set null,
  body text not null default '' check (char_length(body) <= 10000),
  needs_reply boolean not null default false,
  replied_at timestamptz,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  received_at timestamptz not null default now(),
  unique (scope, external_id)
);

create table if not exists public.atos_opportunities (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null unique references public.atos_messages(id) on delete cascade,
  kind text not null check (kind in ('lead','job','partnership','speaking','other')),
  score smallint not null default 0 check (score between 0 and 100),
  matched_keywords text[] not null default '{}',
  status text not null default 'new' check (status in ('new','reviewing','actioned','dismissed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.atos_content_sources (
  id uuid primary key default gen_random_uuid(),
  chat_id bigint not null unique,
  title text not null check (char_length(title) between 1 and 180),
  project text not null default 'other',
  enabled boolean not null default true,
  keywords text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.atos_content_drafts (
  id uuid primary key default gen_random_uuid(),
  source_message_id uuid references public.atos_messages(id) on delete set null,
  target_chat_id bigint not null,
  text text not null check (char_length(text) between 1 and 10000),
  status text not null default 'draft' check (status in ('draft','approved','scheduled','publishing','published','failed','cancelled')),
  scheduled_at timestamptz,
  telegram_message_id bigint,
  approved_by text,
  approved_at timestamptz,
  publish_attempts smallint not null default 0,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.atos_reminders (
  id uuid primary key default gen_random_uuid(),
  chat_id bigint not null,
  text text not null check (char_length(text) between 1 and 2000),
  due_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending','sending','sent','failed','cancelled')),
  attempts smallint not null default 0,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.atos_briefing_runs (
  briefing_date date primary key,
  telegram_message_id bigint,
  status text not null check (status in ('sending','sent','failed','disabled')),
  summary jsonb not null default '{}'::jsonb,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.atos_audit_log (
  id bigint generated always as identity primary key,
  event_type text not null check (char_length(event_type) between 1 and 100),
  actor_ref text not null check (char_length(actor_ref) between 1 and 180),
  payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object'),
  created_at timestamptz not null default now()
);

create index if not exists atos_leads_status_received_idx on public.atos_leads (status, received_at desc);
create index if not exists atos_leads_delivery_idx on public.atos_leads (next_delivery_at, received_at) where delivery_state in ('pending','failed');
create index if not exists atos_lead_actions_lead_idx on public.atos_lead_actions (lead_id, created_at desc);
create index if not exists atos_messages_needs_reply_idx on public.atos_messages (received_at desc) where needs_reply and replied_at is null;
create index if not exists atos_messages_chat_idx on public.atos_messages (chat_id, received_at desc);
create index if not exists atos_opportunities_status_idx on public.atos_opportunities (status, created_at desc);
create index if not exists atos_drafts_publish_idx on public.atos_content_drafts (scheduled_at) where status in ('approved','scheduled','failed');
create index if not exists atos_reminders_due_idx on public.atos_reminders (due_at) where status in ('pending','failed');
create index if not exists atos_audit_created_idx on public.atos_audit_log (created_at desc);

alter table public.atos_leads enable row level security;
alter table public.atos_lead_actions enable row level security;
alter table public.atos_business_connections enable row level security;
alter table public.atos_messages enable row level security;
alter table public.atos_opportunities enable row level security;
alter table public.atos_content_sources enable row level security;
alter table public.atos_content_drafts enable row level security;
alter table public.atos_reminders enable row level security;
alter table public.atos_briefing_runs enable row level security;
alter table public.atos_audit_log enable row level security;

revoke all on public.atos_leads, public.atos_lead_actions, public.atos_business_connections,
  public.atos_messages, public.atos_opportunities, public.atos_content_sources,
  public.atos_content_drafts, public.atos_reminders, public.atos_briefing_runs,
  public.atos_audit_log from anon, authenticated;
grant select, insert, update on public.atos_leads, public.atos_business_connections,
  public.atos_messages, public.atos_opportunities, public.atos_content_sources,
  public.atos_content_drafts, public.atos_reminders, public.atos_briefing_runs to service_role;
grant select, insert on public.atos_lead_actions, public.atos_audit_log to service_role;
grant usage, select on all sequences in schema public to service_role;

create or replace function public.atos_ingest_lead(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  lead_row public.atos_leads;
  was_existing boolean;
begin
  if payload is null or jsonb_typeof(payload) <> 'object' then
    raise exception 'payload must be an object';
  end if;
  select exists (
    select 1 from public.atos_leads
    where source = payload->>'source' and external_id = payload->>'external_id'
  ) into was_existing;

  insert into public.atos_leads (source, external_id, project, name, email, phone, message, source_url, metadata)
  values (
    payload->>'source', payload->>'external_id', payload->>'project',
    nullif(payload->>'name',''), nullif(lower(payload->>'email'),''), nullif(payload->>'phone',''),
    coalesce(payload->>'message',''), nullif(payload->>'source_url',''), coalesce(payload->'metadata','{}'::jsonb)
  )
  on conflict (source, external_id) do update set
    last_seen_at = now(),
    metadata = public.atos_leads.metadata || excluded.metadata,
    updated_at = now()
  returning * into lead_row;

  insert into public.atos_lead_actions (lead_id, action, actor_ref, payload)
  values (lead_row.id, case when was_existing then 'duplicate_seen' else 'created' end, 'leads-api', jsonb_build_object('source', lead_row.source));

  insert into public.atos_audit_log (event_type, actor_ref, payload)
  values ('lead.ingested', 'leads-api', jsonb_build_object('lead_id', lead_row.id, 'deduplicated', was_existing, 'project', lead_row.project));

  return jsonb_build_object('id', lead_row.id, 'deduplicated', was_existing);
end;
$$;

create or replace function public.atos_update_lead_status(lead_id uuid, new_status text, actor_ref text)
returns public.atos_leads
language plpgsql
security definer
set search_path = ''
as $$
declare updated public.atos_leads;
begin
  if new_status not in ('new','contacted','qualified','won','lost','spam') then
    raise exception 'invalid status';
  end if;
  update public.atos_leads set status = new_status, updated_at = now() where id = lead_id returning * into updated;
  if updated.id is null then raise exception 'lead not found'; end if;
  insert into public.atos_lead_actions (lead_id, action, actor_ref, payload)
  values (lead_id, 'status_changed', actor_ref, jsonb_build_object('status', new_status));
  insert into public.atos_audit_log (event_type, actor_ref, payload)
  values ('lead.status_changed', actor_ref, jsonb_build_object('lead_id', lead_id, 'status', new_status));
  return updated;
end;
$$;

create or replace function public.atos_claim_lead_deliveries(batch_size integer default 10)
returns setof public.atos_leads
language plpgsql
security definer
set search_path = ''
as $$
begin
  return query
  update public.atos_leads set delivery_state = 'delivering', delivery_attempts = delivery_attempts + 1, updated_at = now()
  where id in (
    select id from public.atos_leads
    where delivery_state in ('pending','failed') and next_delivery_at <= now() and delivery_attempts < 8
    order by received_at
    limit greatest(1, least(batch_size, 50))
    for update skip locked
  )
  returning *;
end;
$$;

revoke all on function public.atos_ingest_lead(jsonb) from public, anon, authenticated;
revoke all on function public.atos_update_lead_status(uuid, text, text) from public, anon, authenticated;
revoke all on function public.atos_claim_lead_deliveries(integer) from public, anon, authenticated;
grant execute on function public.atos_ingest_lead(jsonb) to service_role;
grant execute on function public.atos_update_lead_status(uuid, text, text) to service_role;
grant execute on function public.atos_claim_lead_deliveries(integer) to service_role;

comment on table public.atos_leads is 'Notification envelopes for unified leads; source CRMs remain authoritative.';
comment on table public.atos_messages is 'Only allowlisted professional Telegram chats; excluded personal categories are never inserted.';
