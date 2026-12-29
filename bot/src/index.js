'use strict';
const fs = require('fs');
const path = require('path');
const qrcode = require('qrcode');
const pino = require('pino');
const {
  default: makeWASocket,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  downloadMediaMessage
} = require('@whiskeysockets/baileys');

const { config, digits, isOwner } = require('./config');
const store = require('./store');
const engine = require('./engine');
const ownerCmds = require('./commands/owner');
const { reply, sendResult, react, deleteMsg, quotedText, viewOnceInner, LINK_RE } = require('./lib/wa');
const scheduler = require('./lib/scheduler');
const humanize = require('./lib/humanize');

const recent = new Map();
const metaCache = new Map();
const autoreplySent = new Map();
let sock = null;
let starting = false;
let reconnecting = false;
let reconnectAttempt = 0;

function log(...a) {
  console.log(new Date().toISOString(), ...a);
}

function scheduleReconnect() {
  if (reconnecting) return;
  reconnecting = true;
  const delay = Math.min(60000, 2000 * Math.pow(2, reconnectAttempt));
  reconnectAttempt++;
  log('🔄 reconnecting in ' + Math.round(delay / 1000) + 's (attempt ' + reconnectAttempt + ')');
  setTimeout(() => {
    reconnecting = false;
    start().catch((e) => {
      log('reconnect failed:', e && e.message);
      scheduleReconnect();
    });
  }, delay);
}

async function groupMeta(jid) {
  if (metaCache.has(jid)) return metaCache.get(jid);
  try {
    const meta = await sock.groupMetadata(jid);
    metaCache.set(jid, meta);
    return meta;
  } catch (e) {
    return null;
  }
}

function buildCtx(msg, jid, isGroup, sender) {
  return {
    sock,
    msg,
    jid,
    chatJid: jid,
    isGroup,
    sender,
    isOwner: isOwner(sender) || store.hasSudo(jid, sender),
    isAdmin: false,
    download: (m) => downloadMediaMessage(m, 'buffer', {}, {}),
    messageMedia: () => {
      const inner = msg.message || {};
      const quotedCtx = inner.extendedTextMessage && inner.extendedTextMessage.contextInfo;
      const target = quotedCtx && quotedCtx.quotedMessage;
      if (target && (target.imageMessage || target.videoMessage || target.audioMessage || target.documentMessage || target.stickerMessage)) return target;
      if (inner.imageMessage || inner.videoMessage || inner.audioMessage || inner.documentMessage || inner.stickerMessage) return inner;
      return null;
    }
  };
}

async function resolveAdmin(ctx) {
  if (!ctx.isGroup) return;
  const meta = await groupMeta(ctx.jid);
  const p = meta && meta.participants && meta.participants.find((x) => x.id === ctx.sender);
  ctx.isAdmin = !!(p && (p.admin || p.superadmin));
}

function remember(msg) {
  if (!msg.key || !msg.key.id) return;
  recent.set(msg.key.id, msg);
  if (recent.size > 500) {
    const first = recent.keys().next().value;
    recent.delete(first);
  }
}

function textOf(msg) {
  const m = msg.message || {};
  return m.conversation ||
    (m.extendedTextMessage && m.extendedTextMessage.text) ||
    (m.imageMessage && m.imageMessage.caption) ||
    (m.videoMessage && m.videoMessage.caption) ||
    '';
}

async function pacedReply(msg, text) {
  const jid = msg.key.remoteJid;
  await humanize.pace(sock, jid, text);
  return reply(sock, msg, text);
}

async function pacedSend(jid, text) {
  await humanize.pace(sock, jid, text);
  return sock.sendMessage(jid, { text }).catch(() => {});
}

async function handleMessage(msg) {
  if (!msg.message) return;
  if (msg.key.fromMe && !isOwner(msg.key.participant || msg.key.remoteJid)) return;
  const jid = msg.key.remoteJid;
  if (!jid) return;
  const isGroup = jid.endsWith('@g.us');
  const sender = isGroup ? (msg.key.participant || msg.key.remoteJid) : jid;
  remember(msg);
  ownerCmds.noteChat(jid);

  const settings = store.load(jid);
  const text = textOf(msg);

  if (text.startsWith(config.prefix)) {
    if (!humanize.allowCommand(sender)) {
      if (humanize.shouldNotifyLimited(sender)) {
        await pacedReply(msg, '⏳ Easy — one command every few seconds.');
      }
      return;
    }
    const ctx = buildCtx(msg, jid, isGroup, sender);
    await resolveAdmin(ctx);
    ownerCmds.noteCommand();
    try {
      await engine.route(ctx, text, async (out) => {
        if (typeof out === 'string') return pacedReply(msg, out);
        await humanize.pace(sock, jid, (out && out.caption) || '');
        return sendResult(sock, msg, out);
      });
    } catch (e) {
      log('command error', e && e.message);
      await pacedReply(msg, '⚠️ Something went wrong running that command.');
    }
    return;
  }

  if (isGroup && settings.antilink && LINK_RE.test(text)) {
    const meta = await groupMeta(jid);
    const p = meta && meta.participants.find((x) => x.id === sender);
    const admin = !!(p && (p.admin || p.superadmin));
    if (!admin && !isOwner(sender)) {
      await deleteMsg(sock, jid, msg.key);
      await pacedReply(msg, '🔗 Link removed — anti-link is on in this group.');
      return;
    }
  }

  if (isGroup && settings.antichannelfwd) {
    const ci = msg.message.extendedTextMessage && msg.message.extendedTextMessage.contextInfo;
    const forwarded = (ci && ci.isForwarded) || msg.message.forwardedNewsletterMessageInfo;
    if (forwarded) {
      if (settings.chreact) await react(sock, msg, '👍');
      await pacedReply(msg, '📢 Heads up: this message looks forwarded from a channel/broadcast.');
      return;
    }
  }

  if (isGroup && settings.autolike && !msg.key.fromMe) {
    await react(sock, msg, '❤️');
  }

  if (!isGroup && settings.autoreply && sender !== jid) {
    const last = autoreplySent.get(digits(sender)) || 0;
    if (Date.now() - last > 5 * 60 * 1000) {
      autoreplySent.set(digits(sender), Date.now());
      await pacedReply(msg, settings.autoreplyText);
    }
  }
}

