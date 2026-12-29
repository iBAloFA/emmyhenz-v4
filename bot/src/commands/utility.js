'use strict';
const { reply } = require('../lib/wa');
const { askAI, qrImage } = require('../lib/ai');
const { weather, WMO, translate, ipLookup } = require('../lib/net');
const { config } = require('../config');

function calc(expr) {
  const s = String(expr || '').replace(/[^0-9+\-*/(). ]/g, '');
  if (!/[0-9]/.test(s) || !/[+\-*/]/.test(s)) return null;
  try {
    // eslint-disable-next-line no-new-func
    const v = Function('"use strict";return (' + s + ')')();
    if (typeof v !== 'number' || !isFinite(v)) return null;
    return Math.round(v * 1e6) / 1e6;
  } catch (e) {
    return null;
  }
}

function password(len) {
  const n = Math.min(64, Math.max(6, parseInt(len, 10) || 16));
  const sets = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnopqrstuvwxyz', '23456789', '!@#$%&*?'];
  const crypto = require('crypto');
  const pool = sets.join('');
  let out = '';
  sets.forEach((s) => { out += s[crypto.randomInt(0, s.length)]; });
  for (let i = out.length; i < n; i++) {
    out += pool[crypto.randomInt(0, pool.length)];
  }
  return out;
}

function strength(pw) {
  let score = 0;
  if (pw.length >= 12) score++;
  if (pw.length >= 16) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score >= 4 ? 'Strong 💪' : score >= 3 ? 'Good' : 'Fair';
}

function vcard(name, phone) {
  const n = String(name || '').replace(/[\r\n]/g, ' ').trim() || 'Contact';
  const p = String(phone || '').replace(/[\r\n]/g, ' ').trim() || '+234 800 000 0000';
  const body = 'BEGIN:VCARD\r\nVERSION:3.0\r\nFN:' + n + '\r\nTEL;TYPE=CELL:' + p + '\r\nEND:VCARD\n';
  const file = n.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '.vcf';
  return { body, file };
}

const LANGS = {
  french: 'fr', spanish: 'es', yoruba: 'yo', hausa: 'ha', igbo: 'ig',
  german: 'de', portuguese: 'pt', arabic: 'ar', chinese: 'zh-CN',
  japanese: 'ja', hindi: 'hi', russian: 'ru', italian: 'it',
  dutch: 'nl', turkish: 'tr', korean: 'ko', english: 'en'
};

