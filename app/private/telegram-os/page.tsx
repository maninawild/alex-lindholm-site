import type { Metadata } from "next";
import { PrivateAccessGate } from "@/components/private/private-access-gate";
import { aiEnabled, automationEnabled, allowedProfessionalChatIds, excludedChatIds } from "@/lib/alex-os/config";
import { alexOsDb } from "@/lib/alex-os/db";
import { managedLeadSourceStatuses } from "@/lib/alex-os/security";
import { permittedCommunityIds, type CommunityAuditRow } from "@/lib/alex-os/community-audit-model";
import { privateContactConfigured } from "@/lib/alex-os/contact-intake";
import { alexOsBot } from "@/lib/alex-os/telegram";
import { getPrivateAdminSession } from "@/lib/private-access/session";
import { approveDraftAction, createDraftAction, createReminderAction, updateLeadStatusAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Alex Telegram OS", robots: { index: false, follow: false } };

export default async function AlexTelegramOsPage() {
  const session = await getPrivateAdminSession("telegram-os");
  if (!session) return <PrivateAccessGate pageSlug="telegram-os" returnPath="/private/telegram-os" />;

  let data: Awaited<ReturnType<typeof loadDashboard>> | null = null;
  let configurationError = "";
  const permittedIds = permittedCommunityIds(allowedProfessionalChatIds(), excludedChatIds());
  try { data = await loadDashboard(); } catch (error) { configurationError = error instanceof Error ? error.message : "Backend unavailable"; }
  const card = "rounded-sm border border-ink/10 bg-white p-5 shadow-quiet";
  const input = "mt-2 min-h-11 w-full rounded-md border border-ink/15 bg-white px-3 text-sm text-ink";

  return (
    <main className="min-h-screen bg-paper px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 border-b border-ink/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-copper">Private operations</p>
            <h1 className="mt-3 font-serif text-5xl font-medium tracking-[-0.04em]">Alex Telegram OS</h1>
          </div>
          <div className="flex gap-2 text-xs font-semibold">
            <span className={`rounded-full px-3 py-2 ${automationEnabled() ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-900"}`}>Automation {automationEnabled() ? "ON" : "OFF"}</span>
            <span className={`rounded-full px-3 py-2 ${aiEnabled() ? "bg-red-100 text-red-800" : "bg-blue-50 text-graphite"}`}>AI {aiEnabled() ? "ON" : "OFF"}</span>
          </div>
        </div>

        {configurationError ? <div className="mt-8 rounded-md border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">Backend is not configured: {configurationError}</div> : null}
        {data ? <>
          <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="New leads (24h)" value={data.metrics.leads} />
            <Metric label="Unanswered" value={data.metrics.unanswered} />
            <Metric label="Opportunities" value={data.metrics.opportunities} />
            <Metric label="Content queue" value={data.metrics.drafts} />
          </section>

          <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Active Business connections" value={data.connectionCount} />
            <Metric label="Received Telegram messages" value={data.messageCount} />
            <Metric label="Permitted community chats" value={permittedIds.length} />
            <Metric label="Successful briefings" value={data.briefingCount} />
          </section>
          <div className="mt-4 rounded-md border border-ink/10 bg-white p-4 text-sm">
            <p><b>Telegram webhook:</b> {data.webhook ? (data.webhook.configured ? "Configured" : "Not configured") : "Unable to verify"} · pending {data.webhook?.pending ?? "unknown"}</p>
            <p className="mt-2"><b>Leads delivery:</b> {process.env.ALEX_OS_LEADS_HQ_CHAT_ID ? "Separate Leads HQ chat" : "Private owner chat"}. <b>Publishing:</b> {process.env.ALEX_OS_PUBLISHING_ENABLED === "true" ? "ON" : "OFF"}.</p>
            <p className="mt-2 text-graphite/65">Business connection receives new messages in permitted private chats only. It does not import subscriptions or historic messages. No incoming activity is not proof of an empty inbox.</p>
          </div>
          <section className={`mt-6 ${card}`}>
            <h2 className="text-xl font-semibold">Runtime verification</h2>
            {data.probe ? <>
              <p className="mt-2 text-sm text-graphite/65">Last automatic check: {new Date(data.probe.created_at).toLocaleString("en-GB", { timeZone: "Europe/Amsterdam" })}</p>
              <ul className="mt-3 space-y-2 text-sm">
                <li>Webhook matches production: {data.probe.payload?.webhook_matches_production === true ? "Verified" : "Not verified"}</li>
                <li>Business connection enabled + read allowed: {data.probe.payload?.business_enabled === true && data.probe.payload?.business_can_read === true ? "Verified" : "Not verified"}</li>
                <li>Lead destination readable: {data.probe.payload?.lead_destination_reachable === true ? "Verified (read-only)" : "Not verified"}</li>
                <li>Database insert, duplicate suppression, rollback: {data.probe.payload?.db_inserted === true && data.probe.payload?.db_deduplicated === true && data.probe.payload?.db_rolled_back === true ? "Verified" : "Not verified"}</li>
              </ul>
              <p className="mt-2 text-xs text-graphite/65">The daily check sends no messages and leaves no synthetic leads. It does not prove access to account subscriptions.</p>
            </> : <p className="mt-3 text-sm text-graphite/65">Awaiting first automatic runtime check.</p>}
            {data.privateDelivery ? <p className="mt-4 text-sm text-graphite/75"><b>Owner-only delivery test:</b> Telegram confirmed private delivery on {new Date(typeof data.privateDelivery.payload?.delivered_at === "string" ? data.privateDelivery.payload.delivered_at : data.privateDelivery.created_at).toLocaleString("en-GB", { timeZone: "Europe/Amsterdam" })}. The synthetic lead was removed. This is not a separate Leads HQ or a real customer enquiry.</p> : null}
          </section>
          <section className={`mt-6 ${card}`}>
            <h2 className="text-xl font-semibold">Lead source readiness</h2>
            <div className="mt-4 divide-y divide-ink/10">
              {data.sources.map((item) => <div key={item.source} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div><p className="font-semibold">{item.source}</p><p className="text-graphite/65">{item.projects.join(", ")}</p></div>
                <span className="text-graphite/75">{!item.configured ? "Not configured" : item.received === null ? "Configured · receipt check unavailable" : item.received > 0 ? `Received: ${item.received}` : "Configured · awaiting first receipt"}</span>
              </div>)}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 py-3 text-sm"><div><p className="font-semibold">bear-grid-mail</p><p className="text-graphite/65">bear-grid · verified website mail receipts only</p></div><span className="text-graphite/75">{data.bearGridBridge ? `Registered · received: ${data.bearGridMailCount ?? "unknown"}` : "Not registered"}</span></div>
            <p className="mt-2 text-xs text-graphite/65">Configured means a source credential or private intake is set. Registered mail bridge means a scheduled connector was created, not proof of its latest execution. None of these alone proves end-to-end customer delivery.</p>
          </section>
          <section className={`mt-6 ${card}`}>
            <h2 className="text-xl font-semibold">Authorized community audit</h2>
            <p className="mt-2 text-sm text-graphite/65">Only explicitly permitted groups and channels. Business account subscriptions and historical messages are not available through the bot.</p>
            {permittedIds.length === 0 ? <p className="mt-3 text-sm text-amber-900">No communities approved for monitoring. No account audit has occurred.</p> : null}
            {data.communityAudit ? <p className="mt-2 text-xs text-graphite/65">Last automatic audit: {new Date(data.communityAudit.created_at).toLocaleString("en-GB", { timeZone: "Europe/Amsterdam" })}. {data.communityAudit.payload?.external_messages_sent === 0 ? "Read-only; no messages sent." : ""}</p> : <p className="mt-3 text-sm text-graphite/65">Awaiting first automatic check.</p>}
            {permittedIds.length > 0 && data.communityAudit ? <div className="mt-4 divide-y divide-ink/10">
              {(Array.isArray(data.communityAudit.payload?.rows) ? data.communityAudit.payload.rows as CommunityAuditRow[] : []).filter(row => permittedIds.includes(row.chat_id)).map(row => <article key={row.chat_id} className="py-3 text-sm">
                <p className="font-semibold">{row.title} · {row.type}</p>
                <p className="mt-1 text-graphite/70">Bot membership: {row.membership} · update eligibility: {row.access}</p>
                <p className="mt-1 text-graphite/70">Retained messages (7d): {row.retained_7d ?? "unknown"} · matching opportunities: {row.matched_sample} of {row.sampled} sampled · high score: {row.high_sample}</p>
                {Object.keys(row.kinds ?? {}).length ? <p className="mt-1 text-graphite/65">{Object.entries(row.kinds).map(([kind,count]) => `${kind}: ${count}`).join(" · ")}</p> : null}
                <p className="mt-1">{row.recommendation}</p>
              </article>)}
              <p className="pt-3 text-xs text-graphite/65">Checks run in batches. Retained records omit some nonmatching group messages; they are not total channel traffic. No automatic muting, joining or posting.</p>
            </div> : null}
          </section>
          <section className={`mt-6 ${card}`}>
            <h2 className="text-xl font-semibold">Priority inbox</h2>
            <div className="mt-4 space-y-3">
              {data.inbox.map((item) => <article key={item.id} className="border-b border-ink/10 pb-3 text-sm">
                <p className="font-semibold">{item.metadata?.priority === "high" ? "🔴 " : ""}{item.metadata?.sender_name || "Telegram"} · {item.metadata?.priority || "normal"}</p>
                <p className="mt-1 whitespace-pre-wrap text-graphite/70">{item.body.slice(0, 240)}</p>
                <p className="mt-2"><b>Next:</b> {item.metadata?.next_step || "Review message"}</p>
                {item.metadata?.suggested_reply ? <p className="mt-1 text-graphite/65"><b>Suggested reply:</b> {item.metadata.suggested_reply}</p> : null}
              </article>)}
              {!data.inbox.length ? <p className="text-sm text-graphite/55">No received messages awaiting a reply.</p> : null}
            </div>
          </section>
          <section className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
            <div className={card}>
              <h2 className="text-xl font-semibold">Unified Leads Hub</h2>
              <div className="mt-5 space-y-4">
                {data.leads.map((lead) => <article key={lead.id} className="rounded-md border border-ink/10 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div><p className="font-semibold">{lead.name || "Unnamed lead"}</p><p className="mt-1 text-xs text-graphite/55">{lead.project} · {lead.source} · {new Date(lead.received_at).toLocaleString("en-GB")}</p></div>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold">{lead.status}</span>
                  </div>
                  {lead.email || lead.phone ? <p className="mt-2 break-all text-sm text-graphite/75">{[lead.email, lead.phone].filter(Boolean).join(" · ")}</p> : null}
                  {lead.message ? <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-graphite/75">{lead.message}</p> : null}
                  {lead.source_url && /^https?:\/\//i.test(lead.source_url) ? <a href={lead.source_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-semibold text-electric underline">Open original lead</a> : null}
                  <form action={updateLeadStatusAction} className="mt-4 flex flex-wrap gap-2">
                    <input type="hidden" name="id" value={lead.id} />
                    <select name="status" defaultValue={lead.status} className="min-h-10 rounded-md border border-ink/15 px-3 text-sm">
                      {["new", "contacted", "qualified", "won", "lost", "spam"].map((status) => <option key={status}>{status}</option>)}
                    </select>
                    <button className="min-h-10 rounded-md bg-ink px-4 text-sm font-semibold text-white">Update</button>
                  </form>
                </article>)}
                {!data.leads.length ? <p className="text-sm text-graphite/55">No leads yet.</p> : null}
              </div>
            </div>

            <div className="space-y-6">
              <form action={createReminderAction} className={card}>
                <h2 className="text-xl font-semibold">New reminder</h2>
                <label className="mt-4 block text-sm font-semibold">Text<textarea name="text" required maxLength={2000} className={`${input} min-h-24 py-3`} /></label>
                <label className="mt-4 block text-sm font-semibold">Due (Amsterdam local time)<input name="due_at" type="datetime-local" required className={input} /></label>
                <button className="mt-4 min-h-11 rounded-md bg-electric px-4 text-sm font-semibold text-white">Save reminder</button>
              </form>
              <div className={card}><h2 className="text-xl font-semibold">Community opportunities</h2><ul className="mt-4 space-y-3 text-sm">{data.opportunities.map((item) => <li key={item.id} className="border-b border-ink/10 pb-3"><b>{item.kind}</b> · score {item.score}<p className="mt-1 line-clamp-3 text-graphite/65">{item.atos_messages?.[0]?.body}</p></li>)}</ul>{!data.opportunities.length ? <p className="mt-4 text-sm text-graphite/55">No matching opportunities.</p> : null}</div>
            </div>
          </section>

          <section className="mt-10 grid gap-6 lg:grid-cols-2">
            <form action={createDraftAction} className={card}>
              <h2 className="text-xl font-semibold">Content OS draft</h2>
              <label className="mt-4 block text-sm font-semibold">Target Telegram chat/channel ID<input name="target_chat_id" required className={input} /></label>
              <label className="mt-4 block text-sm font-semibold">Draft<textarea name="text" required maxLength={10000} className={`${input} min-h-44 py-3`} /></label>
              <label className="mt-4 block text-sm font-semibold">Optional publish time<input name="scheduled_at" type="datetime-local" className={input} /></label>
              <button className="mt-4 min-h-11 rounded-md bg-ink px-4 text-sm font-semibold text-white">Save for approval</button>
            </form>
            <div className={card}><h2 className="text-xl font-semibold">Approval queue</h2><div className="mt-4 space-y-4">{data.drafts.map((draft) => <article key={draft.id} className="rounded-md border border-ink/10 p-4"><p className="whitespace-pre-wrap text-sm leading-6">{draft.text}</p><p className="mt-2 text-xs text-graphite/50">{draft.status} · target {draft.target_chat_id}</p>{draft.status === "draft" ? <form action={approveDraftAction} className="mt-3"><input type="hidden" name="id" value={draft.id} /><button className="min-h-10 rounded-md bg-green-700 px-4 text-sm font-semibold text-white">Approve & queue</button></form> : null}</article>)}</div>{!data.drafts.length ? <p className="mt-4 text-sm text-graphite/55">No drafts.</p> : null}</div>
          </section>
        </> : null}
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return <div className="rounded-sm border border-ink/10 bg-white p-5"><p className="text-xs font-semibold uppercase tracking-[0.12em] text-graphite/50">{label}</p><p className="mt-3 text-4xl font-semibold">{value}</p></div>;
}

async function loadDashboard() {
  const since = new Date(Date.now() - 24 * 60 * 60_000).toISOString();
  const [leads, leadCount, unanswered, opportunities, opportunityCount, drafts, draftCount, connections, messageCount, briefings, inbox, webhook, probe, sources, privateDelivery, bearGridBridge, bearGridMailCount, communityAudit] = await Promise.all([
    alexOsDb().from("atos_leads").select("id,name,email,phone,message,project,source,status,received_at,source_url").order("received_at", { ascending: false }).limit(50),
    alexOsDb().from("atos_leads").select("id", { count: "exact", head: true }).gte("received_at", since),
    alexOsDb().from("atos_messages").select("id", { count: "exact", head: true }).eq("needs_reply", true).is("replied_at", null),
    alexOsDb().from("atos_opportunities").select("id,kind,score,atos_messages(body)").eq("status", "new").order("score", { ascending: false }).limit(20),
    alexOsDb().from("atos_opportunities").select("id", { count: "exact", head: true }).eq("status", "new"),
    alexOsDb().from("atos_content_drafts").select("id,target_chat_id,text,status,scheduled_at").in("status", ["draft", "approved", "scheduled", "failed"]).order("created_at", { ascending: false }).limit(30),
    alexOsDb().from("atos_content_drafts").select("id", { count: "exact", head: true }).in("status", ["draft", "approved", "scheduled", "failed"]),
    alexOsDb().from("atos_business_connections").select("id", { count: "exact", head: true }).eq("enabled", true),
    alexOsDb().from("atos_messages").select("id", { count: "exact", head: true }),
    alexOsDb().from("atos_briefing_runs").select("briefing_date", { count: "exact", head: true }).eq("status", "sent"),
    alexOsDb().from("atos_messages").select("id,metadata,body").eq("needs_reply", true).is("replied_at", null).order("metadata->>priority", { ascending: true }).order("received_at").limit(15),
    Promise.resolve().then(() => alexOsBot().api.getWebhookInfo()).then(info => ({ configured: Boolean(info.url), pending: info.pending_update_count })).catch(() => null),
    alexOsDb().from("atos_audit_log").select("created_at,payload").eq("event_type", "runtime.probe").order("created_at", { ascending: false }).limit(1).maybeSingle(),
    Promise.all([...managedLeadSourceStatuses(), { source: "axlindholm-contact", projects: ["personal-consulting", "career", "other"] as readonly string[], configured: privateContactConfigured() || (process.env.CONTACT_PROVIDER === "resend" && Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_FROM)) }].map(async item => {
      const result = await alexOsDb().from("atos_leads").select("id", { count: "exact", head: true }).eq("source", item.source);
      return { ...item, received: result.error ? null : result.count ?? 0 };
    })),
    alexOsDb().from("atos_audit_log").select("created_at,payload").eq("event_type", "runtime.private_delivery_verified").order("created_at", { ascending: false }).limit(1).maybeSingle(),
    alexOsDb().from("atos_audit_log").select("created_at").eq("event_type", "runtime.beargrid_mail_bridge_registered").order("created_at", { ascending: false }).limit(1).maybeSingle(),
    alexOsDb().from("atos_leads").select("id", { count: "exact", head: true }).eq("source", "bear-grid-mail"),
    alexOsDb().from("atos_audit_log").select("created_at,payload").eq("event_type", "runtime.community_audit").order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  for (const result of [leads, leadCount, unanswered, opportunities, opportunityCount, drafts, draftCount, connections, messageCount, briefings, inbox]) if (result.error) throw result.error;
  return { communityAudit: communityAudit.error ? null : communityAudit.data, privateDelivery: privateDelivery.error ? null : privateDelivery.data, bearGridBridge: bearGridBridge.error ? null : bearGridBridge.data, bearGridMailCount: bearGridMailCount.error ? null : bearGridMailCount.count ?? 0, probe: probe.error ? null : probe.data, sources, connectionCount: connections.count ?? 0, messageCount: messageCount.count ?? 0, briefingCount: briefings.count ?? 0, inbox: inbox.data ?? [], webhook, leads: leads.data ?? [], opportunities: opportunities.data ?? [], drafts: drafts.data ?? [], metrics: { leads: leadCount.count ?? 0, unanswered: unanswered.count ?? 0, opportunities: opportunityCount.count ?? 0, drafts: draftCount.count ?? 0 } };
}
