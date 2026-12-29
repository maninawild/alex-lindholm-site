import "server-only";

import { automationEnabled, requireEnv } from "./config";
import { alexOsDb, writeAudit } from "./db";
import { alexOsBot } from "./telegram";
import { safePreview, triageMessage } from "./triage";

function actionLine(row: { chat_id: number; message_id: number; metadata: Record<string, string>; body: string }) {
  const label = safePreview(row.metadata?.sender_name || row.metadata?.title || "Telegram")
    .slice(0, 60).replace(/[<>&]/g, "").replace(/\s+/g, " ");
  const chat = String(row.chat_id);
  const url = chat.startsWith("-100") ? `https://t.me/c/${chat.slice(4)}/${row.message_id}` :
    row.chat_id > 0 ? `tg://user?id=${chat}` : "";
  const title = url ? `<a href="${url}">${label}</a>` : label;
  return `• ${title} — ${triageMessage(row.body).nextStep}`;
}

export async function sendDailyBriefing() {
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  if (!automationEnabled()) return { disabled: true, date };
  const existing = await alexOsDb().from("atos_briefing_runs").select("status").eq("briefing_date", date).maybeSingle();
  if (existing.data?.status === "sent") return { duplicate: true, date };
  await alexOsDb().from("atos_briefing_runs").upsert({ briefing_date: date, status: "sending", updated_at: new Date().toISOString() });
  const since = new Date(Date.now() - 24 * 60 * 60_000).toISOString();
  const [leads, messages, opportunities, drafts] = await Promise.all([
    alexOsDb().from("atos_leads").select("id,project,status", { count: "exact" }).gte("received_at", since),
    alexOsDb().from("atos_messages").select("chat_id,message_id,metadata,body", { count: "exact" }).eq("needs_reply", true).is("replied_at", null).order("metadata->>priority", { ascending: true }).order("received_at").limit(5),
    alexOsDb().from("atos_opportunities").select("kind,score,source:atos_messages!inner(chat_id,message_id,metadata,body,scope)", { count: "exact" }).neq("source.scope","business").eq("status", "new").gte("created_at", since).order("score", { ascending: false }).limit(5),
    alexOsDb().from("atos_content_drafts").select("id,status", { count: "exact" }).in("status", ["draft", "approved", "scheduled", "failed"]),
  ]);
  for (const result of [leads, messages, opportunities, drafts]) if (result.error) throw result.error;
  const byProject = new Map<string, number>();
  for (const lead of leads.data ?? []) byProject.set(lead.project, (byProject.get(lead.project) ?? 0) + 1);
  const text = [
    `☀️ <b>Рабочая сводка · ${date}</b>`,
    `<b>Новые заявки за сутки:</b> ${leads.count ?? 0}${byProject.size ? ` (${[...byProject].map(([key, value]) => `${key}: ${value}`).join(", ")})` : ""}`,
    `<b>Ждут ответа:</b> ${messages.count ?? 0}`,
    ...(messages.data ?? []).map(actionLine),
    `<b>Возможности в группах и каналах за сутки:</b> ${opportunities.count ?? 0}`,
    ...(opportunities.data ?? []).flatMap(item => item.source).filter(Boolean).map(actionLine),
    `<b>В очереди публикаций:</b> ${drafts.count ?? 0}`,
    '<a href="https://www.axlindholm.nl/private/telegram-os">Открыть заявки и черновики</a>',
  ].join("\n");
  try {
    const ownerChatId = process.env.ALEX_OS_OWNER_CHAT_ID || await activeOwnerChatId();
    const sent = await alexOsBot().api.sendMessage(ownerChatId, text, { parse_mode: "HTML", link_preview_options: { is_disabled: true } });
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
