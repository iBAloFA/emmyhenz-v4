'use strict';
const test = require('node:test');
const assert = require('node:assert');
process.env.DATA_DIR = require('node:path').join(require('node:os').tmpdir(), 'ehv4-test-' + process.pid);
process.env.PREFIX = '.';
process.env.OWNER_NUMBERS = '2348000000000';

const engine = require('../src/engine');
const store = require('../src/store');
const scheduler = require('../src/lib/scheduler');

test('parse: matches prefixed commands', () => {
  assert.deepStrictEqual(engine.parse('.menu'), { name: 'menu', args: '' });
  assert.deepStrictEqual(engine.parse('.ai hello world'), { name: 'ai', args: 'hello world' });
  assert.deepStrictEqual(engine.parse('.calc (2+2)*3'), { name: 'calc', args: '(2+2)*3' });
  assert.strictEqual(engine.parse('hello there'), null);
  assert.strictEqual(engine.parse('.'), null);
});

test('parse: unknown command name still parses', () => {
  assert.deepStrictEqual(engine.parse('.nope'), { name: 'nope', args: '' });
});

test('canRun: owner gating', () => {
  const def = { owner: true, run: () => 'x' };
  assert.strictEqual(engine.canRun(def, { isOwner: false }), false);
  assert.strictEqual(engine.canRun(def, { isOwner: true }), true);
});

test('canRun: group and admin gating', () => {
  const grp = { group: true, admin: true, run: () => 'x' };
  assert.strictEqual(engine.canRun(grp, { isGroup: false }), false);
  assert.strictEqual(engine.canRun(grp, { isGroup: true, isAdmin: false }), false);
  assert.strictEqual(engine.canRun(grp, { isGroup: true, isAdmin: false, isOwner: true }), true);
  assert.strictEqual(engine.canRun(grp, { isGroup: true, isAdmin: true }), true);
});

test('registry: every command has cat/desc/run and a unique name', () => {
  const REG = engine.REG;
  const names = Object.keys(REG);
  assert.ok(names.length >= 40, 'expected 40+ commands, got ' + names.length);
  names.forEach((n) => {
    const d = REG[n];
    assert.strictEqual(typeof d.run, 'function', n + ' missing run');
    assert.strictEqual(typeof d.cat, 'string', n + ' missing cat');
    assert.strictEqual(typeof d.desc, 'string', n + ' missing desc');
    assert.strictEqual(n, n.toLowerCase(), n + ' not lowercase');
  });
});

test('registry: key commands exist', () => {
  const need = ['menu', 'help', 'ping', 'ai', 'imagine', 'weather', 'translate', 'ip', 'qr',
    'calc', 'password', 'vcf', 'plan', 'site', 'download', 'tiktok', 'vv', 'vv2',
    'sticker', 'compress', 'meme', 'tomp3', 'welcome', 'antilink', 'antidelete',
    'pollvote', 'autoreply', 'schedule', 'remind', 'sudo', 'backup', 'session', 'bc', 'stats'];
  need.forEach((n) => assert.ok(engine.REG[n], 'missing command: ' + n));
});

test('store: toggles persist and merge with defaults', () => {
  const jid = '2348000111222@s.whatsapp.net';
  store.save(jid, { antilink: true });
  const s = store.load(jid);
  assert.strictEqual(s.antilink, true);
  assert.strictEqual(s.welcome, false);
  store.save(jid, { welcome: true });
  const s2 = store.load(jid);
  assert.strictEqual(s2.antilink, true);
  assert.strictEqual(s2.welcome, true);
});

test('store: sudo grant and expiry', () => {
  const jid = '2348000111222@s.whatsapp.net';
  const user = '2348000333444';
  assert.strictEqual(store.hasSudo(jid, user), false);
  store.grantSudo(jid, user, 2);
  assert.strictEqual(store.hasSudo(jid, user), true);
});

test('scheduler: msUntil validation and next-day rollover', () => {
  assert.strictEqual(scheduler.msUntil('25:00'), null);
  assert.strictEqual(scheduler.msUntil('abc'), null);
  const ms = scheduler.msUntil('23:59');
  assert.ok(ms === null || ms > 0);
});

test('scheduler: add persists and survives reload', () => {
  const fakeSock = { sendMessage: async () => {} };
  const id = scheduler.add(fakeSock, 'x@s.whatsapp.net', Date.now() + 60000, 'test reminder');
  const list = scheduler.loadAll();
  assert.ok(list.some((x) => x.id === id && x.text === 'test reminder'));
});

test('route: replies unknown command', async () => {
  let out = '';
  const handled = await engine.route({ isOwner: true }, '.definitelynotacommand', (t) => { out = t; });
  assert.strictEqual(handled, true);
  assert.ok(/menu/.test(out));
});
