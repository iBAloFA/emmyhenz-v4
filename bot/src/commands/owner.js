'use strict';
const fs = require('fs');
const path = require('path');
const { config } = require('../config');

let stats = { commands: 0, groups: 0, chats: new Set(), startedAt: Date.now() };

function noteCommand() {
  stats.commands++;
}

function noteChat(jid) {
  stats.chats.add(jid);
}

function setGroups(n) {
  stats.groups = n;
}

module.exports = {
  noteCommand,
  noteChat,
  setGroups,
  bc: {
    cat: 'Owner', desc: 'Broadcast a message to every chat the bot is in.',
    owner: true,
    run: async (ctx, args) => {
      if (!args) return 'Usage: `.bc Announcement text here`';
      let sent = 0;
      let failed = 0;
      const targets = Array.from(stats.chats);
      for (const jid of targets) {
        try {
          await ctx.sock.sendMessage(jid, { text: '📢 *BROADCAST*\n\n' + args });
          sent++;
          await new Promise((r) => setTimeout(r, 1200));
        } catch (e) {
          failed++;
        }
      }
      return '📡 Broadcast done · sent to ' + sent + ' chat' + (sent === 1 ? '' : 's') + (failed ? ' · ' + failed + ' failed' : '') + '.\n(1.2s pause between sends to reduce ban risk.)';
    }
  },
  stats: {
    cat: 'Owner', desc: 'Bot statistics.',
    owner: true,
    run: () => {
      const up = Math.round((Date.now() - stats.startedAt) / 1000);
      const d = Math.floor(up / 86400);
      const h = Math.floor((up % 86400) / 3600);
      const m = Math.floor((up % 3600) / 60);
      return '📊 *Bot stats*\nCommands run: ' + stats.commands + '\nChats touched: ' + stats.chats.size + '\nGroups: ' + stats.groups + '\nUptime: ' + (d ? d + 'd ' : '') + h + 'h ' + m + 'm\nNode: ' + process.version;
    }
  },
  restart: {
    cat: 'Owner', desc: 'Restart the bot process.',
    owner: true,
    run: (ctx) => {
      if (process.env.EH_NO_RESTART === '1') return '♻️ Restart is disabled on this host (EH_NO_RESTART=1).';
      return '♻️ Restarting…';
    },
    after: (ctx) => {
      if (process.env.EH_NO_RESTART === '1') return false;
      setTimeout(() => process.exit(0), 500);
      return true;
    }
  },
  evalcmd: {
    cat: 'Owner', desc: 'Run a Node snippet (owner only).',
    owner: true,
    run: async (ctx, args) => {
      if (!args) return 'Usage: `.eval 1+1` — be careful, this runs real code.';
      try {
        // eslint-disable-next-line no-new-func
        const out = await Function('return (async () => (' + args + '))()')();
        return '🧪 ' + String(out).slice(0, 800);
      } catch (e) {
        return '⚠️ ' + e.message;
      }
    }
  }
};
