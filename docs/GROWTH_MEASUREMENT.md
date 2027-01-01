# Growth measurement and contact delivery

Owner approved free, anonymous analytics on 27 November 2026. Vercel pageviews and first-party daily action counters are separate from business outcomes. The live dashboard previously showed demo data because Web Analytics was disabled. Hobby does not include custom events: https://vercel.com/docs/analytics/limits-and-pricing . No paid upgrade is part of this change.

## Anonymous actions

`SITE_METRICS_ENABLED=true` enables the first-party counter. The only client dimensions are an allowlisted action, a bounded page category, and placement. Both EN/RU pages use the same categories. Private/API routes, DNT and GPC opt-outs are excluded. No names, emails, message bodies, raw URLs, IPs, cookies, visitor IDs or unique-person estimates are stored. Browser-provided fields outside the contract are rejected. Same-origin requests retain the browser’s existing host security cookies so Vercel can validate its browser challenge; the collector does not create, read or store analytics cookies. Omitting those existing cookies caused 403 security-checkpoint responses before the application. DNT/GPC still suppress collection.

Counters and contact rate limits use dedicated SITE_DATA_KV_REST_API_URL/TOKEN credentials. The previous alex-private-access integration is uninstalled; its credentials remain untouched for private routes. Legacy KV credentials are a fallback only when neither dedicated setting exists. Daily UTC hashes expire after 63 days. A global daily budget bounds abuse; these counters are useful diagnostics, not audited leads. There is no public read endpoint. Vercel pageview URLs have query strings/fragments stripped; Private paths and DNT/GPC are excluded before sending.

Run `node --env-file=.env.local scripts/report-growth.mjs YYYY-MM-DD YYYY-MM-DD` in a private operator environment. Output contains aggregate counters only. Before the first recorded action, metrics are unknown; a period preceding collection is incomplete. Data is not retroactive. Do not compare these UTC action counts directly to Search Console totals as a conversion rate.

## Owner report

In the existing bot, the owner can request `/growth` in their own private chat. The report uses only `SITE_DATA_KV_REST_API_URL` and `SITE_DATA_KV_REST_API_READ_ONLY_TOKEN`. It reads 28 UTC days including the partial current day. Only allowlisted sums appear. The CLI must also use credentials from one store, even if a legacy integration is present.

Since January 2027, calendar clicks for a paid session and a discovery call have separate counters. The earlier consultation counter included several destinations. A calendar click shows intent. Confirm bookings, payments and business outcomes separately.

## Contact delivery

When the private inbox is configured, the site records `contact_inbox_saved` only after a successful server-side write. In email mode, `contact_provider_accepted` requires a successful provider response with an ID. Neither counter establishes delivery to a person. Both respect opt-outs. A browser cannot submit either event directly. Failure to record a metric does not turn a successful save into a failed submission. Keep the direct contact fallback available.

## Confirmed outcomes

`.editorial/opportunities.json` is private and ignored by Git. Start with unknown coverage, not a fictional zero baseline. Each opportunity uses an anonymous stable `id`, `kind` (hiring/consultation/partnership/speaking), optional receivedAt/conversationCompletedAt/offerReceivedAt dates and an `evidence` reference for each populated date. Keep personal information and source documents out of this file; evidence references point to the owner’s private records. A proposed call is not a completed conversation; a recruiter message is not an offer.

The report deduplicates opportunity IDs and counts only dated, evidence-backed hiring outcomes. Historical totals remain unknown until the owner confirms complete coverage for the reporting period. Consultation, partnership and speaking records are not rolled into hiring outcomes. An empty ledger is not evidence of no enquiries.
