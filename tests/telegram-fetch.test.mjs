import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { Bot } from "grammy";
import { telegramFetch } from "../lib/alex-os/telegram-fetch.ts";

test("grammY uses native fetch with its polyfilled signal and handles API errors", async () => {
  const server = createServer((req, res) => {
    res.setHeader("Content-Type","application/json");
    const ok = req.url.endsWith("/getMe");
    res.end(JSON.stringify(ok ? {ok,result:{id:123,is_bot:true,first_name:"Local",username:"test"}}
      : {ok,error_code:400,description:"fixture"}));
  }).listen(0, "127.0.0.1");
  try {
    await once(server,"listening");
    const apiRoot = "http://127.0.0.1:" + server.address().port;
    const bot = new Bot("fixture", { client: { apiRoot, fetch: telegramFetch } });
    assert.equal((await bot.api.getMe()).username, "test");
    await assert.rejects(bot.api.getChat(10), /fixture/);
    await assert.rejects(telegramFetch(apiRoot,{signal:AbortSignal.abort()}), {name:"AbortError"});
  } finally {
    server.close();
    server.closeAllConnections();
  }
});
