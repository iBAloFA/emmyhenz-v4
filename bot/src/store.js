'use strict';
const fs = require('fs');
const path = require('path');
const { config, digits } = require('./config');

const DEFAULTS = {
  welcome: false,
  antilink: false,
  antidelete: false,
  antichannelfwd: false,
  antigroupstatus: false,
  chreact: false,
  autolike: false,
  autoview: false,
  autoreply: false,
  autoreplyText: 'I’m away right now, I’ll get back to you soon.',
  sudo: {},
  recent: []
};

function fileFor(jid) {
  return path.join(config.chatsDir, digits(jid) + '.json');
}

function load(jid) {
  try {
    const raw = JSON.parse(fs.readFileSync(fileFor(jid), 'utf8'));
    return Object.assign({}, DEFAULTS, raw);
  } catch (e) {
    return Object.assign({}, DEFAULTS);
  }
}

function save(jid, patch) {
  const cur = load(jid);
  const next = Object.assign({}, cur, patch);
  fs.mkdirSync(config.chatsDir, { recursive: true });
  fs.writeFileSync(fileFor(jid), JSON.stringify(next, null, 2));
  return next;
}

function grantSudo(jid, target, hours) {
  const cur = load(jid);
  cur.sudo = cur.sudo || {};
  cur.sudo[digits(target)] = Date.now() + (hours || 1) * 3600 * 1000;
  save(jid, { sudo: cur.sudo });
}

function hasSudo(jid, target) {
  const cur = load(jid);
  const until = (cur.sudo || {})[digits(target)];
  return !!until && until > Date.now();
}

module.exports = { DEFAULTS, load, save, grantSudo, hasSudo, fileFor };
