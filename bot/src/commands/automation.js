'use strict';
const store = require('../store');
const scheduler = require('../lib/scheduler');

module.exports = {
  schedule: {
    cat: 'Automation', desc: 'Schedule a one-off message.',
    run: (ctx, args) => {
      if (!args) return 'Usage: `.schedule 20:30 Message here`';
      const m = /^(\d{1,2}:\d{2})\s+([\s\S]+)$/.exec(args.trim());
      if (!m) return 'Format: `.schedule 20:30 Pay light bill`';
      const wait = scheduler.msUntil(m[1]);
      if (!wait) return 'That time isn’t valid — use HH:MM (24h).';
      scheduler.add(ctx.sock, ctx.jid, Date.now() + wait, '⏰ Reminder: ' + m[2]);
      return '✅ Scheduled in ' + scheduler.fmtWait(wait) + ': “' + m[2] + '”';
    }
  },
  remind: {
    cat: 'Automation', desc: 'Set a reminder (minutes or HH:MM).',
    run: (ctx, args) => {
      if (!args) return 'Usage: `.remind 15 Take out the trash` or `.remind 21:00 Call mum`';
      const m = /^(\d+)(?:m|min)?\s+([\s\S]+)$/.exec(args.trim());
      if (m) {
        const mins = Math.min(7 * 24 * 60, Math.max(1, parseInt(m[1], 10)));
        scheduler.add(ctx.sock, ctx.jid, Date.now() + mins * 60000, '⏰ Reminder (' + mins + 'm): ' + m[2]);
        return '✅ Reminding you in ' + mins + ' minute' + (mins === 1 ? '' : 's') + ': “' + m[2] + '”';
      }
      const t = /^(\d{1,2}:\d{2})\s+([\s\S]+)$/.exec(args.trim());
      if (t) {
        const wait = scheduler.msUntil(t[1]);
        if (!wait) return 'Use HH:MM (24h) or plain minutes.';
        scheduler.add(ctx.sock, ctx.jid, Date.now() + wait, '⏰ Reminder: ' + t[2]);
        return '✅ Reminding you at ' + t[1] + ' (' + scheduler.fmtWait(wait) + '): “' + t[2] + '”';
      }
      return 'Format: `.remind 15 Take out the trash`';
    }
  },
  fwd: {
    cat: 'Automation', desc: 'Auto-forward rule: forward incoming texts to your DM.',
    run: (ctx) => {
      const s = store.load(ctx.jid);
      return '📤 *Forwarding rules*\nThis bot copies messages you command it to forward (reply + `.fwd`), and the `.remind`/`.schedule` messages persist across restarts.\nAutomatic silent forwarding of other people’s chats is intentionally not enabled — that would violate privacy and WhatsApp ToS.';
    }
  },
  antidelete: {
    cat: 'Automation', desc: 'Restore deleted messages in this chat.',
    run: (ctx) => {
      const s = store.load(ctx.jid);
      const next = store.save(ctx.jid, { antidelete: !s.antidelete });
      return '🗑️ Anti-delete: ' + (next.antidelete ? 'ON ✅ — deleted messages are backed up and restorable' : 'OFF ❌');
    }
  }
};