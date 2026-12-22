import { createHmac } from "node:crypto";

const secret = process.env.ALEX_OS_LEADS_HMAC_SECRET;
if (!secret) throw new Error("ALEX_OS_LEADS_HMAC_SECRET is not configured.");
const timestamp = String(Date.now());
const body = JSON.stringify({
  source: "example-form",
  external_id: `test-${timestamp}`,
  project: "other",
  name: "Test lead",
  message: "Signed integration check",
  metadata: { test: true },
});
const signature = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
console.log(JSON.stringify({ timestamp, signature, body }, null, 2));
