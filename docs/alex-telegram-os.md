# Alex Telegram OS

Private, serverless operations module for `axlindholm.nl`. It uses grammY webhook handlers, the existing Vercel project, the existing LINDHOME Supabase project, and the existing Vercel KV/Redis integration. AI is off by default and no paid AI API is present.

## Included modules

- Unified Leads API with HMAC authentication, source allowlist, atomic `(source, external_id)` deduplication, status controls, Telegram forum routing, audit events, exponential retry and CRM-reference fields. Existing CRMs remain authoritative; `atos_leads` is a notification envelope, not another CRM.
- Official Telegram Business Bot update support. Only explicitly allowlisted professional chat IDs are stored. Family, medical and legal categories are blocked again by a sensitive-keyword guard.
- Community Monitor for allowlisted groups/channels only, with deterministic commercial/job/partnership/speaking keyword matching. There is no scraping, userbot, contact harvesting or mass outreach.
- Content OS intake, owner approval, scheduled publishing, retry state and Telegram message IDs. It complements the existing Markdown Editorial OS and never publishes an article file automatically.
- Daily briefing at 10:00 `Europe/Amsterdam`, plus a 15-minute serverless worker for retries, reminders and approved publications.
- Strictly authenticated `/private/telegram-os` dashboard using the existing signed private-session mechanism. The rest of the legacy Private area keeps its existing policy pending a separate owner decision.

## Existing infrastructure audit (2026-12-22)

- GitHub: `maninawild/alex-lindholm-site`, current production source is `origin/main`.
- Vercel: team `alex-ix`, project `alex-lindholm-site`, production domains include `www.axlindholm.nl`; current deployment was READY when checked. The connector did not expose the billing plan name, so this module stays within the documented Hobby limits.
- Supabase organization `InspireXchange.nl`: verified `free`; both free project slots are already used. This module reuses `LINDHOME Platform` and does not create another project.
- Existing CRM tables `lh_contacts` and `lh_inquiries` remain untouched. Relocating Expert integrations should store their existing CRM record ID in lead metadata and not copy the contact record.
- The existing `axlindholm.nl` contact route now dual-writes an idempotent notification envelope after the current email provider accepts the request. Contact delivery still succeeds if Alex OS is temporarily unavailable.
- Existing Redis/KV rate-limit storage and private-session secrets are already connected to Vercel.

Free-plan design envelope: Supabase Free has 500 MB database/project, 5 GB uncached plus 5 GB cached egress and two active free projects. Vercel Hobby documents 1,000,000 function invocations/month; the two schedules use about 2,911 invocations in a 30-day month, before webhook traffic.

## Required protected environment variables

Never paste values into chat or commit them. Configure them as Vercel Sensitive values for Production (and a separate non-production bot for Preview if needed).

| Variable | Purpose |
| --- | --- |
| `ALEX_OS_SUPABASE_URL` | Existing LINDHOME Supabase project URL |
| `ALEX_OS_SUPABASE_PUBLISHABLE_KEY` | Existing project publishable key |
| `ALEX_OS_DB_GATEWAY_SECRET` | Server-only secret; only its SHA-256 digest is stored in the private database schema |
| `ALEX_OS_TELEGRAM_BOT_TOKEN` | Existing or owner-approved Telegram bot token |
| `ALEX_OS_TELEGRAM_WEBHOOK_SECRET` | Telegram `secret_token` header verification |
| `ALEX_OS_TELEGRAM_ADMIN_IDS` | Comma-separated owner/admin Telegram user IDs |
| `ALEX_OS_OWNER_CHAT_ID` | Private briefing/reminder destination |
| `ALEX_OS_LEADS_HQ_CHAT_ID` | Private forum supergroup ID |
| `ALEX_OS_LEADS_TOPIC_IDS` | JSON mapping of the nine project keys to topic IDs |
| `ALEX_OS_ALLOWED_CHAT_IDS` | Only professional communities/business chats the owner approved |
| `ALEX_OS_EXCLUDED_CHAT_IDS` | Family, medical, legal and other excluded chat IDs; exclusion wins |
| `ALEX_OS_SENSITIVE_KEYWORDS` | Optional extra category guard, comma-separated |
| `ALEX_OS_LEAD_SOURCES` | Comma-separated exact API source IDs |
| `ALEX_OS_LEADS_HMAC_SECRET` | Lead request signing secret |
| `ALEX_OS_AUDIT_HMAC_SECRET` | Pseudonymous rate/audit identifiers |
| `CRON_SECRET` | Vercel schedule route authentication |
| `ALEX_OS_AUTOMATION_ENABLED` | Emergency switch; must be exactly `true`, default/off otherwise |
| `ALEX_OS_AI_ENABLED` | Feature flag only; keep `false`. No AI provider is wired |
| `ALEX_OS_PUBLISHING_ENABLED` | Independent publishing switch; unset/false during dry runs. Enable explicitly only after the owner approves channel publishing. |

