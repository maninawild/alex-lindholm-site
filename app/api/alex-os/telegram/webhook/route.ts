import { webhookCallback } from "grammy";
import { alexOsBot } from "@/lib/alex-os/telegram";
import { verifyTelegramSecret } from "@/lib/alex-os/security";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  if (!verifyTelegramSecret(request.headers.get("x-telegram-bot-api-secret-token"))) {
    return new Response("Unauthorized", { status: 401 });
  }
  return webhookCallback(alexOsBot(), "std/http")(request);
}
