'use strict';
const test = require('node:test');
const assert = require('node:assert');
process.env.DATA_DIR = require('node:path').join(require('node:os').tmpdir(), 'ehv4-cmd-test-' + process.pid);
process.env.OWNER_NUMBERS = '2348000000000';

const REG = require('../src/commands');

const ctx = { isOwner: true, isGroup: true, isAdmin: true, jid: '1@g.us', sock: { sendMessage: async () => {} } };

test('calc via command handler', async () => {
  const out = await REG.calc.run(ctx, '(12 + 8) * 3');
  assert.match(out, /60/);
});

test('calc rejects junk', async () => {
  const out = await REG.calc.run(ctx, 'hello');
  assert.match(out, /calculation/i);
});

test('password command returns strong random password', async () => {
  const out = await REG.password.run(ctx, '20');
  assert.match(out, /Length: 20/);
  const a = await REG.password.run(ctx, '16');
  assert.notStrictEqual(a, out);
});

test('vcf command builds a document with valid vcard', async () => {
  const out = await REG.vcf.run(ctx, 'Emmy Henz | +234 801 234 5678');
  assert.ok(out.document, 'expected document');
  const body = out.document.buffer.toString();
  assert.match(body, /BEGIN:VCARD/);
  assert.match(body, /FN:Emmy Henz/);
  assert.match(body, /TEL;TYPE=CELL:\+234 801 234 5678/);
  assert.match(out.document.fileName, /\.vcf$/);
});

test('vcf works with name only', async () => {
  const out = await REG.vcf.run(ctx, 'Ada');
  assert.match(out.document.buffer.toString(), /FN:Ada/);
});

test('menu lists the major categories', async () => {
  const out = await REG.menu.run(ctx, '');
  ['Downloader', 'AI', 'Media', 'Group Admin', 'Automation', 'Security', 'Utility'].forEach((c) => {
    assert.ok(out.includes(c), 'menu missing ' + c);
  });
});

test('help looks up a command via REG', async () => {
  const out = await REG.help.run(ctx, 'ping', REG);
  assert.match(out, /\.ping/);
});

test('help on unknown command', async () => {
  const out = await REG.help.run(ctx, 'nope', REG);
  assert.match(out, /couldn’t find/i);
});

test('plan tiers', async () => {
  const free = await REG.plan.run(ctx, '');
  const prem = await REG.plan.run(ctx, 'premium');
  const life = await REG.plan.run(ctx, 'lifetime');
  assert.match(free, /Free/);
  assert.match(prem, /Premium/);
  assert.match(life, /Lifetime/);
});

test('autoreply toggle persists custom text', async () => {
  const out1 = await REG.autoreply.run(ctx, 'on');
  assert.match(out1, /ON/);
  const out2 = await REG.autoreply.run(ctx, 'I am in a meeting');
  assert.match(out2, /I am in a meeting/);
});

test('antilink toggle flips state', async () => {
  const a = await REG.antilink.run(ctx, '');
  assert.match(a, /ON/);
  const b = await REG.antilink.run(ctx, '');
  assert.match(b, /OFF/);
});

test('pollvote needs question and options', async () => {
  const err = await REG.pollvote.run(ctx, 'just a question');
  assert.match(err, /options/i);
});

test('remind parses minutes form', async () => {
  const out = await REG.remind.run(ctx, '15 Take out the trash');
  assert.match(out, /15 minutes/);
});

test('schedule validates time format', async () => {
  const out = await REG.schedule.run(ctx, 'nonsense');
  assert.match(out, /schedule 20:30/);
});

test('sudo rejects bad numbers', async () => {
  const out = await REG.sudo.run(ctx, '12');
  assert.match(out, /doesn’t look right/);
});

test('sudo grants valid number', async () => {
  const out = await REG.sudo.run(ctx, '+234 801 234 5678 3');
  assert.match(out, /granted sudo for 3 hours/);
});

test('imagine returns image url', async () => {
  const out = await REG.imagine.run(ctx, 'neon Lagos skyline');
  assert.ok(out.image && out.image.url, 'expected image url');
});

test('qr command returns image url', async () => {
  const out = await REG.qr.run(ctx, 'https://example.com');
  assert.ok(out.image && out.image.url);
});

test('weather command asks for city gracefully', async () => {
  // no network assertions: just ensure handler exists and returns something
  const out = await REG.weather.run(ctx, '');
  assert.strictEqual(typeof out === 'string' || typeof out === 'object', true);
});

test('vv explains usage without a quoted view-once', async () => {
  const out = await REG.vv.run({ msg: { message: { conversation: 'hi' } } }, '');
  assert.match(out, /view-once/i);
});
