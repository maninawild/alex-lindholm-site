import "server-only";

import { Bot, InlineKeyboard } from "grammy";
import { automationEnabled, containsSensitiveCategory, isAllowedProfessionalChat, projectThreads, requireEnv, telegramAdminIds, telegramAdminUsernames } from "./config";
import { alexOsDb, setLeadStatus, writeAudit } from "./db";
import type { AlexOsLead, LeadStatus } from "./types";

let bot: Bot | null = null;

export function alexOsBot() {
  if (bot) return bot;
  bot = new Bot(requireEnv("ALEX_OS_TELEGRAM_BOT_TOKEN"));

  bot.on("business_connection", async (ctx) => {
    const connection = ctx.update.business_connection;
    await alexOsDb().from("atos_business_connections").upsert({
      id: connection.id,
      user_chat_id: connection.user_chat_id,
      telegram_user_id: connection.user.id,
      enabled: connection.is_enabled,
      rights: connection.rights ?? {},
      updated_at: new Date().toISOString(),
    });
    await writeAudit("telegram.business_connection", `telegram:${connection.user.id}`, { enabled: connection.is_enabled });
  });

  bot.on("business_message", async (ctx) => {
    const message = ctx.update.business_message;
    const chatId = String(message.chat.id);
    const body = message.text ?? message.caption ?? "";
    if (!automationEnabled() || !isAllowedProfessionalChat(chatId) || !body || containsSensitiveCategory(body)) return;
    const senderId = message.from?.id;
    const ownerIds = telegramAdminIds();
    await alexOsDb().from("atos_messages").upsert({
      scope: "business",
      external_id: `${message.business_connection_id}:${message.chat.id}:${message.message_id}`,
      chat_id: message.chat.id,
      message_id: message.message_id,
      sender_id: senderId,
      business_connection_id: message.business_connection_id,
      body,
      needs_reply: senderId ? !ownerIds.has(String(senderId)) : false,
      metadata: { chat_type: message.chat.type },
    }, { onConflict: "scope,external_id", ignoreDuplicates: true });
  });

  bot.command("start", async (ctx) => {
    if (!isAdmin(ctx.from)) return;
    await ctx.reply("Alex Telegram OS подключён. Команда /status показывает состояние автоматизации.");
  });

  bot.command("status", async (ctx) => {
    if (!isAdmin(ctx.from)) return;
    await ctx.reply(`Alex Telegram OS\nAutomation: ${automationEnabled() ? "ON" : "OFF"}\nAI: OFF by default`);
  });

  bot.on(["message:text", "channel_post:text"], async (ctx) => {
    const message = ctx.message ?? ctx.channelPost;
    if (!message || !automationEnabled()) return;
    const chatId = String(message.chat.id);
    if (!isAllowedProfessionalChat(chatId) || containsSensitiveCategory(message.text)) return;
    const scope = message.chat.type === "channel" ? "channel" : "community";
    const { data, error } = await alexOsDb().from("atos_messages").upsert({
      scope,
      external_id: `${message.chat.id}:${message.message_id}`,
      chat_id: message.chat.id,
      message_id: message.message_id,
      sender_id: message.from?.id,
      body: message.text,
      needs_reply: false,
      metadata: { title: "title" in message.chat ? message.chat.title : undefined },
    }, { onConflict: "scope,external_id" }).select("id").single();
    if (error || !data) return;
    const match = scoreOpportunity(message.text);
    if (match.score > 0) {
      await alexOsDb().from("atos_opportunities").upsert({ message_id: data.id, ...match }, { onConflict: "message_id" });
    }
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
  const chatId = requireEnv("ALEX_OS_LEADS_HQ_CHAT_ID");
  const threadId = projectThreads()[lead.project];
  const lines = [
    `📥 <b>${escapeHtml(lead.project)}</b>`,
    `<b>${escapeHtml(lead.name || "New lead")}</b>`,
    lead.message ? escapeHtml(lead.message.slice(0, 2500)) : "",
    lead.source_url ? `<a href="${escapeHtml(lead.source_url)}">Source</a>` : "",
    `<code>${escapeHtml(lead.source)} · ${escapeHtml(lead.external_id)}</code>`,
  ].filter(Boolean);
  return alexOsBot().api.sendMessage(chatId, lines.join("\n\n"), {
    parse_mode: "HTML",
    message_thread_id: threadId,
    reply_markup: leadKeyboard(lead.id, lead.status),
    link_preview_options: { is_disabled: true },
  });
}

function scoreOpportunity(text: string) {
  const groups = {
    job: ["hiring", "vacancy", "job", "role", "вакансия", "ищем сотрудника"],
    lead: ["consultant", "advisor", "startup visa", "relocation", "консультац", "релокац"],
    partnership: ["partner", "collaboration", "partnership", "партнер", "сотруднич"],
    speaking: ["speaker", "panel", "conference", "спикер", "конференц"],
  } as const;
  const normalized = text.toLocaleLowerCase();
  for (const [kind, keywords] of Object.entries(groups)) {
    const matched = keywords.filter((keyword) => normalized.includes(keyword));
    if (matched.length) return { kind, score: Math.min(100, 25 + matched.length * 20), matched_keywords: matched };
  }
  return { kind: "other", score: 0, matched_keywords: [] as string[] };
}

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function isAdmin(user: { id: number; username?: string } | undefined) {
  return Boolean(user) && (
    telegramAdminIds().has(String(user!.id)) ||
    Boolean(user!.username && telegramAdminUsernames().has(user!.username.toLocaleLowerCase()))
  );
}
