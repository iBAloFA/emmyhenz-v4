'use strict';
const store = require('../store');
const { sendPoll } = require('../lib/wa');

module.exports = {
  welcome: {
    cat: 'Group Admin', desc: 'Toggle join/leave welcome messages.',
    group: true, admin: true,
    run: (ctx) => {
      const s = store.load(ctx.jid);
      const next = store.save(ctx.jid, { welcome: !s.welcome });
      return '👋 Welcome messages: ' + (next.welcome ? 'ON ✅' : 'OFF ❌');
    }
  },
  antilink: {
    cat: 'Group Admin', desc: 'Auto-delete links from non-admins.',
    group: true, admin: true,
    run: (ctx) => {
      const s = store.load(ctx.jid);
      const next = store.save(ctx.jid, { antilink: !s.antilink });
      return '🔗 Anti-link: ' + (next.antilink ? 'ON ✅ — links from non-admins get deleted' : 'OFF ❌');
    }
  },
  antichannelfwd: {
    cat: 'Group Admin', desc: 'Detect messages forwarded from channels.',
    group: true, admin: true,
    run: (ctx) => {
      const s = store.load(ctx.jid);
      const next = store.save(ctx.jid, { antichannelfwd: !s.antichannelfwd });
      return '📢 Channel-forward shield: ' + (next.antichannelfwd ? 'ON ✅ — forwarded channel messages get flagged' : 'OFF ❌');
    }
  },
  antigroupstatus: {
    cat: 'Group Admin', desc: 'Detect broadcast/announcement style forwards.',
    group: true, admin: true,
    run: (ctx) => {
      const s = store.load(ctx.jid);
      const next = store.save(ctx.jid, { antigroupstatus: !s.antigroupstatus });
      return '📡 Broadcast shield: ' + (next.antigroupstatus ? 'ON ✅' : 'OFF ❌');
    }
  },
  chreact: {
    cat: 'Group Admin', desc: 'React 👍 to flagged channel forwards.',
    group: true, admin: true,
    run: (ctx) => {
      const s = store.load(ctx.jid);
      const next = store.save(ctx.jid, { chreact: !s.chreact });
      return '👍 Channel reaction: ' + (next.chreact ? 'ON ✅' : 'OFF ❌');
    }
  },
  autolike: {
    cat: 'Group Admin', desc: 'React ❤️ to new group messages.',
    group: true, admin: true,
    run: (ctx) => {
      const s = store.load(ctx.jid);
      const next = store.save(ctx.jid, { autolike: !s.autolike });
      return '❤️ Auto-like: ' + (next.autolike ? 'ON ✅' : 'OFF ❌');
    }
  },
  autoview: {
    cat: 'Group Admin', desc: 'Auto-mark incoming status-like media as viewed.',
    group: true, admin: true,
    run: (ctx) => {
      const s = store.load(ctx.jid);
      const next = store.save(ctx.jid, { autoview: !s.autoview });
      return '👁️ Auto-view: ' + (next.autoview ? 'ON ✅' : 'OFF ❌');
    }
  },
  autoreply: {
    cat: 'Group Admin', desc: 'Toggle away auto-reply and set its text.',
    group: true, admin: true,
    run: (ctx, args) => {
      if (args && args.trim().toLowerCase() !== 'on' && args.trim().toLowerCase() !== 'off' && !args.includes('=')) {
        const next = store.save(ctx.jid, { autoreplyText: args.trim() });
        return '💬 Auto-reply text set to: “' + next.autoreplyText + '”';
      }
      const s = store.load(ctx.jid);
      const patch = {};
      const w = String(args || '').trim().toLowerCase();
      if (w === 'on') patch.autoreply = true;
      else if (w === 'off') patch.autoreply = false;
      else if (w.includes('=')) {
        const v = w.split('=').slice(1).join('=').trim();
        patch.autoreplyText = v;
        patch.autoreply = !!v;
      } else patch.autoreply = !s.autoreply;
      const next = store.save(ctx.jid, patch);
      let out = '💬 Auto-reply: ' + (next.autoreply ? 'ON ✅' : 'OFF ❌') + '\nText: “' + next.autoreplyText + '”';
      out += '\nSet custom text: `.autoreply <message>`';
      return out;
    }
  },
  pollvote: {
    cat: 'Group Admin', desc: 'Start a real WhatsApp poll.',
    group: true, admin: true,
    run: async (ctx, args) => {
      if (!args) return 'Usage: `.pollvote Question | opt1 | opt2 | opt3`';
      const parts = args.split('|').map((s) => s.trim()).filter(Boolean);
      if (parts.length < 2) return 'Add a question and at least 2 options: `.pollvote Best phone? | iPhone | Galaxy`';
      await sendPoll(ctx.sock, ctx.jid, parts[0], parts.slice(1, 5));
      return '🗳️ Poll sent in this group.';
    }
  }
};