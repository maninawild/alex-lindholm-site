import "server-only";

import { Bot, InlineKeyboard, type ApiClientOptions } from "grammy";
import { telegramFetch } from "./telegram-fetch";
import { canReadGrowth, readGrowth } from "../metrics/growth";
import { automationEnabled, containsSensitiveCategory, allowedProfessionalChatIds, excludedChatIds, isAllowedProfessionalChat, isBusinessChatAllowed, projectThreads, requireEnv, telegramAdminIds, telegramAdminUsernames } from "./config";
import { alexOsDb, ingestLead, setLeadStatus, writeAudit } from "./db";
import { triageMessage, projectFor, safePreview, shouldNotifyImmediately } from "./triage";
import type { AlexOsLead, LeadStatus } from "./types";
import { permittedCommunityIds, type CommunityAuditRow } from "./community-audit-model";

let bot: Bot | null = null;

export function alexOsBot() {
  if (bot) return bot;
  // grammY defaults to node-fetch v2, which calls deprecated url.parse.
  // Its Node typings still name that implementation. The client only reads Response.json().
  bot = new Bot(requireEnv("ALEX_OS_TELEGRAM_BOT_TOKEN"), {
    client: { fetch: telegramFetch as unknown as ApiClientOptions["fetch"] },
  });

  bot.on("business_connection", async (ctx) => {
    const connection = ctx.update.business_connection;
    if (!isAdmin(connection.user) || connection.user.id !== connection.user_chat_id) return;
    const { error } = await alexOsDb().from("atos_business_connections").upsert({
      id: connection.id,
      user_chat_id: connection.user_chat_id,
      telegram_user_id: connection.user.id,
      enabled: connection.is_enabled,
      rights: connection.rights ?? {},
      updated_at: new Date().toISOString(),
    });
    if (error) throw error;
    await writeAudit("telegram.business_connection", `telegram:${connection.user.id}`, { enabled: connection.is_enabled });
    if (connection.is_enabled) {
      await ctx.api.sendMessage(connection.user_chat_id, automationEnabled() ? "✅ Подключено. Отслеживаю новые сообщения в выбранных чатах." : "Подключено. Автоматизация выключена.").catch(() => undefined);
    }
  });

  bot.on("business_message", async (ctx) => {
    const message = ctx.update.business_message;
    const chatId = String(message.chat.id);
    const body = message.text ?? message.caption ?? "";
    if (!automationEnabled() || !isBusinessChatAllowed(chatId) || !body || containsSensitiveCategory(body)) return;
    const senderId = message.from?.id;
    const connection = await alexOsDb().from("atos_business_connections")
      .select("telegram_user_id,user_chat_id,enabled")
      .eq("id", message.business_connection_id)
      .maybeSingle();
    if (connection.error) throw connection.error;
    if (!connection.data?.enabled || String(connection.data.telegram_user_id) !== process.env.ALEX_OS_OWNER_CHAT_ID) return;
    const outgoing = senderId === connection.data.telegram_user_id;

    if (outgoing) {
      await alexOsDb().from("atos_messages").update({
        needs_reply: false,
        replied_at: new Date().toISOString(),
      }).eq("business_connection_id", message.business_connection_id).eq("chat_id", message.chat.id).lt("message_id", message.message_id).eq("needs_reply", true).is("replied_at", null).throwOnError();
      return;
    }

    const triage = triageMessage(body);
    const inserted = await alexOsDb().from("atos_messages").upsert({
      scope: "business",
      external_id: `${message.business_connection_id}:${message.chat.id}:${message.message_id}`,
      chat_id: message.chat.id,
      message_id: message.message_id,
      sender_id: senderId,
      business_connection_id: message.business_connection_id,
      body: safePreview(body),
      needs_reply: !outgoing && triage.needsReply,
      metadata: {
        chat_type: message.chat.type,
        direction: outgoing ? "outgoing" : "incoming",
        sender_name: senderName(message.from),
        priority: triage.priority,
        next_step: triage.nextStep,
        suggested_reply: triage.suggestedReply,
      },
    }, { onConflict: "scope,external_id", ignoreDuplicates: true }).select("id").maybeSingle();

    if (inserted.error) throw inserted.error;
    if (triage.kind === "lead" && triage.needsReply) {
      await ingestLead({ source: "telegram", external_id: `${chatId}:${message.message_id}`, project: projectFor(body), message: safePreview(body), metadata: { chat_id: chatId } });
    }
    if (!inserted.data) return;
    if (triage.score > 0) {
      await alexOsDb().from("atos_opportunities").upsert({
        message_id: inserted.data.id,
        kind: triage.kind,
        score: triage.score,
        matched_keywords: triage.matchedKeywords,
      }, { onConflict: "message_id" });
    }
    if (shouldNotifyImmediately(triage)) {
      await sendTriageAlert(connection.data.user_chat_id, inserted.data.id, senderName(message.from), safePreview(body), triage);
    }
  });

  bot.command("start", async (ctx) => {
    if (ctx.chat.type !== "private" || !isAdmin(ctx.from)) return;
    await ctx.reply("Alex Telegram OS подключён. Команда /status показывает состояние автоматизации.");
  });

  bot.command("growth", async (ctx) => {
    if (!canReadGrowth(ctx.chat.type, ctx.chat.id, ctx.from?.id)) return;
    const summary = await readGrowth().catch(() => "Статистика сайта временно недоступна.");
    await ctx.reply(summary, { protect_content: true, link_preview_options: { is_disabled: true } });
  });

  bot.command("status", async (ctx) => {
    if (ctx.chat.type !== "private" || !isAdmin(ctx.from)) return;
    await writeAudit("telegram.owner_status", `telegram:${ctx.chat.id}`);
    const [connections, unanswered, opportunities, messages, webhook] = await Promise.all([
      alexOsDb().from("atos_business_connections").select("id", { count: "exact", head: true }).eq("enabled", true),
      alexOsDb().from("atos_messages").select("id", { count: "exact", head: true }).eq("needs_reply", true).is("replied_at", null),
      alexOsDb().from("atos_opportunities").select("id", { count: "exact", head: true }).eq("status", "new"),
      alexOsDb().from("atos_messages").select("id", { count: "exact", head: true }),
      ctx.api.getWebhookInfo().catch(() => null),
    ]);
    for (const result of [connections, unanswered, opportunities, messages]) if (result.error) throw result.error;
    await ctx.reply([
      "Alex Telegram OS",
      `Automation: ${automationEnabled() ? "ON" : "OFF"}`,
      `Business connection: ${(connections.count ?? 0) > 0 ? "YES" : "NO"}`,
      `Webhook: ${webhook ? (webhook.url ? "configured" : "not configured") : "unknown"} · pending: ${webhook?.pending_update_count ?? "unknown"}`,
      `Received messages: ${messages.count ?? 0}`,
      `Community monitoring: ${permittedCommunityIds(allowedProfessionalChatIds(), excludedChatIds()).length} permitted chats`,
      `Leads HQ: ${process.env.ALEX_OS_LEADS_HQ_CHAT_ID ? "separate chat" : "private owner chat"}`,
      `Publishing: ${process.env.ALEX_OS_PUBLISHING_ENABLED === "true" ? "ON" : "OFF"}`,
      "Business connection does not provide account subscriptions or historical messages.",
      `Needs reply: ${unanswered.count ?? 0}`,
      `Opportunities: ${opportunities.count ?? 0}`,
      "Paid AI API: OFF",
    ].join("\n"));
  });

  bot.command("audit", async (ctx) => {
    if (ctx.chat.type !== "private" || !isAdmin(ctx.from) || String(ctx.chat.id) !== process.env.ALEX_OS_OWNER_CHAT_ID) return;
    const ids = permittedCommunityIds(allowedProfessionalChatIds(), excludedChatIds());
    const audit = await alexOsDb().from("atos_audit_log").select("created_at,payload")
      .eq("event_type","runtime.community_audit").order("created_at",{ ascending: false }).limit(1).maybeSingle();
    if (audit.error) {
      await ctx.reply("Аудит пока недоступен. Отсутствие результата не означает отсутствие сообщений.");
      return;
    }
    const rows = (Array.isArray(audit.data?.payload?.rows) ? audit.data.payload.rows as CommunityAuditRow[] : [])
      .filter(row => ids.includes(row.chat_id)).sort((a,b) => b.high_sample - a.high_sample || b.matched_sample - a.matched_sample);
    const labels = { eligible: "чтение возможно", limited: "ограниченные обновления", "not-member": "бот не участник", unknown: "доступ не подтверждён" };
    await ctx.reply([
      "Аудит разрешённых сообществ",
      `Разрешено: ${ids.length} · проверено: ${rows.length}`,
      ...(ids.length === 0 ? ["Нет разрешённых источников. Подписки личного аккаунта и история не импортированы."] : []),
      ...rows.slice(0,8).map(row => `• ${safePreview(row.title).slice(0,70)}: ${labels[row.access] ?? "не проверено"}; совпадений ${row.matched_sample}/${row.sampled} в выборке`),
      "Отсутствие данных не означает низкую ценность сообщества. Ничего не публикую.",
      "Полный отчёт: https://www.axlindholm.nl/private/telegram-os",
    ].join("\n"));
  });

  bot.command("today", async (ctx) => {
    if (ctx.chat.type !== "private" || !isAdmin(ctx.from)) return;
    const [unanswered, opportunities] = await Promise.all([
      alexOsDb().from("atos_messages").select("metadata,body,chat_id,message_id", { count: "exact" }).eq("needs_reply", true).is("replied_at", null).order("metadata->>priority", { ascending: true }).order("received_at").limit(5),
      alexOsDb().from("atos_opportunities").select("kind,score").eq("status", "new").order("score", { ascending: false }).limit(5),
    ]);
    for (const result of [unanswered, opportunities]) if (result.error) throw result.error;
    await ctx.reply([
      "📋 Сегодня",
      `Требуют ответа: ${unanswered.count ?? 0}`,
      ...(unanswered.data ?? []).map((item) => {
        const name = safePreview(item.metadata?.sender_name ?? "Telegram").slice(0, 60);
        const action = triageMessage(item.body).nextStep;
        return `• ${item.metadata?.priority === "high" ? "🔴 " : ""}${name}: ${action}\n${safePreview(item.body).replace(/\s+/g, " ").slice(0, 120)}`;
      }),
      `Возможности: ${opportunities.data?.length ?? 0}`,
      ...(opportunities.data ?? []).map((item) => `• ${item.kind} · ${item.score}`),
    ].join("\n"));
  });

  bot.on(["message:text", "channel_post:text", "message:caption", "channel_post:caption"], async (ctx) => {
    const message = ctx.message ?? ctx.channelPost;
    if (!message || !automationEnabled()) return;
    const chatId = String(message.chat.id);
    const body = message.text ?? message.caption;
    if (!body || message.chat.type === "private" || !isAllowedProfessionalChat(chatId) || containsSensitiveCategory(body)) return;
    const match = triageMessage(body);
    if (message.chat.type !== "channel" && (match.kind === "other" || String(message.from?.id) === process.env.ALEX_OS_OWNER_CHAT_ID)) return;
    const scope = message.chat.type === "channel" ? "channel" : "community";
    const { data, error } = await alexOsDb().from("atos_messages").upsert({
      scope,
      external_id: `${message.chat.id}:${message.message_id}`,
      chat_id: message.chat.id,
      message_id: message.message_id,
      sender_id: message.from?.id,
      body: safePreview(body),
      needs_reply: false,
      metadata: { title: "title" in message.chat ? message.chat.title : undefined },
    }, { onConflict: "scope,external_id" }).select("id").single();
    if (error) throw error;
    if (match.kind !== "other" && match.score > 0) {
      const opportunity = await alexOsDb().from("atos_opportunities").upsert({
        message_id: data.id,
        kind: match.kind,
        score: match.score,
        matched_keywords: match.matchedKeywords,
      }, { onConflict: "message_id", ignoreDuplicates: true }).select("id").maybeSingle();
      if (opportunity.error) throw opportunity.error;
      if (opportunity.data && scope === "community" && shouldNotifyImmediately(match)) {
        const link = chatId.startsWith("-100") ? `https://t.me/c/${chatId.slice(4)}/${message.message_id}` : "";
        await sendTriageAlert(Number(requireEnv("ALEX_OS_OWNER_CHAT_ID")), data.id, message.chat.title, safePreview(body) + "\n" + link, match);
      }
    }
  });

  bot.callbackQuery(/^triage:([0-9a-f-]{36}):(done|remind)$/, async (ctx) => {
    if (!isAdmin(ctx.from)) {
      await ctx.answerCallbackQuery({ text: "Not authorized", show_alert: true });
      return;
    }
    const [, messageId, action] = ctx.match;
    if (action === "done") {
      await alexOsDb().from("atos_messages").update({ needs_reply: false, replied_at: new Date().toISOString() }).eq("id", messageId);
      await alexOsDb().from("atos_opportunities").update({ status: "actioned", updated_at: new Date().toISOString() }).eq("message_id", messageId);
      await ctx.answerCallbackQuery({ text: "Закрыто" });
      await ctx.editMessageReplyMarkup({ reply_markup: new InlineKeyboard().text("✓ Закрыто", "noop") }).catch(() => undefined);
      return;
    }
    await alexOsDb().from("atos_reminders").insert({
      chat_id: ctx.from.id,
      text: "Проверить сообщение, отложенное из Alex Telegram OS.",
      due_at: new Date(Date.now() + 24 * 60 * 60_000).toISOString(),
    });
    await ctx.answerCallbackQuery({ text: "Напомню через 24 часа" });
  });

  bot.callbackQuery(/^lead:([0-9a-f-]{36}):(new|contacted|qualified|won|lost|spam)$/, async (ctx) => {
    if (!isAdmin(ctx.from)) {
      await ctx.answerCallbackQuery({ text: "Not authorized", show_alert: true });
      return;
    }
    const [, leadId, status] = ctx.match;
    await setLeadStatus(leadId, status as LeadStatus, `telegram:${ctx.from.id}`);
    await ctx.answerCallbackQuery({ text: `Status: ${status}` });
    await ctx.editMessageReplyMarkup({ reply_markup: leadKeyboard(leadId, status as LeadStatus) }).catch(() => undefined);
  });

  bot.catch((error) => console.error("Alex OS Telegram handler failed", error.error));
  return bot;
}