## Owner-only Telegram activation

1. Confirm whether an existing bot will be used. Creating a new BotFather bot is a new external identity and needs explicit owner approval if none exists.
2. In Telegram, create a **private** supergroup named `Leads HQ`, enable Topics, add the bot as admin with only `Manage Topics` and `Post Messages`. Do not grant member-management rights.
3. Connect the same bot under Telegram Business settings. Restrict its chat scope to dedicated professional folders/chats. Do not select family, health, legal, intimate or unrestricted “all chats” scopes.
4. Create two folders: `ATOS — Business` and `ATOS — Monitor`. Put only approved client/inquiry chats in the first and approved public/commercial communities in the second. Keep `Personal`, `Family`, `Health` and `Legal` outside both.
5. Add the protected variables, apply the included migration, deploy Preview, then run `npm run alex-os:setup-telegram`. Set `ALEX_OS_CREATE_TOPICS=true` only once, while `ALEX_OS_LEADS_TOPIC_IDS` is absent.
6. Test one synthetic lead, one status button, one reminder, one business message and one approved draft. Only after verification set `ALEX_OS_AUTOMATION_ENABLED=true` in Production.

## Leads API contract

`POST /api/alex-os/leads` with JSON. Required headers:

- `X-Alex-Source`: exact allowlisted source ID;
- `X-Alex-Timestamp`: Unix milliseconds (five-minute replay window);
- `X-Alex-Signature`: hex HMAC-SHA256 of `<timestamp>.<raw-json-body>`.

Required body fields are `source`, `external_id`, and `project`. Project is one of `bulgaria`, `inspirexchange`, `crash-test`, `relocating-expert`, `bear-grid`, `bess-energy`, `personal-consulting`, `career`, `other`. Optional fields: `name`, `email`, `phone`, `message`, `source_url`, and an object `metadata`.

## Dry-run publishing test

Run `node --test scripts/alex-os-publishing.test.mjs` to verify default-off publishing, the global kill switch and empty-queue handling without Telegram or database network calls.

## Security and operations

- Webhook authentication: Telegram secret-token header; Leads HMAC with timestamp; Vercel schedule bearer secret.
- Authorization: Telegram inline actions require an admin ID. The dashboard requires a verified signed session with `telegram-os` access.
- Least privilege: all `atos_*` tables have RLS enabled, no anon/authenticated policy, and service-role-only grants.
- Privacy: allowlist first, exclusion list second, keyword category guard third. Message bodies from unapproved/excluded chats are never inserted.
- Reliability: atomic lead upsert, `SKIP LOCKED` delivery claim, bounded exponential backoff, idempotent daily brief and append-only action/audit tables.
- Kill switch: remove/set `ALEX_OS_AUTOMATION_ENABLED=false`; webhooks continue acknowledging updates but do not process content.
- Incident response: disable the Vercel schedules, unset automation, call Telegram `deleteWebhook`, rotate bot/HMAC/service keys, then review `atos_audit_log` and Vercel runtime logs.
- Retention proposal: leads/actions 24 months unless source policy is shorter; professional message excerpts/opportunities 90 days; audit 12 months; failed payload errors 30 days. Implement deletion only after owner approves legal/business retention requirements.

## Known blockers before production

- Telegram bot identity/token, Leads HQ group ID/topic IDs, Business Bot connection and explicit chat allowlists require owner-side Telegram actions.
- Database access uses a server-only gateway header plus RLS; no Supabase service-role key is required by Vercel.
- The current Vercel billing plan name could not be verified without an interactive login. The design is Hobby-safe, but the owner should confirm the displayed plan before enabling production.
- A production Vercel environment variable name appears to contain a live restricted Stripe key. Treat it as exposed: rotate/revoke it in Stripe, then delete the misnamed variable. Do not copy the old key into another field.
