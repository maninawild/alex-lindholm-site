import "server-only";

import { automationEnabled, requireEnv } from "./config";
import { alexOsDb, writeAudit } from "./db";
import { alexOsBot } from "./telegram";

export async function sendDailyBriefing() {
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  if (!automationEnabled()) return { disabled: true, date };
  const existing = await alexOsDb().from("atos_briefing_runs").select("status").eq("briefing_date", date).maybeSingle();
  if (existing.data?.status === "sent") return { duplicate: true, date };
  await alexOsDb().from("atos_briefing_runs").upsert({ briefing_date: date, status: "sending", updated_at: new Date().toISOString() });
  const since = new Date(Date.now() - 24 * 60 * 60_000).toISOString();
  const [leads, messages, opportunities, drafts] = await Promise.all([
    alexOsDb().from("atos_leads").select("id,project,status", { count: "exact" }).gte("received_at", since),
    alexOsDb().from("atos_messages").select("id", { count: "exact", head: true }).eq("needs_reply", true).is("replied_at", null),
    alexOsDb().from("atos_opportunities").select("id,kind,score", { count: "exact" }).eq("status", "new").order("score", { ascending: false }).limit(5),
    alexOsDb().from("atos_content_drafts").select("id,status", { count: "exact" }).in("status", ["draft", "approved", "scheduled", "failed"]),
  ]);
  const byProject = new Map<string, number>();
  for (const lead of leads.data ?? []) byProject.set(lead.project, (byProject.get(lead.project) ?? 0) + 1);
  const text = [
    `☀️ <b>Daily briefing · ${date}</b>`,
    `<b>New leads:</b> ${leads.count ?? 0}${byProject.size ? ` (${[...byProject].map(([key, value]) => `${key}: ${value}`).join(", ")})` : ""}`,
    `<b>Unanswered business messages:</b> ${messages.count ?? 0}`,
    `<b>New opportunities:</b> ${opportunities.count ?? 0}${opportunities.data?.length ? ` · top: ${opportunities.data.map((item) => `${item.kind} ${item.score}`).join(", ")}` : ""}`,
    `<b>Content queue:</b> ${drafts.count ?? 0}`,
    "Paid AI API: OFF · local rules: ON",
  ].join("\n");
  try {
    const ownerChatId = process.env.ALEX_OS_OWNER_CHAT_ID || await activeOwnerChatId();
    const sent = await alexOsBot().api.sendMessage(ownerChatId, text, { parse_mode: "HTML" });
    const summary = { new_leads: leads.count ?? 0, unanswered: messages.count ?? 0, opportunities: opportunities.count ?? 0, drafts: drafts.count ?? 0 };
    await alexOsDb().from("atos_briefing_runs").update({ status: "sent", telegram_message_id: sent.message_id, summary, updated_at: new Date().toISOString() }).eq("briefing_date", date);
    await writeAudit("briefing.sent", "scheduler", { date, ...summary });
    return { sent: true, date, summary };
  } catch (error) {
    await alexOsDb().from("atos_briefing_runs").update({ status: "failed", last_error: error instanceof Error ? error.message.slice(0, 500) : "Unknown error", updated_at: new Date().toISOString() }).eq("briefing_date", date);
    throw error;
  }
}

async function activeOwnerChatId() {
  const { data, error } = await alexOsDb().from("atos_business_connections")
    .select("user_chat_id")
    .eq("enabled", true)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data?.user_chat_id) return requireEnv("ALEX_OS_OWNER_CHAT_ID");
  return data.user_chat_id;
}
