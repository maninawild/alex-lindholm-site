import "server-only";
import { createHash } from "node:crypto";
import { allowedProfessionalChatIds, excludedChatIds, automationEnabled } from "./config";
import { alexOsDb, writeAudit } from "./db";
import { alexOsBot } from "./telegram";
import { safePreview } from "./triage";
import { communityAccess, communityRecommendation, permittedCommunityIds, summarizeCommunitySample, type CommunityAuditRow } from "./community-audit-model";

const EVENT = "runtime.community_audit";
const DAY = 24 * 60 * 60_000;
const MAX_IDS = 200;
const BATCH = 8;
const SAMPLE = 100;

export async function runCommunityAudit() {
  if (!automationEnabled() || process.env.VERCEL_ENV !== "production") return { disabled: true };
  const allowed = allowedProfessionalChatIds();
  const ids = permittedCommunityIds(allowed, excludedChatIds());
  const selected = ids.slice(0, MAX_IDS);
  const fingerprint = createHash("sha256").update(JSON.stringify([allowed.size, ids])).digest("hex");
  const now = new Date();
  const db = alexOsDb();
  const last = await db.from("atos_audit_log").select("created_at,payload")
    .eq("event_type", EVENT).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (last.error) throw last.error;
  const previous = last.data?.payload;
  const recent = previous?.fingerprint === fingerprint &&
    typeof previous.started_at === "string" && now.getTime() - Date.parse(previous.started_at) < DAY;
  const oldRows: CommunityAuditRow[] = recent && Array.isArray(previous.rows)
    ? previous.rows.filter((row: CommunityAuditRow) => row && selected.includes(row.chat_id)).slice(0, selected.length)
    : [];
  if (recent && previous.completed === true && oldRows.length === selected.length) return { skipped: true };
  const done = new Set(oldRows.map(row => row.chat_id));
  const pending = selected.filter(id => !done.has(id)).slice(0, BATCH);
  const api = pending.length ? alexOsBot().api : null;
  const identity = api ? await api.getMe().catch(() => null) : null;
  const readAllGroups = identity ? identity.can_read_all_group_messages === true : null;
  const newRows: CommunityAuditRow[] = [];
  for (let i = 0; i < pending.length; i += 4) {
    const batch = await Promise.all(pending.slice(i, i + 4).map(async (chat_id): Promise<CommunityAuditRow> => {
      // Only already allowlisted negative chat IDs; never private chats, join, change roles or publish.
      const id = Number(chat_id);
      const chat = api ? await api.getChat(id).catch(() => null) : null;
      const type = chat?.type === "group" || chat?.type === "supergroup" || chat?.type === "channel" ? chat.type : "unknown";
      const membership = api && identity && type !== "unknown" ? await api.getChatMember(id, identity.id).catch(() => null) : null;
      const access = communityAccess(type, membership?.status ?? "unknown", membership?.status === "restricted" && membership.is_member, readAllGroups);
      const title = chat && "title" in chat && typeof chat.title === "string" && type !== "unknown" ? safePreview(chat.title).replace(/[\x00-\x1f\x7f]/g," ").slice(0,120) : "Unverified source";
      const retained = await db.from("atos_messages").select("received_at,atos_opportunities(kind,score)", { count: "exact" })
        .eq("chat_id", chat_id).in("scope", ["community","channel"]).gte("received_at", new Date(now.getTime() - 7 * DAY).toISOString())
        .order("received_at", { ascending: false }).limit(SAMPLE);
      const stats = summarizeCommunitySample(retained.error ? [] : retained.data ?? []);
      const count = retained.error ? null : retained.count ?? null;
      return { chat_id, title, type, membership: membership?.status ?? "unknown", access, retained_7d: count, ...stats,
        recommendation: communityRecommendation(access, count, stats.sampled, stats.matched_sample, stats.high_sample) };
    }));
    newRows.push(...batch);
  }
  const rows = [...oldRows, ...newRows];
  const result = {
    fingerprint, started_at: recent ? previous.started_at : now.toISOString(),
    configured: allowed.size, eligible: ids.length, excluded_or_invalid: allowed.size - ids.length,
    overflow: ids.length - selected.length, checked: rows.length, completed: rows.length === selected.length,
    sample_limit: SAMPLE, rows,
    external_messages_sent: 0, permission_changes: 0
  };
  await writeAudit(EVENT, "scheduler", result);
  return { checked: result.checked, eligible: result.eligible, completed: result.completed };
}
