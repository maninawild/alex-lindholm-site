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

const managedLeadSources = {
  "inspirexchange-crm": { key: "ALEX_OS_SOURCE_IX_SECRET", projects: ["inspirexchange", "crash-test"] },
  "lindhome": { key: "ALEX_OS_SOURCE_LINDHOME_SECRET", projects: ["bulgaria"] },
  "relocating-expert": { key: "ALEX_OS_SOURCE_RELOCATION_SECRET", projects: ["relocating-expert"] },
  "bear-grid": { key: "ALEX_OS_SOURCE_BEAR_GRID_SECRET", projects: ["bear-grid"] },
  "bess-energy": { key: "ALEX_OS_SOURCE_BESS_SECRET", projects: ["bess-energy"] },
  "personal-site": { key: "ALEX_OS_SOURCE_PERSONAL_SECRET", projects: ["personal-consulting"] },
} as const;

// Owner-facing readiness metadata; never expose keys or their values.
export function managedLeadSourceStatuses() {
  return Object.entries(managedLeadSources).map(([source, config]) => ({
    source, projects: config.projects as readonly string[], configured: Boolean(process.env[config.key]),
  }));
}

// A managed source must use its own key and can only submit its permitted projects.
export function leadSourcePolicy(source: string) {
  if (Object.prototype.hasOwnProperty.call(managedLeadSources, source)) {
    const policy = managedLeadSources[source as keyof typeof managedLeadSources];
    const secret = process.env[policy.key];
    return secret ? { secret, projects: policy.projects as readonly string[] } : null;
  }
  const enabled = (process.env.ALEX_OS_LEAD_SOURCES ?? "").split(",").map(value => value.trim()).filter(Boolean);
  const secret = process.env.ALEX_OS_LEADS_HMAC_SECRET;
  return secret && enabled.includes(source) ? { secret, projects: null } : null;
}

export function verifySignedRequest(rawBody: string, timestamp: string | null, signature: string | null, secret = process.env.ALEX_OS_LEADS_HMAC_SECRET) {
  if (!secret || !timestamp || !signature || !/^\d{10,13}$/.test(timestamp)) return false;
  const millis = timestamp.length === 10 ? Number(timestamp) * 1000 : Number(timestamp);
  if (!Number.isFinite(millis) || Math.abs(Date.now() - millis) > 5 * 60_000) return false;
  const expected = createHmac("sha256", secret)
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
