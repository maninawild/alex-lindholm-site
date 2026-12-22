import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { Redis } from "@upstash/redis";
import { requireEnv } from "./config";
import { siteStoreCredentials } from "@/lib/site-store";

function safeTextEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function verifySignedRequest(rawBody: string, timestamp: string | null, signature: string | null) {
  if (!timestamp || !signature || !/^\d{10,13}$/.test(timestamp)) return false;
  const millis = timestamp.length === 10 ? Number(timestamp) * 1000 : Number(timestamp);
  if (!Number.isFinite(millis) || Math.abs(Date.now() - millis) > 5 * 60_000) return false;
  const expected = createHmac("sha256", requireEnv("ALEX_OS_LEADS_HMAC_SECRET"))
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");
  return safeTextEqual(expected, signature.replace(/^sha256=/, ""));
}

export function verifyTelegramSecret(value: string | null) {
  if (!value) return false;
  return safeTextEqual(requireEnv("ALEX_OS_TELEGRAM_WEBHOOK_SECRET"), value);
}

export function verifyCron(request: Request) {
  const expected = `Bearer ${requireEnv("CRON_SECRET")}`;
  return safeTextEqual(expected, request.headers.get("authorization") ?? "");
}

export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  const { url, token } = siteStoreCredentials();
  if (!url || !token) throw new Error("Existing rate-limit store is not configured.");
  const redis = new Redis({ url, token });
  const count = await redis.incr(`atos:rate:${key}`);
  if (count === 1) await redis.expire(`atos:rate:${key}`, windowSeconds);
  return count <= limit;
}

export function hashIdentifier(value: string) {
  return createHmac("sha256", requireEnv("ALEX_OS_AUDIT_HMAC_SECRET"))
    .update(value)
    .digest("hex");
}
