'use strict';
const path = require('path');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');

function digits(jid) {
  return String(jid || '').replace(/\D/g, '');
}

const config = {
  prefix: process.env.PREFIX || '.',
  dataDir: DATA_DIR,
  authDir: path.join(DATA_DIR, 'auth'),
  chatsDir: path.join(DATA_DIR, 'chats'),
  owners: (process.env.OWNER_NUMBERS || '')
    .split(/[,\s]+/)
    .map(digits)
    .filter(Boolean),
  aiTimeoutMs: Number(process.env.AI_TIMEOUT_MS || 25000),
  siteUrl: process.env.SITE_URL || 'https://ibalofa.github.io/emmyhenz-v4/'
};

function isOwner(jid) {
  return config.owners.indexOf(digits(jid)) !== -1;
}

module.exports = { config, digits, isOwner };
