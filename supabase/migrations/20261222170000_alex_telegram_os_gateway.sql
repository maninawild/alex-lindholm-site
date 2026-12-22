create schema if not exists private;

create table if not exists private.atos_settings (
  singleton boolean primary key default true check (singleton),
  gateway_secret_hash bytea not null,
  updated_at timestamptz not null default now()
);

revoke all on schema private from public, anon, authenticated;
revoke all on table private.atos_settings from public, anon, authenticated;

create or replace function public.atos_request_authorized()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from private.atos_settings
    where gateway_secret_hash = extensions.digest(
      coalesce((current_setting('request.headers', true)::jsonb)->>'x-atos-secret', ''),
      'sha256'
    )
  );
$$;

revoke all on function public.atos_request_authorized() from public;
grant execute on function public.atos_request_authorized() to anon;

do $$
declare table_name text;
begin
  foreach table_name in array array[
    'atos_leads', 'atos_lead_actions', 'atos_business_connections', 'atos_messages',
    'atos_opportunities', 'atos_content_sources', 'atos_content_drafts', 'atos_reminders',
    'atos_briefing_runs', 'atos_audit_log'
  ] loop
    execute format('drop policy if exists atos_gateway_access on public.%I', table_name);
    execute format(
      'create policy atos_gateway_access on public.%I for all to anon using (public.atos_request_authorized()) with check (public.atos_request_authorized())',
      table_name
    );
  end loop;
end;
$$;

grant select, insert, update on public.atos_leads, public.atos_business_connections,
  public.atos_messages, public.atos_opportunities, public.atos_content_sources,
  public.atos_content_drafts, public.atos_reminders, public.atos_briefing_runs to anon;
grant select, insert on public.atos_lead_actions, public.atos_audit_log to anon;
grant usage, select on all sequences in schema public to anon;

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
  if not public.atos_request_authorized() then raise exception 'not authorized' using errcode = '42501'; end if;
  if payload is null or jsonb_typeof(payload) <> 'object' then raise exception 'payload must be an object'; end if;
  select exists (select 1 from public.atos_leads where source = payload->>'source' and external_id = payload->>'external_id') into was_existing;
  insert into public.atos_leads (source, external_id, project, name, email, phone, message, source_url, metadata)
  values (payload->>'source', payload->>'external_id', payload->>'project', nullif(payload->>'name',''), nullif(lower(payload->>'email'),''), nullif(payload->>'phone',''), coalesce(payload->>'message',''), nullif(payload->>'source_url',''), coalesce(payload->'metadata','{}'::jsonb))
  on conflict (source, external_id) do update set last_seen_at = now(), metadata = public.atos_leads.metadata || excluded.metadata, updated_at = now()
  returning * into lead_row;
  insert into public.atos_lead_actions (lead_id, action, actor_ref, payload) values (lead_row.id, case when was_existing then 'duplicate_seen' else 'created' end, 'leads-api', jsonb_build_object('source', lead_row.source));
  insert into public.atos_audit_log (event_type, actor_ref, payload) values ('lead.ingested', 'leads-api', jsonb_build_object('lead_id', lead_row.id, 'deduplicated', was_existing, 'project', lead_row.project));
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
  if not public.atos_request_authorized() then raise exception 'not authorized' using errcode = '42501'; end if;
  if new_status not in ('new','contacted','qualified','won','lost','spam') then raise exception 'invalid status'; end if;
  update public.atos_leads set status = new_status, updated_at = now() where id = lead_id returning * into updated;
  if updated.id is null then raise exception 'lead not found'; end if;
  insert into public.atos_lead_actions (lead_id, action, actor_ref, payload) values (lead_id, 'status_changed', actor_ref, jsonb_build_object('status', new_status));
  insert into public.atos_audit_log (event_type, actor_ref, payload) values ('lead.status_changed', actor_ref, jsonb_build_object('lead_id', lead_id, 'status', new_status));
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
  if not public.atos_request_authorized() then raise exception 'not authorized' using errcode = '42501'; end if;
  return query update public.atos_leads set delivery_state = 'delivering', delivery_attempts = delivery_attempts + 1, updated_at = now()
  where id in (select id from public.atos_leads where delivery_state in ('pending','failed') and next_delivery_at <= now() and delivery_attempts < 8 order by received_at limit greatest(1, least(batch_size, 50)) for update skip locked)
  returning *;
end;
$$;

revoke all on function public.atos_ingest_lead(jsonb) from public, authenticated;
revoke all on function public.atos_update_lead_status(uuid, text, text) from public, authenticated;
revoke all on function public.atos_claim_lead_deliveries(integer) from public, authenticated;
grant execute on function public.atos_ingest_lead(jsonb) to anon;
grant execute on function public.atos_update_lead_status(uuid, text, text) to anon;
grant execute on function public.atos_claim_lead_deliveries(integer) to anon;

comment on function public.atos_request_authorized() is 'Server-only gateway check for Alex Telegram OS. The shared secret is never exposed to browsers.';
