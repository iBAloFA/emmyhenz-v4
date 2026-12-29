'use strict';
const { config } = require('../config');

const lastSend = new Map();
const lastCmd = new Map();
const limitedNotice = new Map();

function rnd(min, max) {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function allowCommand(sender) {
  if (!config.cooldownMs) return true;
  const now = Date.now();
  const last = lastCmd.get(sender) || 0;
  if (now - last < config.cooldownMs) return false;
  lastCmd.set(sender, now);
  if (lastCmd.size > 2000) {
    const first = lastCmd.keys().next().value;
    lastCmd.delete(first);
  }
  return true;
}

function shouldNotifyLimited(sender) {
  const now = Date.now();
  const last = limitedNotice.get(sender) || 0;
  if (now - last < Math.max(15000, config.cooldownMs * 3)) return false;
  limitedNotice.set(sender, now);
  return true;
}

async function pace(sock, jid, text) {
  if (!config.humanize) return;
  const gap = rnd(config.minDelayMs, config.maxDelayMs);
  const prev = lastSend.get(jid) || 0;
  const wait = Math.max(gap - (Date.now() - prev), 0);
  if (wait > 0) await sleep(wait);
  const len = typeof text === 'string' ? text.length : 0;
  if (len > 6 && sock && typeof sock.sendPresenceUpdate === 'function') {
    try {
      await sock.sendPresenceUpdate('composing', jid);
      await sleep(Math.min(1500, Math.max(400, len * 12)));
      await sock.sendPresenceUpdate('paused', jid);
    } catch (e) {}
  }
  lastSend.set(jid, Date.now());
  if (lastSend.size > 2000) {
    const first = lastSend.keys().next().value;
    lastSend.delete(first);
  }
}

async function bcDelay() {
  await sleep(rnd(config.bcMinMs, config.bcMaxMs));
}

module.exports = { rnd, sleep, allowCommand, shouldNotifyLimited, pace, bcDelay };
