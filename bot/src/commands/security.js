'use strict';
const fs = require('fs');
const path = require('path');
const store = require('../store');
const { config } = require('../config');

module.exports = {
  sudo: {
    cat: 'Security', desc: 'Grant temporary admin rights to a user.',
    owner: true,
    run: (ctx, args) => {
      if (!args) return 'Usage: `.sudo 2348012345678 2` (number + hours)';
      const m = /^(\+?[\d\s\-]+?)\s*(\d+)?$/.exec(args.trim());
      if (!m) return 'Format: `.sudo <number> <hours>`';
      const target = String(m[1]).replace(/\D/g, '');
      if (target.length < 8) return 'That number doesn’t look right.';
      const hours = parseInt(m[2], 10) || 1;
      store.grantSudo(ctx.jid, target, hours);
      return '🛡️ +' + target + ' granted sudo for ' + hours + ' hour' + (hours === 1 ? '' : 's') + '.';
    }
  },
  backup: {
    cat: 'Security', desc: 'Back up this chat’s settings.',
    run: (ctx) => {
      const file = store.fileFor(ctx.jid);
      if (!fs.existsSync(file)) return 'Nothing to back up yet — settings appear after you toggle a feature.';
      const data = fs.readFileSync(file);
      return { document: { buffer: data, mimetype: 'application/json', fileName: path.basename(file) }, caption: '💾 Settings backup · ' + (data.length / 1024).toFixed(1) + ' KB' };
    }
  },
  session: {
    cat: 'Security', desc: 'Show session/auth status.',
    owner: true,
    run: (ctx) => {
      let creds = '—';
      try {
        const f = path.join(config.authDir, 'creds.json');
        creds = fs.existsSync(f) ? 'active ✅' : 'not paired yet ⚠️';
      } catch (e) {}
      return '🔑 *Session*\nCredentials: ' + creds + '\nStorage: ' + config.authDir + '\n(Restart the bot after changing credentials.)';
    }
  }
};