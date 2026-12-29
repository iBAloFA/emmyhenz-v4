'use strict';
const utility = require('./utility');
const ai = require('./ai');
const media = require('./media');
const downloader = require('./downloader');
const group = require('./group');
const automation = require('./automation');
const security = require('./security');
const owner = require('./owner');

const ALL = Object.assign({}, utility, ai, media, downloader, group, automation, security, owner);

const REG = {};
Object.keys(ALL).forEach((name) => {
  if (ALL[name] && typeof ALL[name].run === 'function') REG[name] = ALL[name];
});

module.exports = REG;
