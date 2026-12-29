# Telegram OS — Bear Grid mailbox bridge

2026-12-29. A native Bear Grid website source webhook is not yet configured. The existing website sends confirmed intake receipts to the authorized work mailbox. The mailbox bridge is deliberately independent of the site's SMTP credentials and does not change the Bear Grid website or mail behaviour.

- Source identity: `bear-grid-mail`; fixed project `bear-grid`. Exact Gmail query: `from:office@beargridsolutions.com to:office@beargridsolutions.com subject:"Bear Grid enquiry" -in:trash -in:spam newer_than:7d`.
- Scheduled ChatGPT task **Bear Grid — Leads HQ** (existing allowance, no new paid service); 08:15, 11:15, 14:15, 17:15, 20:15 Amsterdam local time. First scheduled check 2026-12-29 17:15. Registered, not yet observed executing.
- Only a genuine customer enquiry may be imported. Internal QA, irrelevant offers, vendor spam and test messages are excluded. The admin connector invokes `public.atos_register_beargrid_mail(<verified hex Gmail ID>)`. No raw mail text or contact data is copied. The function references the authorized Gmail mailbox and cannot be called by anon, authenticated or service_role.
- The existing 15-minute private notification worker delivers newly accepted lead references. It does not publish to communities or reply to customers. The original email is opened through the authenticated source link.
- Production DB migration version `20261229140422` was applied; transaction tests confirmed insert, duplicate suppression, invalid ID rejection and rollback. The fixture did not leave a lead or send a notification. A direct website receipt inspection found two internal QA messages and one irrelevant vendor solicitation, zero real customer leads; no historical import.
- The separate owner-only delivery fixture was independently delivered to the verified private bot chat on 2026-12-29 14:00:28 UTC. The database row was removed after confirmation; sanitized proof is retained in `atos_audit_log` as `runtime.private_delivery_verified`. Do not count as a real enquiry or as a separate Leads HQ group.

The dashboard reports a registered mail bridge and actual received counts separately, not that any scheduled run or real customer delivery has already happened.