async function start() {
  if (starting) return;
  starting = true;
  try {
    fs.mkdirSync(config.dataDir, { recursive: true });
    if (!config.owners.length) {
      log('⚠️ OWNER_NUMBERS is not set in bot/.env — owner commands (.bc, .sudo, .stats) will refuse everyone.');
    }
    const { state, saveCreds } = await useMultiFileAuthState(config.authDir);
    let version;
    try { version = (await fetchLatestBaileysVersion()).version; } catch (e) { version = undefined; }

    sock = makeWASocket({
      version,
      auth: state,
      logger: pino({ level: 'silent' }),
      printQRInTerminal: false,
      browser: ['EmmyHenz V4', 'Chrome', '4.0.0'],
      syncFullHistory: false,
      markOnlineOnConnect: false
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
      const { connection, qr, isLoggedOut } = update;
      if (qr) {
        const file = path.join(config.dataDir, 'qr.png');
        await qrcode.toFile(file, qr, { width: 480 }).catch(() => {});
        console.log('\n📱 Scan this QR to pair (also saved to ' + file + '):\n');
        await qrcode.toString(qr, { type: 'terminal', small: true }).then((t) => console.log(t)).catch(() => {});
        console.log('\nOr use a pairing code: set PAIR_NUMBER=2348... in .env before start.\n');
      }
      if (connection === 'open') {
        reconnectAttempt = 0;
        reconnecting = false;
        log('✅ connected as', sock.user ? digits(sock.user.id) : '?');
        scheduler.rescheduleAll(sock);
        try {
          const groups = await sock.groupFetchAllParticipating();
          ownerCmds.setGroups(Object.keys(groups).length);
        } catch (e) {}
      }
      if (connection === 'close') {
        const reason = update.lastDisconnect && update.lastDisconnect.error && update.lastDisconnect.error.message;
        log('disconnected:', reason || 'unknown');
        if (isLoggedOut) {
          log('⚠️ logged out (device unlinked). Delete data/auth/ and restart to re-pair.');
          return;
        }
        scheduleReconnect();
      }
    });

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify') return;
      for (const msg of messages) {
        try { await handleMessage(msg); } catch (e) { log('handler error', e && e.message); }
      }
    });

    sock.ev.on('messages.update', async (updates) => {
      for (const u of updates) {
        if (!u.update || !u.update.message) continue;
        const jid = u.key.remoteJid;
        const settings = store.load(jid);
        if (!settings.antidelete) continue;
        const original = recent.get(u.key.id);
        if (!original) continue;
        const text = textOf(original);
        if (!text) continue;
        const who = original.key.participant || jid;
        await pacedSend(jid, '🗑️ *Deleted message restored* (antidelete)\nFrom: +' + digits(who) + '\n\n' + text);
      }
    });

    sock.ev.on('group-participants.update', async (u) => {
      if (!u.id || u.action !== 'add') return;
      const settings = store.load(u.id);
      if (!settings.welcome) return;
      const meta = await groupMeta(u.id);
      const name = (meta && meta.subject) || 'the group';
      for (const p of u.participants || []) {
        await humanize.pace(sock, u.id, '');
        await sock.sendMessage(u.id, {
          text: '👋 Welcome +' + digits(p) + ' to *' + name + '*!\nSend `.menu` to see what I can do.',
          mentions: [p]
        }).catch(() => {});
      }
    });

    if (process.env.PAIR_NUMBER && !state.creds.registered) {
      setTimeout(async () => {
        try {
          const code = await sock.requestPairingCode(process.env.PAIR_NUMBER.replace(/\D/g, ''));
          console.log('\n🔢 Pairing code: ' + code + '\n');
        } catch (e) {
          log('pairing code failed:', e.message);
        }
      }, 4000);
    }
  } finally {
    starting = false;
  }
}

process.on('SIGINT', () => { log('shutting down'); process.exit(0); });
process.on('SIGTERM', () => { log('shutting down'); process.exit(0); });
process.on('unhandledRejection', (e) => { log('unhandled rejection:', e && e.message ? e.message : e); });

start().catch((e) => {
  console.error('Fatal startup error:', e);
  process.exit(1);
});
