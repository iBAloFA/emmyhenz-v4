'use strict';
const fs = require('fs');
const path = require('path');
const { config } = require('../config');

const FILE = () => path.join(config.dataDir, 'reminders.json');
const timers = new Map();
let seq = 0;

function loadAll() {
  try {
    return JSON.parse(fs.readFileSync(FILE(), 'utf8')) || [];
  } catch (e) {
    return [];
  }
}

function persist(list) {
  fs.mkdirSync(config.dataDir, { recursive: true });
  fs.writeFileSync(FILE(), JSON.stringify(list));
}

function add(sock, jid, atMs, text) {
  const id = 'r' + (++seq) + '-' + Date.now();
  const item = { id, jid, at: atMs, text };
  const list = loadAll().filter((x) => x.id !== id);
  list.push(item);
  persist(list);
  arm(sock, item);
  return id;
}

function arm(sock, item) {
  const delay = item.at - Date.now();
  if (delay <= 0) return;
  const t = setTimeout(async () => {
    timers.delete(item.id);
    persist(loadAll().filter((x) => x.id !== item.id));
    try {
      await sock.sendMessage(item.jid, { text: item.text });
    } catch (e) {}
  }, Math.min(delay, 2147000000));
  if (t && typeof t.unref === 'function') t.unref();
  timers.set(item.id, t);
}

function rescheduleAll(sock) {
  loadAll().forEach((item) => arm(sock, item));
}

function msUntil(hhmm) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '').trim());
  if (!m) return null;
  const h = parseInt(m[1], 10);
  const mi = parseInt(m[2], 10);
  if (h > 23 || mi > 59) return null;
  const now = new Date();
  const t = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, mi, 0, 0);
  if (t.getTime() <= now.getTime()) t.setDate(t.getDate() + 1);
  return t.getTime() - now.getTime();
}

function fmtWait(ms) {
  const mins = Math.round(ms / 60000);
  if (mins < 60) return mins + ' minute' + (mins === 1 ? '' : 's');
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h + 'h ' + (m ? m + 'm' : '');
}

module.exports = { add, rescheduleAll, msUntil, fmtWait, loadAll };
