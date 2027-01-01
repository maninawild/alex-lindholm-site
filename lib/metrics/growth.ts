import { Redis } from "@upstash/redis";

const day = 86400000;
const labels = {
  consultation_click: "Страница консультации или старый общий счётчик",
  booking_paid_click: "Календарь платной сессии",
  booking_intro_click: "Календарь знакомства",
  hiring_entry_click: "Профиль для работодателей",
  hiring_contact_click: "Контакт или WhatsApp",
  contact_submit_error: "Ошибки формы",
  contact_inbox_saved: "Обращения, записанные в личный ящик",
  contact_provider_accepted: "Принято почтовым сервисом",
};

export function canReadGrowth(chatType: string, chatId: number, senderId?: number) {
  return chatType === "private" && senderId === chatId &&
    String(chatId) === process.env.ALEX_OS_OWNER_CHAT_ID;
}

export function growthSummary(rows: (Record<string, unknown> | null)[], first: string, last: string) {
  const entries = rows.flatMap(row => Object.entries(row ?? {}));
  // Render only known, aggregated counts. Never include arbitrary KV fields in a reply.
  const lines = Object.entries(labels).flatMap(([event, label]) => {
    let count = 0, articles = 0;
    for (const [key, value] of entries) {
      const [action, page] = key.split(":");
      const n = Number(value);
      if (action !== event || !Number.isSafeInteger(n) || n <= 0) continue;
      count += n;
      if (page === "article" || page === "visa-guide") articles += n;
    }
    return count ? [`${label} — ${count}${articles ? `, из статей ${articles}` : ""}`] : [];
  });
  return [
    `axlindholm.nl · ${first} – ${last} UTC`,
    ...(lines.length ? lines : ["Нет записанных действий за период."]),
    "Переходы в календарь не подтверждают запись или оплату. Ссылки на календарь учитываются отдельно с момента обновления счётчиков.",
  ].join("\n");
}

// Read in the runtime where the dedicated, non-exportable credentials are available.
export async function readGrowth() {
  const url = process.env.SITE_DATA_KV_REST_API_URL;
  const token = process.env.SITE_DATA_KV_REST_API_READ_ONLY_TOKEN;
  if (!url || !token) return "Не настроено чтение статистики сайта.";
  const redis = new Redis({ url, token, retry: false });
  const now = Date.now();
  const dates = Array.from({ length: 28 }, (_, i) => new Date(now - (27 - i) * day).toISOString().slice(0, 10));
  const pipeline = redis.pipeline();
  for (const date of dates) pipeline.hgetall(`site-metrics:v1:${date}`);
  const rows = await pipeline.exec<(Record<string, unknown> | null)[]>();
  return growthSummary(rows, dates[0], dates[27]);
}
