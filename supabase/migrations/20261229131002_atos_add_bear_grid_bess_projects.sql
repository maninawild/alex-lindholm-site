-- Additive expansion: preserve all existing project keys and add two distinct business routes.
alter table public.atos_leads
  drop constraint atos_leads_project_check,
  add constraint atos_leads_project_check check (project in (
    'bulgaria','inspirexchange','crash-test','relocating-expert',
    'bear-grid','bess-energy','personal-consulting','career','other'
  ));
