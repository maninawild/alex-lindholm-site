import "server-only";

import { automationEnabled } from "./config";
import { alexOsDb, writeAudit } from "./db";
import { alexOsBot } from "./telegram";

// This diagnostic only reads Telegram state. The DB probe rolls back all lead
// writes before commit; it never invokes delivery or publishing.
export async function runDailyRuntimeProbe() {
  if (!automationEnabled() || process.env.VERCEL_ENV !== "production") return { disabled: true };
  const db = alexOsDb();
  const recent = await db.from("atos_audit_log").select("created_at")
    .eq("event_type", "runtime.probe").gte("created_at", new Date(Date.now() - 24 * 60 * 60_000).toISOString()).limit(1);
  if (recent.error) throw recent.error;
  if (recent.data?.length) return { skipped: true };
  const ownerId = process.env.ALEX_OS_OWNER_CHAT_ID!;
  const destination = process.env.ALEX_OS_LEADS_HQ_CHAT_ID || ownerId;
  const api = alexOsBot().api;
  const [webhook, ownerChat, leadProbe, storedConnection] = await Promise.all([
    api.getWebhookInfo().catch(() => null),
    api.getChat(destination).catch(() => null),
    db.rpc("atos_dry_run_lead"),
    db.from("atos_business_connections").select("id")
      .eq("enabled", true).eq("telegram_user_id", ownerId).order("updated_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (storedConnection.error) throw storedConnection.error;
  const business = storedConnection.data?.id
    ? await api.getBusinessConnection(storedConnection.data.id).catch(() => null)
    : null;
  let webhookMatches = false;
  try {
    const url = new URL(webhook?.url || "");
    webhookMatches = url.protocol === "https:" &&
      ["www.axlindholm.nl", "axlindholm.nl"].includes(url.hostname) &&
      url.pathname === "/api/alex-os/telegram/webhook";
  } catch { /* No usable webhook URL. */ }
  const database = leadProbe.error ? null : leadProbe.data;
  const result = {
    webhook_configured: Boolean(webhook?.url),
    webhook_matches_production: webhookMatches,
    business_updates_enabled: webhook?.allowed_updates ? webhook.allowed_updates.includes("business_message") : null,
    pending_updates: webhook?.pending_update_count ?? null,
    business_enabled: business?.is_enabled === true && String(business.user.id) === ownerId,
    business_can_read: business?.rights?.can_read_messages === true,
    lead_destination_reachable: Boolean(ownerChat && String(ownerChat.id) === destination),
    lead_destination_separate: destination !== ownerId,
    db_inserted: database?.inserted === true,
    db_deduplicated: database?.deduplicated === true,
    db_rolled_back: database?.rolled_back === true,
    external_messages_sent: 0,
  };
  await writeAudit("runtime.probe", "scheduler", result);
  return { checked: true, ...result };
}