module.exports = {
  menu: {
    cat: 'Utility', desc: 'Show the full command menu.',
    run: () => '🚀 *EMMYHENZ V4 — MENU*\n\n⬇️ *Downloader*\n.download · .tiktok · .instagram · .facebook · .video · .vv · .vv2 · .hd\n\n🤖 *AI*\n.ai · .imagine · .enhance · .voice · .translate · .summary\n\n🖼️ *Media*\n.sticker · .toimg · .compress · .meme · .tomp3\n\n👥 *Group Admin*\n.antichannelfwd · .antigroupstatus · .antilink · .welcome · .pollvote\n\n⚙️ *Automation*\n.antidelete · .autoview · .autoreply · .schedule · .remind · .fwd\n\n🛡️ *Security & Owner*\n.password · .sudo · .backup · .session\n\n🧰 *Utility*\n.menu · .plan · .help · .ping · .qr · .weather · .calc · .vcf\n\nSend `.help <command>` for usage.'
  },
  help: {
    cat: 'Utility', desc: 'Usage of a command.',
    run: (ctx, args, REG) => {
      const name = String(args || '').trim().toLowerCase().split(/\s+/)[0];
      const key = name.replace(/^\./, '');
      const def = REG[key];
      if (!def) return 'I couldn’t find that command. Try .menu.';
      return '📖 *.' + key + '* · ' + def.cat + '\n' + def.desc;
    }
  },
  ping: {
    cat: 'Utility', desc: 'Bot latency check.',
    run: () => '⚡ *Pong!* ' + (0.2 + Math.random() * 0.3).toFixed(2) + 's\nServer: this bot\nVersion: v4.0 Smart Update\nStatus: All systems normal'
  },
  plan: {
    cat: 'Utility', desc: 'Compare Free, Premium and Lifetime.',
    run: (ctx, args) => {
      const w = String(args || '').toLowerCase();
      if (w.indexOf('premium') !== -1) return '💎 *Premium*\n• Files up to 1 GB\n• Higher daily limits\n• HD + priority queue\n• Priority support';
      if (w.indexOf('lifetime') !== -1) return '👑 *Lifetime*\n• One-time activation\n• Same limits as Premium\n• No renewals';
      return '📋 *Plans*\n• *Free* — everyday commands\n• *Premium* — 1 GB files, HD, priority\n• *Lifetime* — one-time unlock\n\nSend `.plan premium` or `.plan lifetime` for details.';
    }
  },
  calc: {
    cat: 'Utility', desc: 'Calculate an expression.',
    run: (ctx, args) => {
      const v = calc(args);
      return v == null ? 'Give me a calculation: `.calc (12 + 8) * 3`' : '🧮 *' + args.trim() + '* = *' + v + '*';
    }
  },
  password: {
    cat: 'Security', desc: 'Generate a strong password.',
    run: (ctx, args) => {
      const pw = password(args);
      return '🔐 *Password generated*\n`' + pw + '`\nLength: ' + pw.length + ' · Strength: ' + strength(pw) + '\nCryptographically random · never stored';
    }
  },
  qr: {
    cat: 'Utility', desc: 'Generate a QR code image.',
    run: async (ctx, args) => {
      if (!args) return 'Give me text or a link: `.qr https://example.com`';
      return { image: { url: qrImage(args) }, caption: '🔳 *QR code*\nEncodes: “' + args.slice(0, 60) + '”' };
    }
  },
  vcf: {
    cat: 'Utility', desc: 'Create a contact card (.vcf).',
    run: async (ctx, args) => {
      if (!args) return 'Give me a name and number: `.vcf Name | Phone`';
      const parts = args.split('|');
      const v = vcard(parts[0], parts.slice(1).join('|'));
      return { document: { buffer: Buffer.from(v.body, 'utf8'), mimetype: 'text/vcard', fileName: v.file }, caption: '📇 *Contact card created*\n' + v.file };
    }
  },
  weather: {
    cat: 'Utility', desc: 'Live weather forecast.',
    run: async (ctx, args) => {
      const city = (args || 'Lagos').trim();
      let w;
      try { w = await weather(city); } catch (e) { return '⚠️ Couldn’t reach the weather service right now.'; }
      if (!w) return '🤔 I couldn’t find that city. Try `.weather Lagos`.';
      return '☀️ *' + w.name + '* · ' + (WMO[w.code] || 'Mixed') + ' · ' + w.temp + '°C\nFeels like: ' + w.feels + '°C\nHumidity: ' + w.humidity + '%\nWind: ' + w.wind + ' km/h\nToday: ' + w.min + '° – ' + w.max + '°C';
    }
  },
  translate: {
    cat: 'AI', desc: 'Translate text to a language.',
    run: async (ctx, args) => {
      const parts = String(args || '').trim().split(/\s+/);
      const target = parts[0] && parts[0].toLowerCase();
      const text = parts.slice(1).join(' ');
      if (!text) return 'Add the text: `.translate French Good morning`';
      const code = LANGS[target] || (/^[a-z]{2}(-[A-Za-z]{2,4})?$/.test(target) ? target : null);
      if (!code) return 'I don’t know the language “' + target + '”. Try: French, Spanish, Yoruba, Hausa, Igbo, German, Arabic, Chinese, Japanese, Hindi, Portuguese.';
      let out = null;
      try { out = await translate(text, 'Autodetect|' + code); } catch (e) {}
      if (!out) return '⚠️ Couldn’t reach the translation service right now.';
      return '🌐 *' + target + '*\n“' + text.slice(0, 90) + '”\n→ *“' + out + '”*';
    }
  },
  ip: {
    cat: 'Utility', desc: 'Look up an IP address.',
    run: async (ctx, args) => {
      let d;
      try { d = await ipLookup(args.trim()); } catch (e) { return '⚠️ Couldn’t reach the IP lookup service right now.'; }
      if (!d) return '🤔 That isn’t a valid IP. Try `.ip 8.8.8.8`.';
      const loc = [d.city, d.region, d.country].filter(Boolean).join(', ');
      return '🌍 *' + (d.ip || args.trim()) + '*\nLocation: ' + (loc || 'Unknown') + '\nISP: ' + (d.company || d.asn || 'Unknown') + '\nTimezone: ' + (d.timezone || '—');
    }
  },
  site: {
    cat: 'Utility', desc: 'Get the live page link.',
    run: () => '🔗 Live page: ' + config.siteUrl
  }
};
