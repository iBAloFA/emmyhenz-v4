'use strict';
const test = require('node:test');
const assert = require('node:assert');
process.env.DATA_DIR = require('node:path').join(require('node:os').tmpdir(), 'ehv4-human-test-' + process.pid);
process.env.HUMANIZE = '1';
process.env.COOLDOWN_SECONDS = '0.06';
process.env.MSG_MIN_DELAY_MS = '25';
process.env.MSG_MAX_DELAY_MS = '40';

const { config, parseEnv } = require('../src/config');
const humanize = require('../src/lib/humanize');

test('parseEnv: parses pairs, ignores comments and strips quotes', () => {
  const out = parseEnv('# comment\nA=1\nB = "two"\n\nC=\'three\'\nBAD LINE');
  assert.deepStrictEqual(out, { A: '1', B: 'two', C: 'three' });
});

test('config: humanize settings loaded from env', () => {
  assert.strictEqual(config.humanize, true);
  assert.strictEqual(config.cooldownMs, 60);
  assert.strictEqual(config.minDelayMs, 25);
  assert.strictEqual(config.maxDelayMs, 40);
});

test('allowCommand: blocks a repeat within cooldown', () => {
  const s = '2348000001111@s.whatsapp.net';
  assert.strictEqual(humanize.allowCommand(s), true);
  assert.strictEqual(humanize.allowCommand(s), false);
});

test('allowCommand: allows again after cooldown', async () => {
  const s = '2348000002222@s.whatsapp.net';
  assert.strictEqual(humanize.allowCommand(s), true);
  await humanize.sleep(80);
  assert.strictEqual(humanize.allowCommand(s), true);
});

test('shouldNotifyLimited: throttles the slow-down notice', () => {
  const s = '2348000003333@s.whatsapp.net';
  assert.strictEqual(humanize.shouldNotifyLimited(s), true);
  assert.strictEqual(humanize.shouldNotifyLimited(s), false);
});

test('shouldNotifyLimited: stays throttled for at least the 15s floor', async () => {
  const s = '2348000004444@s.whatsapp.net';
  assert.strictEqual(humanize.shouldNotifyLimited(s), true);
  const origCooldown = config.cooldownMs;
  config.cooldownMs = 1;
  await humanize.sleep(30);
  assert.strictEqual(humanize.shouldNotifyLimited(s), false);
  config.cooldownMs = origCooldown;
});

test('pace: non-text send waits at least the minimum gap between two sends', async () => {
  const jid = 'gap-test@g.us';
  const t0 = Date.now();
  await humanize.pace({}, jid, '');
  const t1 = Date.now();
  await humanize.pace({}, jid, '');
  const t2 = Date.now();
  assert.ok(t2 - t1 >= 15, 'second send should wait for the gap, waited ' + (t2 - t1) + 'ms');
  assert.ok(t2 - t0 >= 15);
});

test('pace: long text shows composing then paused presence', async () => {
  const calls = [];
  const sock = {
    sendPresenceUpdate: async (state, jid) => { calls.push(state + ':' + jid); }
  };
  await humanize.pace(sock, 'presence@s.whatsapp.net', 'This is a long reply that triggers typing simulation.');
  assert.deepStrictEqual(calls, ['composing:presence@s.whatsapp.net', 'paused:presence@s.whatsapp.net']);
});

test('pace: short text skips presence', async () => {
  const calls = [];
  const sock = { sendPresenceUpdate: async (state) => { calls.push(state); } };
  await humanize.pace(sock, 'short@s.whatsapp.net', 'ok');
  assert.strictEqual(calls.length, 0);
});

test('pace: does nothing when humanize is disabled', async () => {
  config.humanize = false;
  const t0 = Date.now();
  await humanize.pace({}, 'off@g.us', '');
  await humanize.pace({}, 'off@g.us', '');
  assert.ok(Date.now() - t0 < 10);
  config.humanize = true;
});

test('bcDelay: resolves within configured bounds', async () => {
  const origMin = config.bcMinMs;
  const origMax = config.bcMaxMs;
  config.bcMinMs = 10;
  config.bcMaxMs = 20;
  const t0 = Date.now();
  await humanize.bcDelay();
  const el = Date.now() - t0;
  assert.ok(el >= 8 && el < 200, 'unexpected delay ' + el + 'ms');
  config.bcMinMs = origMin;
  config.bcMaxMs = origMax;
});
