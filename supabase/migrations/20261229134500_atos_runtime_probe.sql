-- Authorized production diagnostic: exercise actual lead ingest and deduplication
-- without ever committing a synthetic lead, action or notification.
create or replace function public.atos_dry_run_lead()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  probe_ref text := 'dry-run:' || gen_random_uuid()::text;
  request_payload jsonb;
  first_receipt jsonb;
  duplicate_receipt jsonb;
  inserted boolean := false;
  deduplicated boolean := false;
begin
  if not public.atos_request_authorized() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  request_payload := jsonb_build_object(
    'source', 'system-dry-run',
    'external_id', probe_ref,
    'project', 'other',
    'message', 'Synthetic rollback-only probe; never deliver.'
  );
  begin
    first_receipt := public.atos_ingest_lead(request_payload);
    duplicate_receipt := public.atos_ingest_lead(request_payload);
    inserted := (first_receipt->>'deduplicated' = 'false')
      and exists (select 1 from public.atos_leads where source = 'system-dry-run' and external_id = probe_ref);
    deduplicated := (duplicate_receipt->>'deduplicated' = 'true')
      and first_receipt->>'id' = duplicate_receipt->>'id';
    -- The exception rolls back every row written in this subtransaction.
    raise exception 'intentional dry run rollback' using errcode = 'ZX001';
  exception when sqlstate 'ZX001' then
    null;
  end;
  return jsonb_build_object(
    'inserted', coalesce(inserted, false),
    'deduplicated', coalesce(deduplicated, false),
    'rolled_back', not exists (select 1 from public.atos_leads where source = 'system-dry-run' and external_id = probe_ref)
  );
end;
$function$;
revoke all on function public.atos_dry_run_lead() from public, anon, authenticated;
grant execute on function public.atos_dry_run_lead() to anon, service_role;
comment on function public.atos_dry_run_lead() is 'Gateway-authenticated synthetic insert/dedupe/rollback. No persistent lead and no Telegram send.';
