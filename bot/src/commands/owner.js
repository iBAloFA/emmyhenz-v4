'use strict';
const fs = require('fs');
const path = require('path');
const { config } = require('../config');
const humanize = require('../lib/humanize');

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
      const all = Array.from(stats.chats);
      const targets = all.slice(0, config.bcMaxTargets);
      for (let i = 0; i < targets.length; i++) {
        const jid = targets[i];
        if (i > 0) await humanize.bcDelay();
        try {
          await ctx.sock.sendMessage(jid, { text: '📢 *BROADCAST*\n\n' + args });
          sent++;
        } catch (e) {
          failed++;
        }
      }
      let out = '📡 Broadcast done · sent to ' + sent + ' chat' + (sent === 1 ? '' : 's') + (failed ? ' · ' + failed + ' failed' : '') + '.';
      if (all.length > targets.length) out += '\n⚠️ Safety cap: only the first ' + config.bcMaxTargets + ' of ' + all.length + ' chats were messaged (BC_MAX_TARGETS in .env).';
      out += '\nRandom ' + Math.round(config.bcMinMs / 1000) + '–' + Math.round(config.bcMaxMs / 1000) + 's pause between sends to reduce ban risk.';
      return out;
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
