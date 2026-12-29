const token = process.env.ALEX_OS_TELEGRAM_BOT_TOKEN;
const baseUrl = process.env.ALEX_OS_PUBLIC_URL || "https://www.axlindholm.nl";
const webhookSecret = process.env.ALEX_OS_TELEGRAM_WEBHOOK_SECRET;
const chatId = process.env.ALEX_OS_LEADS_HQ_CHAT_ID;
if (!token || !webhookSecret) throw new Error("Configure the bot token and webhook secret in a protected local environment first.");

const call = async (method, body) => {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!result.ok) throw new Error(`${method} failed: ${result.description || response.status}`);
  return result.result;
};

await call("setWebhook", {
  url: `${baseUrl.replace(/\/$/, "")}/api/alex-os/telegram/webhook`,
  secret_token: webhookSecret,
  max_connections: 20,
  allowed_updates: ["message", "channel_post", "callback_query", "business_connection", "business_message", "edited_business_message", "deleted_business_messages"],
});

console.log("Telegram webhook configured.");

if (process.env.ALEX_OS_CREATE_TOPICS === "true") {
  if (!chatId) throw new Error("ALEX_OS_LEADS_HQ_CHAT_ID is required to create topics.");
  if (process.env.ALEX_OS_LEADS_TOPIC_IDS) throw new Error("Topic mapping already exists; refusing to create possible duplicates.");
  const topics = [
    ["bulgaria", "Bulgaria"],
    ["inspirexchange", "InspireXchange"],
    ["crash-test", "Crash Test"],
    ["relocating-expert", "Relocating Expert"],
    ["bear-grid", "Bear Grid Solutions"],
    ["bess-energy", "BESS & Energy"],
    ["personal-consulting", "Personal Consulting"],
    ["career", "Career"],
    ["other", "Other"],
  ];
  const mapping = {};
  for (const [key, name] of topics) {
    const topic = await call("createForumTopic", { chat_id: chatId, name });
    mapping[key] = topic.message_thread_id;
  }
  console.log("Created topic mapping (store it as protected ALEX_OS_LEADS_TOPIC_IDS):");
  console.log(JSON.stringify(mapping));
}
