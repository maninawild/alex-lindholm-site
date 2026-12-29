import test from "node:test";
import assert from "node:assert/strict";
import { triageMessage, projectFor, shouldNotifyImmediately } from "../lib/alex-os/triage.ts";
test("synthetic commercial enquiries route to each project", () => {
  const cases=[
    ["Ищу модульный дом для участка в Болгарии, есть предложения?","bulgaria"],
    ["Looking for a prefab house near Varna. Who can help?","bulgaria"],
    ["Ik zoek een installateur voor een thuisbatterij in Rotterdam.","bess-energy"],
    ["We need a battery energy storage system for our warehouse.","bess-energy"],
    ["Looking for a startup visa facilitator in the Netherlands","inspirexchange"],
    ["Нужна помощь с релокацией в Нидерланды","relocating-expert"],
    ["Can you quote a consulting session?","personal-consulting"],
    ["We need a Bear Grid solution for our warehouse.","bear-grid"],
    ["Looking for a Crash Test audit for our startup.","crash-test"]
  ];
  for (const [text,project] of cases) { assert.equal(triageMessage(text).kind,"lead",text); assert.equal(projectFor(text),project,text); }
});
test("generic price discussion and informational topic are not leads",()=>{
  for (const text of ["The price and cost of oil changed yesterday.","Battery energy storage is a hot industry topic.","New price guide for modular houses released yesterday.","Why did the price and cost of oil increase?","How much does oil cost?"]) {
    assert.equal(triageMessage(text).kind,"other",text);
    assert.equal(shouldNotifyImmediately(triageMessage(text)),false,text);
  }
});
test("job, partnership, speaking and routine acknowledgement stay separate",()=>{
  assert.equal(triageMessage("We're hiring a remote venture partner.").kind,"job");
  assert.equal(triageMessage("Ищем партнёра для пилотного проекта.").kind,"partnership");
  assert.equal(triageMessage("Looking for a podcast guest on venture investing.").kind,"speaking");
  assert.equal(triageMessage("Спасибо!").needsReply,false);
});
test("clear Dutch enquiry receives only a draft in Dutch",()=>{
  const result=triageMessage("Ik zoek een installateur voor een thuisbatterij in Rotterdam.");
  assert.match(result.suggestedReply,/Bedankt/);
  assert.equal(result.priority,"high");
});
