"use server";

import { revalidatePath } from "next/cache";
import { getPrivateAdminSession } from "@/lib/private-access/session";
import { alexOsDb, setLeadStatus, writeAudit } from "@/lib/alex-os/db";
import type { LeadStatus } from "@/lib/alex-os/types";

async function requireAdmin() {
  const session = await getPrivateAdminSession("telegram-os");
  if (!session) throw new Error("Admin session required.");
  return session;
}

export async function updateLeadStatusAction(formData: FormData) {
  const session = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as LeadStatus;
  if (!/^[0-9a-f-]{36}$/.test(id) || !["new", "contacted", "qualified", "won", "lost", "spam"].includes(status)) throw new Error("Invalid lead update.");
  await setLeadStatus(id, status, `admin:${session.codeId}`);
  revalidatePath("/private/telegram-os");
}

export async function createReminderAction(formData: FormData) {
  const session = await requireAdmin();
  const text = String(formData.get("text") ?? "").trim();
  const due = String(formData.get("due_at") ?? "");
  const chatId = process.env.ALEX_OS_OWNER_CHAT_ID;
  const dueAt = new Date(due);
  if (!chatId || !text || text.length > 2000 || Number.isNaN(dueAt.getTime())) throw new Error("Invalid reminder.");
  const { error } = await alexOsDb().from("atos_reminders").insert({ chat_id: chatId, text, due_at: dueAt.toISOString() });
  if (error) throw error;
  await writeAudit("reminder.created", `admin:${session.codeId}`);
  revalidatePath("/private/telegram-os");
}

export async function createDraftAction(formData: FormData) {
  const session = await requireAdmin();
  const text = String(formData.get("text") ?? "").trim();
  const targetChatId = String(formData.get("target_chat_id") ?? "").trim();
  const scheduled = String(formData.get("scheduled_at") ?? "").trim();
  const scheduledAt = scheduled ? new Date(scheduled) : null;
  if (!/^-?\d{5,20}$/.test(targetChatId) || !text || text.length > 10000 || (scheduledAt && Number.isNaN(scheduledAt.getTime()))) throw new Error("Invalid content draft.");
  const { error } = await alexOsDb().from("atos_content_drafts").insert({
    target_chat_id: targetChatId,
    text,
    scheduled_at: scheduledAt?.toISOString() ?? null,
    status: "draft",
  });
  if (error) throw error;
  await writeAudit("content.draft_created", `admin:${session.codeId}`);
  revalidatePath("/private/telegram-os");
}

export async function approveDraftAction(formData: FormData) {
  const session = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/.test(id)) throw new Error("Invalid draft.");
  const existing = await alexOsDb().from("atos_content_drafts").select("scheduled_at").eq("id", id).eq("status", "draft").maybeSingle();
  if (existing.error || !existing.data) throw existing.error ?? new Error("Draft not found.");
  const { error } = await alexOsDb().from("atos_content_drafts").update({
    status: "scheduled",
    scheduled_at: existing.data.scheduled_at ?? new Date().toISOString(),
    approved_by: session.codeId,
    approved_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }).eq("id", id).eq("status", "draft");
  if (error) throw error;
  await writeAudit("content.approved", `admin:${session.codeId}`, { draft_id: id });
  revalidatePath("/private/telegram-os");
}
