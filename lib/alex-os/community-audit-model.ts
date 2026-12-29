export type CommunityAccess = "not-member" | "limited" | "eligible" | "unknown";
export type CommunityAuditRow = {
  chat_id: string;
  title: string;
  type: "group" | "supergroup" | "channel" | "unknown";
  membership: string;
  access: CommunityAccess;
  retained_7d: number | null;
  sampled: number;
  matched_sample: number;
  high_sample: number;
  kinds: Record<string, number>;
  recommendation: string;
};

const safeGroupId = (id: string) => /^-\d+$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) < 0;
export function permittedCommunityIds(allowed: Iterable<string>, excluded: Iterable<string>) {
  const block = new Set(excluded);
  return [...new Set(allowed)].filter(id => safeGroupId(id) && !block.has(id)).sort();
}
export function communityAccess(type: CommunityAuditRow["type"], membership: string, restrictedMember: boolean, readAllGroups: boolean | null): CommunityAccess {
  if (membership === "left" || membership === "kicked" || (membership === "restricted" && !restrictedMember)) return "not-member";
  if (!["creator","administrator","member","restricted"].includes(membership) || type === "unknown") return "unknown";
  if (type === "channel" || membership === "administrator" || membership === "creator" || readAllGroups === true) return "eligible";
  return readAllGroups === false ? "limited" : "unknown";
}
export function communityRecommendation(access: CommunityAccess, retained: number | null, sampled: number, matched: number, high: number) {
  if (access === "not-member") return "Bot is not a member; cannot monitor. No access change made.";
  if (access === "unknown") return "Access could not be verified; do not infer inactivity.";
  if (access === "limited") return "Telegram privacy mode limits group updates; audit incomplete. No permission change made.";
  if (retained === null) return "Reading eligibility verified, but the history of received records could not be checked.";
  if (retained === 0) return "No retained messages in 7 days; wait for incoming updates. No inactivity conclusion.";
  if (high > 0) return "Keep in priority monitoring; review high-score opportunities.";
  if (matched > 0) return "Keep in normal monitoring; review relevant opportunities in digest.";
  if (sampled > 0) return "No opportunity in the retained sample; keep on watch, not enough evidence to mute.";
  return "Wait for observed messages.";
}
export function summarizeCommunitySample(rows: Array<{ atos_opportunities?: unknown }>) {
  const kinds: Record<string, number> = {};
  let matched = 0, high = 0;
  for (const row of rows) {
    const relation = Array.isArray(row.atos_opportunities) ? row.atos_opportunities : row.atos_opportunities ? [row.atos_opportunities] : [];
    const items = relation.filter((item): item is {kind:string;score:number} => Boolean(item && typeof item === "object" && ["lead","job","partnership","speaking"].includes((item as {kind?:string}).kind ?? "") && typeof (item as {score?:number}).score === "number"));
    if (!items.length) continue;
    matched += 1;
    if (items.some(item => item.score >= 65)) high += 1;
    for (const item of items) kinds[item.kind] = (kinds[item.kind] ?? 0) + 1;
  }
  return { sampled: rows.length, matched_sample: matched, high_sample: high, kinds };
}
