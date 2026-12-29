import "server-only";

import { automationEnabled, containsSensitiveCategory, isAllowedProfessionalChat } from "./config";
import { safePreview } from "./triage";
import { alexOsDb, writeAudit } from "./db";
import { alexOsBot, sendLead } from "./telegram";
import type { AlexOsLead } from "./types";
import { runDailyRuntimeProbe } from "./runtime-probe";
import { runCommunityAudit } from "./community-audit";

export async function deliverPendingLeads(batchSize = 10) {
  if (!automationEnabled()) return { processed: 0, disabled: true };
  const { data, error } = await alexOsDb().rpc("atos_claim_lead_deliveries", { batch_size: batchSize });
  if (error) throw error;
  let processed = 0;
  for (const lead of (data ?? []) as AlexOsLead[]) {
    try {
      const sent = await sendLead(lead);
      await alexOsDb().from("atos_leads").update({
        delivery_state: "delivered",
        telegram_chat_id: sent.chat.id,
        telegram_message_id: sent.message_id,
        telegram_thread_id: sent.message_thread_id ?? null,
        last_delivery_error: null,
        updated_at: new Date().toISOString(),
      }).eq("id", lead.id);
      processed += 1;
    } catch (error) {
      const attempts = Number((lead as AlexOsLead & { delivery_attempts?: number }).delivery_attempts ?? 1);
      const delayMinutes = Math.min(360, 2 ** Math.min(attempts, 8));
      await alexOsDb().from("atos_leads").update({
        delivery_state: "failed",
        next_delivery_at: new Date(Date.now() + delayMinutes * 60_000).toISOString(),
        last_delivery_error: error instanceof Error ? error.message.slice(0, 500) : "Unknown delivery error",
        updated_at: new Date().toISOString(),
      }).eq("id", lead.id);
    }
  }
  return { processed, claimed: data?.length ?? 0 };
}

export async function publishDueDrafts(limit = 10) {
  // Publishing is a separate, owner-approved capability. Keep it off during dry runs.
  if (!automationEnabled() || process.env.ALEX_OS_PUBLISHING_ENABLED !== "true") {
    return { published: 0, disabled: true };
  }
  const { data, error } = await alexOsDb().from("atos_content_drafts")
    .select("id,target_chat_id,text,publish_attempts").not("approved_at", "is", null)
    .in("status", ["approved", "scheduled", "failed"])
    .lte("scheduled_at", new Date().toISOString())
    .order("scheduled_at", { ascending: true })
    .limit(limit);
  if (error) throw error;
  let published = 0;
  for (const draft of data ?? []) {
    if (!isAllowedProfessionalChat(draft.target_chat_id) || containsSensitiveCategory(draft.text) || safePreview(draft.text) !== draft.text) continue;
    const claimed = await alexOsDb().from("atos_content_drafts")
      .update({ status: "publishing", publish_attempts: draft.publish_attempts + 1, updated_at: new Date().toISOString() })
      .eq("id", draft.id).in("status", ["approved", "scheduled", "failed"]).select("id").maybeSingle();
    if (!claimed.data) continue;
    try {
      const sent = await alexOsBot().api.sendMessage(draft.target_chat_id, draft.text, { link_preview_options: { is_disabled: true } });
      await alexOsDb().from("atos_content_drafts").update({ status: "published", telegram_message_id: sent.message_id, last_error: null, updated_at: new Date().toISOString() }).eq("id", draft.id);
      await writeAudit("content.published", "scheduler", { draft_id: draft.id, message_id: sent.message_id });
      published += 1;
    } catch (error) {
      await alexOsDb().from("atos_content_drafts").update({
        status: "failed",
        last_error: error instanceof Error ? error.message.slice(0, 500) : "Unknown publishing error",
        scheduled_at: new Date(Date.now() + 30 * 60_000).toISOString(),
        updated_at: new Date().toISOString(),
      }).eq("id", draft.id);
    }
  }
  return { published };
}

export async function sendDueReminders(limit = 20) {
  if (!automationEnabled()) return { sent: 0, disabled: true };
  const { data, error } = await alexOsDb().from("atos_reminders").select("id,chat_id,text,attempts")
    .in("status", ["pending", "failed"]).lte("due_at", new Date().toISOString()).order("due_at").limit(limit);
  if (error) throw error;
  let sentCount = 0;
  for (const reminder of data ?? []) {
    const claimed = await alexOsDb().from("atos_reminders").update({ status: "sending", attempts: reminder.attempts + 1, updated_at: new Date().toISOString() })
      .eq("id", reminder.id).in("status", ["pending", "failed"]).select("id").maybeSingle();
    if (!claimed.data) continue;
    try {
      await alexOsBot().api.sendMessage(reminder.chat_id, `⏰ ${reminder.text}`);
      await alexOsDb().from("atos_reminders").update({ status: "sent", last_error: null, updated_at: new Date().toISOString() }).eq("id", reminder.id);
      sentCount += 1;
    } catch (error) {
      await alexOsDb().from("atos_reminders").update({ status: "failed", last_error: error instanceof Error ? error.message.slice(0, 500) : "Unknown reminder error", updated_at: new Date().toISOString() }).eq("id", reminder.id);
    }
  }
  return { sent: sentCount };
}

export async function runWorker() {
  const [leads, drafts, reminders, probe, communityAudit] = await Promise.all([
    deliverPendingLeads(),
    publishDueDrafts(),
    sendDueReminders(),
    runDailyRuntimeProbe().catch(() => ({ failed: true })),
    runCommunityAudit().catch(() => ({ failed: true })),
  ]);
  return { leads, drafts, reminders, probe, communityAudit };
}
