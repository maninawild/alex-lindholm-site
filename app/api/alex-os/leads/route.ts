import { NextResponse } from "next/server";
import { automationEnabled } from "@/lib/alex-os/config";
import { ingestLead } from "@/lib/alex-os/db";
import { parseLeadInput } from "@/lib/alex-os/input";
import { hashIdentifier, leadSourcePolicy, rateLimit, verifySignedRequest } from "@/lib/alex-os/security";
import { deliverPendingLeads } from "@/lib/alex-os/worker";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const reply = (body: object, status: number) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (Number(request.headers.get("content-length") ?? 0) > 25_000) return reply({ error: "Payload too large." }, 413);
  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody) > 25_000) return reply({ error: "Payload too large." }, 413);
  const source = request.headers.get("x-alex-source")?.trim();
  const policy = source ? leadSourcePolicy(source) : null;
  if (!source || !policy) return reply({ error: "Source is not allowed." }, 403);
  if (!verifySignedRequest(rawBody, request.headers.get("x-alex-timestamp"), request.headers.get("x-alex-signature"), policy.secret)) {
    return reply({ error: "Invalid signature." }, 401);
  }
  if (!(await rateLimit(`lead:${hashIdentifier(source)}`, 120, 60))) return reply({ error: "Rate limit exceeded." }, 429);

  let input;
  try { input = parseLeadInput(JSON.parse(rawBody)); } catch { input = null; }
  if (!input || input.source !== source) return reply({ error: "Invalid lead payload." }, 400);
  if (policy.projects && !policy.projects.includes(input.project)) return reply({ error: "Project is not allowed for this source." }, 403);

  try {
    const result = await ingestLead(input);
    if (automationEnabled()) await deliverPendingLeads(3).catch(() => undefined);
    return reply({ accepted: true, ...result }, result.deduplicated ? 200 : 202);
  } catch (error) {
    console.error("Alex OS lead ingest failed", error);
    return reply({ error: "Lead could not be accepted." }, 503);
  }
}
