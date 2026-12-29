import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const worker = readFileSync(new URL("../lib/alex-os/worker.ts", import.meta.url), "utf8");
const start = worker.indexOf("export async function publishDueDrafts(");
const end = worker.indexOf("export async function sendDueReminders(", start);
assert.ok(start >= 0 && end > start, "Publishing function must be present");
const source = worker.slice(start, end).replace(/^export /, "");

function isolatedWorker(automation, publishingFlag) {
  let queries = 0;
  let sends = 0;
  const emptyQuery = {
    select() { return this; },
    not() { return this; },
    in() { return this; },
    lte() { return this; },
    order() { return this; },
    limit() { return Promise.resolve({ data: [], error: null }); },
  };
  const publish = runInNewContext(source + "\n;publishDueDrafts;", {
    process: { env: { ALEX_OS_PUBLISHING_ENABLED: publishingFlag } },
    automationEnabled: () => automation,
    alexOsDb: () => { queries++; return { from: () => emptyQuery }; },
    alexOsBot: () => ({ api: { sendMessage: () => { sends++; throw new Error("No outbound calls allowed in tests"); } } }),
  });
  return { publish, counts: () => ({ queries, sends }) };
}

for (const flag of [undefined, "false", "TRUE", "1"]) {
  test("Publishing does not query or send when flag is " + String(flag), async () => {
    const { publish, counts } = isolatedWorker(true, flag);
    const result = await publish();
    assert.equal(result.disabled, true);
    assert.equal(result.published, 0);
    assert.deepEqual(counts(), { queries: 0, sends: 0 });
  });
}
test("Global kill switch still blocks publishing", async () => {
  const { publish, counts } = isolatedWorker(false, "true");
  assert.equal((await publish()).disabled, true);
  assert.deepEqual(counts(), { queries: 0, sends: 0 });
});
test("Explicit enablement checks approved queue, without sending an empty queue", async () => {
  const { publish, counts } = isolatedWorker(true, "true");
  assert.equal((await publish()).published, 0);
  assert.deepEqual(counts(), { queries: 1, sends: 0 });
});
