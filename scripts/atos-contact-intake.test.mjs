import test from "node:test";
import assert from "node:assert/strict";
import { privateContactConfigured, contactLead, acceptPrivateContact } from "../lib/alex-os/contact-intake.ts";
const env = { CONTACT_PROVIDER: "alex-os", VERCEL_ENV: "production", ALEX_OS_SUPABASE_URL: "https://example.invalid", ALEX_OS_SUPABASE_PUBLISHABLE_KEY: "test", ALEX_OS_DB_GATEWAY_SECRET: "test", CONTACT_RATE_SECRET: "test", SITE_DATA_KV_REST_API_URL: "https://example.invalid", SITE_DATA_KV_REST_API_TOKEN: "test" };
const input = { name: "Synthetic Example", email: "example@example.invalid", message: "Synthetic test", intent: "A consultation" };
test("explicit production opt-in with private DB and rate limit credentials", () => {
  assert.equal(privateContactConfigured(env), true);
  for (const key of ["CONTACT_PROVIDER", "ALEX_OS_DB_GATEWAY_SECRET", "CONTACT_RATE_SECRET", "SITE_DATA_KV_REST_API_TOKEN"]) assert.equal(privateContactConfigured({...env,[key]:undefined}),false);
  assert.equal(privateContactConfigured({...env,VERCEL_ENV:"preview"}),false);
  assert.equal(privateContactConfigured({...env,CONTACT_PROVIDER:"resend"}),false);
});
test("project routes and one source identity", () => {
  assert.equal(contactLead(input,"ref").project,"personal-consulting");
  assert.equal(contactLead({...input,intent:"A role or contract"},"ref").project,"career");
  assert.equal(contactLead({...input,intent:"A partnership"},"ref").project,"other");
  assert.equal(contactLead(input,"ref").source,"axlindholm-contact");
  assert.equal(contactLead(input,"ref","email-ref").metadata.provider_reference,"email-ref");
});
test("acceptance only after durable save, no external message delivery", async () => {
  let payload;
  const result = await acceptPrivateContact(input,"ref",async value => {payload=value;return {id:"stored",deduplicated:false}});
  assert.equal(payload.external_id,"ref");
  assert.equal(payload.email,input.email);
  assert.deepEqual(result,{accepted:true,reference:"ref",delivery:"private-inbox"});
  await assert.rejects(() => acceptPrivateContact(input,"ref",async()=>{throw new Error("DB unavailable")}));
  await assert.rejects(() => acceptPrivateContact(input,"ref",async()=>({id:"",deduplicated:false})));
});
