import { NextResponse } from "next/server";
import { siteStoreCredentials } from "@/lib/site-store";
import { Redis } from "@upstash/redis";
import { createHmac, randomUUID } from "node:crypto";
import { incrementMetric } from "@/lib/metrics/server";
import { parseContactInput } from "@/lib/contact-input";
import { automationEnabled } from "@/lib/alex-os/config";
import { ingestLead } from "@/lib/alex-os/db";
import { deliverPendingLeads } from "@/lib/alex-os/worker";
import { acceptPrivateContact, contactLead, privateContactConfigured } from "@/lib/alex-os/contact-intake";

export async function POST(request: Request) {
  const reply = (error: string, status: number) => NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
  const countActions = request.headers.get("dnt") !== "1" && request.headers.get("sec-gpc") !== "1";
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") || new URL(request.url).host;
  try {
    if (!origin || new URL(origin).host !== host || !["https:", "http:"].includes(new URL(origin).protocol)) return reply("Request not allowed.", 403);
  } catch { return reply("Request not allowed.", 403); }
  if (Number(request.headers.get("content-length") || 0) > 20000) return reply("Message too long.", 413);
  const body = await request.text();
  if (Buffer.byteLength(body) > 20000) return reply("Message too long.", 413);
  let parsed;
  try { parsed = parseContactInput(JSON.parse(body)); } catch { return reply("Check the form fields.", 400); }
  if (!parsed) return reply("Check the form fields.", 400);
  const metricPage = parsed.intent === "Contribution enquiry" ? "other-public" : "home";
  const key = process.env.RESEND_API_KEY, from = process.env.CONTACT_FROM;
  const { url, token } = siteStoreCredentials();
  const salt = process.env.CONTACT_RATE_SECRET;
  const privateInbox = privateContactConfigured();
  const emailProvider = process.env.CONTACT_PROVIDER === "resend" && Boolean(key && from);
  if ((!privateInbox && !emailProvider) || !url || !token || !salt) return reply("Sending is unavailable. Please use WhatsApp or try again later.", 503);
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const bucket = Math.floor(Date.now() / 900000);
    const identifier = createHmac("sha256", salt).update(`${bucket}:${ip}`).digest("hex");
    const redis = new Redis({ url, token });
    const count = await redis.incr(`contact:rate:${identifier}`);
    if (count === 1) await redis.expire(`contact:rate:${identifier}`, 900);
    if (count > 5) return reply("Please wait before sending another message.", 429);
    const id = randomUUID();
    if (privateInbox) {
      // Acknowledge only after a confirmed write. The existing worker handles private notifications.
      const accepted = await acceptPrivateContact(parsed, id, ingestLead);
      if (countActions) await incrementMetric({ event: "contact_inbox_saved", page: metricPage, placement: "contact" }).catch(() => false);
      return NextResponse.json(accepted, { headers: { "Cache-Control": "no-store" } });
    }
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(10000),
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": id },
      body: JSON.stringify({ from, to: ["axlindholm@gmail.com"], reply_to: parsed.email, subject: `Website: ${parsed.intent}`, text: `${parsed.message}\n\nFrom: ${parsed.name}\nReply to: ${parsed.email}\nReference: ${id}` }),
    });
    if (!response.ok) return reply("Sending failed. Please try again or use WhatsApp.", 502);
    const result = await response.json();
    if (typeof result.id !== "string") return reply("Sending could not be confirmed.", 502);
    await ingestLead(contactLead(parsed, id, result.id)).then(async () => {
      if (automationEnabled()) await deliverPendingLeads(1);
    }).catch((error) => console.error("Contact was sent but Alex OS intake failed", error));
    if (countActions) await incrementMetric({ event: "contact_provider_accepted", page: metricPage, placement: "contact" }).catch(() => false);
    return NextResponse.json({ accepted: true, reference: id }, { headers: { "Cache-Control": "no-store" } });
  } catch { return reply("Sending is unavailable. Please email Alex directly.", 503); }
}
