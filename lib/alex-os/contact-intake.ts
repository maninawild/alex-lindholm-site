import type { LeadInput } from "./types";

type Contact = { name: string; email: string; message: string; intent: string };
type Env = Record<string, string | undefined>;

// The private inbox is an explicit production-only alternative to an email provider.
export function privateContactConfigured(env: Env = process.env) {
  return env.CONTACT_PROVIDER === "alex-os" && env.VERCEL_ENV === "production" &&
    Boolean(env.ALEX_OS_SUPABASE_URL && env.ALEX_OS_SUPABASE_PUBLISHABLE_KEY && env.ALEX_OS_DB_GATEWAY_SECRET &&
      env.CONTACT_RATE_SECRET && ((env.SITE_DATA_KV_REST_API_URL || env.SITE_DATA_KV_REST_API_TOKEN) ? env.SITE_DATA_KV_REST_API_URL && env.SITE_DATA_KV_REST_API_TOKEN : env.KV_REST_API_URL && env.KV_REST_API_TOKEN));
}

export function contactLead(contact: Contact, reference: string, providerReference?: string): LeadInput {
  return {
    source: "axlindholm-contact",
    external_id: reference,
    project: contact.intent === "A consultation" ? "personal-consulting" : contact.intent === "A role or contract" ? "career" : "other",
    name: contact.name,
    email: contact.email,
    message: contact.message,
    metadata: { intent: contact.intent, ...(providerReference ? { provider_reference: providerReference } : { delivery: "private-inbox" }) },
  };
}

export async function acceptPrivateContact(contact: Contact, reference: string, save: (input: LeadInput) => Promise<{ id: string; deduplicated: boolean }>) {
  const result = await save(contactLead(contact, reference));
  if (!result || typeof result.id !== "string" || !result.id) throw new Error("Private intake not confirmed");
  return { accepted: true as const, reference, delivery: "private-inbox" as const };
}
