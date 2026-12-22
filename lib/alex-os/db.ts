import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { requireEnv } from "./config";
import type { LeadInput, LeadStatus } from "./types";

let client: SupabaseClient | null = null;

export function alexOsDb() {
  if (client) return client;
  client = createClient(requireEnv("ALEX_OS_SUPABASE_URL"), requireEnv("ALEX_OS_SUPABASE_PUBLISHABLE_KEY"), {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      headers: {
        "X-Client-Info": "alex-telegram-os/1.0",
        "X-ATOS-Secret": requireEnv("ALEX_OS_DB_GATEWAY_SECRET"),
      },
    },
  });
  return client;
}

export async function ingestLead(input: LeadInput) {
  const { data, error } = await alexOsDb().rpc("atos_ingest_lead", { payload: input });
  if (error) throw error;
  return data as { id: string; deduplicated: boolean };
}

export async function setLeadStatus(leadId: string, status: LeadStatus, actor: string) {
  const { data, error } = await alexOsDb().rpc("atos_update_lead_status", {
    lead_id: leadId,
    new_status: status,
    actor_ref: actor,
  });
  if (error) throw error;
  return data;
}

export async function writeAudit(eventType: string, actor: string, payload: Record<string, unknown> = {}) {
  const { error } = await alexOsDb().from("atos_audit_log").insert({ event_type: eventType, actor_ref: actor, payload });
  if (error) throw error;
}
