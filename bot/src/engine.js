'use strict';
const REG = require('./commands');
const { config } = require('./config');

function parse(text) {
  const m = new RegExp('^' + escapeRe(config.prefix) + '(\\S+)(?:\\s+([\\s\\S]*))?$').exec(String(text || '').trim());
  if (!m) return null;
  return { name: m[1].toLowerCase(), args: (m[2] || '').trim() };
}

function escapeRe(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function canRun(def, ctx) {
  if (def.owner) return ctx.isOwner;
  if (def.group && !ctx.isGroup) return false;
  if (def.admin && !ctx.isAdmin && !ctx.isOwner) return false;
  return true;
}

async function route(ctx, rawText, reply) {
  const p = parse(rawText);
  if (!p) return false;
  const def = REG[p.name];
  if (!def) {
    reply('Hmm, that command doesn’t exist. Send .menu to see everything.');
    return true;
  }
  if (!canRun(def, ctx)) {
    reply(def.owner ? '🔒 Owner-only command.' : '🔒 That needs group admin rights.');
    return true;
  }
  const out = await def.run(ctx, p.args, REG);
  if (out) reply(out);
  if (typeof def.after === 'function') def.after(ctx);
  return true;
}

module.exports = { parse, canRun, route, REG };