export function leadKeyboard(leadId: string, active: LeadStatus = "new") {
  const keyboard = new InlineKeyboard();
  const statuses: LeadStatus[] = ["new", "contacted", "qualified", "won", "lost", "spam"];
  statuses.forEach((status, index) => {
    keyboard.text(`${status === active ? "✓ " : ""}${status}`, `lead:${leadId}:${status}`);
    if (index === 2) keyboard.row();
  });
  return keyboard;
}

export async function sendLead(lead: AlexOsLead) {
  const chatId = process.env.ALEX_OS_LEADS_HQ_CHAT_ID || requireEnv("ALEX_OS_OWNER_CHAT_ID");
  const threadId = projectThreads()[lead.project];
  const lines = [
    `📥 <b>${escapeHtml(lead.project)}</b>`,
    containsSensitiveCategory(lead.message ?? "") ? "Проверьте заявку в закрытой панели." : escapeHtml(safePreview(lead.message ?? "").slice(0, 900)),
    '<a href="https://www.axlindholm.nl/private/telegram-os">Открыть заявки</a>',
  ].filter(Boolean);
  return alexOsBot().api.sendMessage(chatId, lines.join("\n\n"), {
    parse_mode: "HTML",
    message_thread_id: threadId,
    reply_markup: leadKeyboard(lead.id, lead.status),
    link_preview_options: { is_disabled: true },
  });
}

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function senderName(user: { first_name: string; last_name?: string; username?: string } | undefined) {
  if (!user) return "Unknown sender";
  return [user.first_name, user.last_name].filter(Boolean).join(" ") || (user.username ? `@${user.username}` : "Telegram user");
}

