create function public.atos_register_beargrid_mail(message_ref text)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  new_id uuid;
begin
  if current_user <> 'postgres' then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if message_ref is null or message_ref !~ '^[0-9a-f]{12,40}$' then
    raise exception 'invalid Gmail message reference' using errcode = '22023';
  end if;
  insert into public.atos_leads(source,external_id,project,message,source_url,metadata)
  values ('bear-grid-mail',message_ref,'bear-grid','Новая заявка Bear Grid с сайта. Откройте оригинальное письмо в рабочем ящике.',
    'https://mail.google.com/mail/u/?authuser=office%40beargridsolutions.com#all/' || message_ref,
    jsonb_build_object('channel','website-receipt','reference_only',true))
  on conflict (source,external_id) do nothing
  returning id into new_id;
  if new_id is null then
    return jsonb_build_object('accepted',true,'deduplicated',true);
  end if;
  insert into public.atos_lead_actions(lead_id,action,actor_ref,payload)
  values (new_id,'created','bear-grid-mail-bridge',jsonb_build_object('source','bear-grid-mail'));
  insert into public.atos_audit_log(event_type,actor_ref,payload)
  values ('lead.ingested','bear-grid-mail-bridge',jsonb_build_object('lead_id',new_id,'project','bear-grid','deduplicated',false));
  return jsonb_build_object('accepted',true,'deduplicated',false,'id',new_id);
end;
$function$;
revoke all on function public.atos_register_beargrid_mail(text) from public, anon, authenticated, service_role;
comment on function public.atos_register_beargrid_mail(text) is 'Admin-only reference import of a verified Bear Grid website enquiry receipt. No recipient data or raw email content is copied.';
