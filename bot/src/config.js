'use strict';
const fs = require('fs');
const path = require('path');

const BOT_ROOT = path.join(__dirname, '..');

function parseEnv(raw) {
  const out = {};
  String(raw || '').split(/\r?\n/).forEach((line) => {
    const s = line.trim();
    if (!s || s.startsWith('#')) return;
    const eq = s.indexOf('=');
    if (eq === -1) return;
    const key = s.slice(0, eq).trim();
    let val = s.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
    if (key) out[key] = val;
  });
  return out;
}

function loadDotEnv() {
  try {
    const parsed = parseEnv(fs.readFileSync(path.join(BOT_ROOT, '.env'), 'utf8'));
    Object.keys(parsed).forEach((k) => {
      if (process.env[k] === undefined || process.env[k] === '') process.env[k] = parsed[k];
    });
  } catch (e) {}
}
loadDotEnv();

function digits(jid) {
  return String(jid || '').replace(/\D/g, '');
}

function num(v, fallback) {
  const n = Number(v);
  return isFinite(n) && n >= 0 ? n : fallback;
}

const config = {
  prefix: process.env.PREFIX || '.',
  dataDir: path.resolve(BOT_ROOT, process.env.DATA_DIR || 'data'),
  authDir: path.join(path.resolve(BOT_ROOT, process.env.DATA_DIR || 'data'), 'auth'),
  chatsDir: path.join(path.resolve(BOT_ROOT, process.env.DATA_DIR || 'data'), 'chats'),
  owners: (process.env.OWNER_NUMBERS || '')
    .split(/[,\s]+/)
    .map(digits)
    .filter((d) => d.length >= 7),
  aiTimeoutMs: num(process.env.AI_TIMEOUT_MS, 25000) || 25000,
  siteUrl: process.env.SITE_URL || 'https://ibalofa.github.io/emmyhenz-v4/',
  humanize: process.env.HUMANIZE !== '0',
  minDelayMs: num(process.env.MSG_MIN_DELAY_MS, 400),
  maxDelayMs: num(process.env.MSG_MAX_DELAY_MS, 1200),
  cooldownMs: Math.round(num(process.env.COOLDOWN_SECONDS, 3) * 1000),
  bcMinMs: num(process.env.BC_MIN_MS, 3000),
  bcMaxMs: num(process.env.BC_MAX_MS, 7000),
  bcMaxTargets: num(process.env.BC_MAX_TARGETS, 100) || 100
};

function isOwner(jid) {
  return config.owners.indexOf(digits(jid)) !== -1;
}

module.exports = { config, digits, isOwner, parseEnv };