async function sendTriageAlert(
  ownerChatId: number,
  storedMessageId: string,
  from: string,
  body: string,
  triage: ReturnType<typeof triageMessage>,
) {
  const icon = triage.priority === "high" ? "🔴" : "🟡";
  const text = [
    `${icon} <b>Требует внимания</b>`,
    `<b>От:</b> ${escapeHtml(from)}`,
    `<b>Тип:</b> ${escapeHtml(triage.kind)} · ${triage.score}`,
    `<b>Сообщение:</b> ${escapeHtml(body.slice(0, 900))}`,
    `<b>Следующий шаг:</b> ${escapeHtml(triage.nextStep)}`,
    triage.suggestedReply ? `<b>Черновик:</b> ${escapeHtml(triage.suggestedReply)}` : "",
  ].filter(Boolean).join("\n\n");
  const keyboard = new InlineKeyboard()
    .text("✅ Сделано", `triage:${storedMessageId}:done`)
    .text("⏰ Через 24ч", `triage:${storedMessageId}:remind`);
  await alexOsBot().api.sendMessage(ownerChatId, text, { parse_mode: "HTML", reply_markup: keyboard, link_preview_options: { is_disabled: true } });
}

function isAdmin(user: { id: number; username?: string } | undefined) {
  if (process.env.ALEX_OS_OWNER_CHAT_ID) return String(user?.id) === process.env.ALEX_OS_OWNER_CHAT_ID;
  return Boolean(user) && (
    telegramAdminIds().has(String(user!.id)) ||
    Boolean(user!.username && telegramAdminUsernames().has(user!.username.toLocaleLowerCase()))
  );
}
