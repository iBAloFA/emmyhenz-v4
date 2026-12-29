'use strict';

const LINK_RE = /(https?:\/\/|www\.)[^\s]+/i;

function reply(sock, msg, text) {
  if (!text) return Promise.resolve();
  return sock.sendMessage(msg.key.remoteJid, { text: String(text) }, { quoted: msg });
}

function react(sock, msg, emoji) {
  return sock.sendMessage(msg.key.remoteJid, { react: { text: emoji, key: msg.key } }).catch(() => {});
}

function sendPoll(sock, jid, question, options) {
  return sock.sendMessage(jid, { poll: { name: question, options: options.slice(0, 4), selectable: false } });
}

function deleteMsg(sock, jid, key) {
  return sock.sendMessage(jid, { delete: key }).catch(() => {});
}

function sendResult(sock, msg, out) {
  const jid = msg.key.remoteJid;
  const opts = { quoted: msg };
  if (typeof out === 'string') return sock.sendMessage(jid, { text: out }, opts);
  if (out.document && out.document.buffer) {
    return sock.sendMessage(jid, {
      document: out.document.buffer,
      mimetype: out.document.mimetype,
      fileName: out.document.fileName,
      caption: out.caption
    }, opts);
  }
  if (out.image && Buffer.isBuffer(out.image)) {
    return sock.sendMessage(jid, { image: out.image, caption: out.caption, mimetype: out.mimetype }, opts);
  }
  if (out.image && out.image.url) {
    return sock.sendMessage(jid, { image: { url: out.image.url }, caption: out.caption }, opts);
  }
  return sock.sendMessage(jid, { text: String(out && out.caption) || 'Done.' }, opts);
}

function quotedText(msg) {
  try {
    const ctx = msg.message && (msg.message.extendedTextMessage || msg.message.contextInfo);
    const q = msg.message && msg.message.extendedTextMessage && msg.message.extendedTextMessage.contextInfo;
    const quoted = q && q.quotedMessage;
    if (!quoted) return '';
    return quoted.conversation || quoted.extendedTextMessage?.text || '';
  } catch (e) {
    return '';
  }
}

function isViewOnce(msg) {
  const m = msg.message || {};
  const inner = m.viewOnceMessageV2 || m.viewOnceMessage || (m.extendedTextMessage && null);
  const target = inner && inner.message;
  return !!target && !!(target.imageMessage || target.videoMessage || target.audioMessage);
}

function viewOnceInner(msg) {
  const m = msg.message || {};
  const inner = m.viewOnceMessageV2 || m.viewOnceMessage;
  return (inner && inner.message) || null;
}

module.exports = { LINK_RE, reply, sendResult, react, sendPoll, deleteMsg, quotedText, isViewOnce, viewOnceInner };
