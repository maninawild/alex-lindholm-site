import test from 'node:test';
import assert from 'node:assert/strict';
import { canReadGrowth, growthSummary } from '../lib/metrics/growth.ts';

test('only the configured owner can read in their own private chat', () => {
  const old = process.env.ALEX_OS_OWNER_CHAT_ID;
  try {
    delete process.env.ALEX_OS_OWNER_CHAT_ID;
    assert.equal(canReadGrowth('private', 22, 22), false);
    process.env.ALEX_OS_OWNER_CHAT_ID = '22';
    assert.equal(canReadGrowth('private', 22, 22), true);
    assert.equal(canReadGrowth('private', 23, 23), false);
    assert.equal(canReadGrowth('group', 22, 22), false);
    assert.equal(canReadGrowth('private', 22, 23), false);
  } finally {
    if (old === undefined) delete process.env.ALEX_OS_OWNER_CHAT_ID;
    else process.env.ALEX_OS_OWNER_CHAT_ID = old;
  }
});
test('summaries separate intent and confirmed saves, with no raw keys', () => {
  const output = growthSummary([null, {'booking_paid_click:article:content':'3',
    'booking_paid_click:home:content':2,'contact_inbox_saved:home:contact':1,
    'secret-field':42}], '2027-01-01', '2027-01-02');
  assert.match(output,/платной сессии — 5, из статей 3/);
  assert.match(output,/личный ящик — 1/);
  assert.doesNotMatch(output,/secret-field|42/);
});

test('readGrowth reads only daily aggregates from the dedicated store for 28 UTC days', async () => {
  const { readGrowth } = await import('../lib/metrics/growth.ts');
  const url = 'SITE_DATA_KV_REST_API_URL', token = 'SITE_DATA_KV_REST_API_READ_ONLY_TOKEN';
  const env = { [url]: process.env[url], [token]: process.env[token] };
  const send = globalThis.fetch;
  try {
    delete process.env[token];
    assert.match(await readGrowth(), /Не настроено/);
    process.env[url] = 'https://store.invalid';
    process.env[token] = 'mock';
    globalThis.fetch = async (target, options) => {
      assert.equal(String(target), 'https://store.invalid/pipeline');
      const commands = JSON.parse(options.body);
      assert.equal(commands.length, 28);
      assert.equal(new Set(commands.map(c => c[1])).size, 28);
      for (const [command, key] of commands) {
        assert.equal(command.toLowerCase(), 'hgetall');
        assert.match(key, /^site-metrics:v1:\d{4}-\d{2}-\d{2}$/);
      }
      return Response.json(commands.map((_, i) => ({ result: i ? [] :
        ['booking_intro_click:visa-guide:content','4'].map(x => Buffer.from(x).toString('base64')) })));
    };
    assert.match(await readGrowth(), /знакомства — 4, из статей 4/);
  } finally {
    globalThis.fetch = send;
    for (const [key, value] of Object.entries(env)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
