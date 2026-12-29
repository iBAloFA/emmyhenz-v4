/* EmmyHenz V4 — Smart Update: interactive layer */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SITE = 'https://ibalofa.github.io/emmyhenz-v4/';

  /* ============================================================
     CONFIG — the only block you edit to re-brand or connect WhatsApp
     botWhatsApp: digits with country code (e.g. '2348012345678').
       Set it and every chat reply gets a "Send the same in WhatsApp"
       link plus a WhatsApp button in the chat header. Leave empty to
       fall back to plain page-share buttons.
     socials: optional profile URLs shown as follow links.
     ============================================================ */
  var CONFIG = {
    botWhatsApp: '',
    socials: { x: '', facebook: '', telegram: '', instagram: '' },
    shareText: '🚀 EmmyHenz V4 Smart Update — 72 commands, HD downloads, live AI and more. Try it right on the page:'
  };

  function waURL(msg) {
    var num = String(CONFIG.botWhatsApp || '').replace(/\D/g, '');
    return 'https://wa.me/' + (num ? num + '?' : '?') + 'text=' + encodeURIComponent(msg || CONFIG.shareText + ' ' + SITE);
  }

  /* Short-link redirector: #/go/<base64url> -> stored URL */
  (function () {
    var m = /^#\/go\/([A-Za-z0-9_-]+)$/.exec(location.hash || '');
    if (!m) return;
    try {
      var b = m[1].replace(/-/g, '+').replace(/_/g, '/');
      while (b.length % 4) b += '=';
      var u = decodeURIComponent(escape(atob(b)));
      if (/^https?:\/\//i.test(u)) location.replace(u);
    } catch (e) {}
  })();

  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  };
  var truncate = function (s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1).trim() + '…' : s; };
  var hash = function (str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  var timeNow = function () {
    var t = new Date();
    return String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
  };

  /* ============================================================
     DATA
     ============================================================ */
  var CATS = [
    { id: 'downloader', label: 'Downloader' },
    { id: 'ai', label: 'AI' },
    { id: 'media', label: 'Media' },
    { id: 'group', label: 'Group Admin' },
    { id: 'automation', label: 'Automation' },
    { id: 'security', label: 'Security & Owner' },
    { id: 'utility', label: 'Utility' }
  ];
  var CAT_LABEL = {};
  CATS.forEach(function (c) { CAT_LABEL[c.id] = c.label; });

  var STATUS_LABEL = { new: 'New', fixed: 'Fixed', improved: 'Improved' };

  var COMMANDS = [
    /* ---------- Downloader (13) ---------- */
    { c: '.download', cat: 'downloader', s: 'new', d: 'Universal downloader — paste a link from 40+ sites and choose video or audio quality.', u: '.download <link>' },
    { c: '.tiktok', cat: 'downloader', s: 'fixed', d: 'TikTok videos in HD with no watermark and faster link resolution.', u: '.tiktok <link>' },
    { c: '.instagram', cat: 'downloader', s: 'fixed', d: 'Reels, posts, stories and carousels in full resolution.', u: '.instagram <link>' },
    { c: '.facebook', cat: 'downloader', s: 'fixed', d: 'Facebook videos and reels in HD, with no broken links.', u: '.facebook <link>' },
    { c: '.video', cat: 'downloader', s: 'fixed', d: 'Multi-platform video downloader with a quality picker.', u: '.video <link>' },
    { c: '.vv', cat: 'downloader', s: 'fixed', d: 'Opens view-once photos and videos reliably.', u: '.vv (reply to view-once)' },
    { c: '.vv2', cat: 'downloader', s: 'fixed', d: 'Second-generation view-once engine built for speed and HD video.', u: '.vv2 (reply to view-once)' },
    { c: '.hd', cat: 'downloader', s: 'new', d: 'Re-sends any compressed photo or video in original HD quality.', u: '.hd (reply to media)' },
    { c: '.play', cat: 'downloader', s: 'new', d: 'Searches YouTube and sends the audio as an MP3.', u: '.play <song>' },
    { c: '.song', cat: 'downloader', s: 'improved', d: 'Music search with album art and track details.', u: '.song <title>' },
    { c: '.x', cat: 'downloader', d: 'Saves videos and GIFs from X (Twitter) in original quality.', u: '.x <link>' },
    { c: '.pinterest', cat: 'downloader', d: 'Saves images and idea pins from Pinterest in original quality.', u: '.pinterest <link>' },
    { c: '.spotify', cat: 'downloader', p: true, d: 'Downloads tracks, albums and playlists from Spotify.', u: '.spotify <link>' },

    /* ---------- AI (10) ---------- */
    { c: '.ai', cat: 'ai', s: 'new', d: 'Chat with the built-in AI assistant — questions, ideas, essays and more.', u: '.ai <prompt>' },
    { c: '.imagine', cat: 'ai', s: 'new', d: 'Turns a text prompt into a generated image in seconds.', u: '.imagine <prompt>' },
    { c: '.enhance', cat: 'ai', s: 'new', d: 'AI-upscales blurry photos to crisp HD, up to 4× sharper.', u: '.enhance (reply to photo)' },
    { c: '.voice', cat: 'ai', s: 'new', d: 'Turns your text into a natural AI voice note.', u: '.voice <text>' },
    { c: '.translate', cat: 'ai', s: 'new', d: 'Translates replied text or any message into 100+ languages.', u: '.translate <lang> (reply to text)' },
    { c: '.summary', cat: 'ai', s: 'new', d: 'Summarizes long chats or forwarded essays into key points.', u: '.summary (reply to long text)' },
    { c: '.caption', cat: 'ai', s: 'new', d: 'Writes catchy captions and hashtags for your posts.', u: '.caption <topic>' },
    { c: '.code', cat: 'ai', s: 'new', d: 'Writes, explains and debugs code in any language.', u: '.code <question>' },
    { c: '.removebg', cat: 'ai', s: 'new', d: 'Removes image backgrounds in one tap.', u: '.removebg (reply to photo)' },
    { c: '.ocr', cat: 'ai', s: 'new', d: 'Extracts editable text from photos and screenshots.', u: '.ocr (reply to image)' },

    /* ---------- Media (5) ---------- */
    { c: '.sticker', cat: 'media', s: 'improved', d: 'Converts images, videos and GIFs to WhatsApp stickers.', u: '.sticker (reply to media)' },
    { c: '.toimg', cat: 'media', s: 'improved', d: 'Turns static or animated stickers back into images.', u: '.toimg (reply to sticker)' },
    { c: '.compress', cat: 'media', s: 'new', d: 'Shrinks large photos and videos with almost no visible quality loss.', u: '.compress (reply to media)' },
    { c: '.meme', cat: 'media', s: 'new', d: 'Adds top and bottom text to any photo and sends it back.', u: '.meme <top> | <bottom>' },
    { c: '.tomp3', cat: 'media', s: 'new', d: 'Extracts audio from a video as an MP3 file.', u: '.tomp3 (reply to video)' },

    /* ---------- Group Admin (16) ---------- */
    { c: '.antichannelfwd', cat: 'group', s: 'new', d: 'Automatically deletes messages forwarded from WhatsApp Channels.', u: '.antichannelfwd on/off' },
    { c: '.antigroupstatus', cat: 'group', s: 'fixed', d: 'Removes group-status mentions that ping the whole group.', u: '.antigroupstatus on/off' },
    { c: '.antilink', cat: 'group', s: 'improved', d: 'Deletes links from members and warns them automatically.', u: '.antilink on/off' },
    { c: '.antispam', cat: 'group', s: 'new', d: 'Rate-limits message floods and repeated spam bursts.', u: '.antispam on/off' },
    { c: '.welcome', cat: 'group', s: 'improved', d: 'Greets new members with a custom message or image.', u: '.welcome <message>' },
    { c: '.goodbye', cat: 'group', s: 'improved', d: 'Posts a farewell when a member leaves the group.', u: '.goodbye <message>' },
    { c: '.promote', cat: 'group', d: 'Gives admin rights to a member you reply to.', u: '.promote (reply to member)' },
    { c: '.demote', cat: 'group', d: 'Removes admin rights from a member.', u: '.demote (reply to member)' },
    { c: '.kick', cat: 'group', d: 'Removes a member from the group.', u: '.kick (reply to member)' },
    { c: '.tagall', cat: 'group', d: 'Mentions every member of the group at once.', u: '.tagall <message>' },
    { c: '.hidetag', cat: 'group', d: 'Mentions everyone silently without listing names.', u: '.hidetag <message>' },
    { c: '.mute', cat: 'group', d: 'Locks the chat so only admins can send messages.', u: '.mute <minutes>' },
    { c: '.unmute', cat: 'group', d: 'Unlocks a muted group chat.', u: '.unmute' },
    { c: '.groupinfo', cat: 'group', d: 'Shows group stats, admins and creation details.', u: '.groupinfo' },
    { c: '.pollvote', cat: 'group', s: 'fixed', d: 'Creates polls and records votes — results now tally correctly.', u: '.pollvote <question | option1 | option2>' },
    { c: '.chreact', cat: 'group', s: 'fixed', d: 'Auto-reacts to WhatsApp Channel posts with your chosen emoji.', u: '.chreact <emoji>' },

    /* ---------- Automation (11) ---------- */
    { c: '.fwd', cat: 'automation', s: 'fixed', d: 'Forwards messages across chats and channels — no duplicates.', u: '.fwd <from> <to>' },
    { c: '.antidelete', cat: 'automation', s: 'new', d: 'Recovers messages that were deleted in your chats.', u: '.antidelete on/off' },
    { c: '.autoview', cat: 'automation', s: 'new', d: 'Views every status update the moment it arrives.', u: '.autoview on/off' },
    { c: '.autolike', cat: 'automation', s: 'new', d: 'Reacts to friends\u2019 statuses with an emoji you choose.', u: '.autolike <emoji>' },
    { c: '.autoread', cat: 'automation', s: 'new', d: 'Marks incoming messages as read automatically.', u: '.autoread on/off' },
    { c: '.autoreply', cat: 'automation', s: 'new', d: 'AI auto-replies while you\u2019re away, in your own tone.', u: '.autoreply <message>' },
    { c: '.autotranslate', cat: 'automation', s: 'new', d: 'Translates incoming messages in a chat automatically.', u: '.autotranslate <lang>' },
    { c: '.autodl', cat: 'automation', s: 'new', d: 'Auto-downloads media when a supported link is posted.', u: '.autodl on/off' },
    { c: '.schedule', cat: 'automation', s: 'new', d: 'Schedules messages and media to be sent later.', u: '.schedule <time> <message>' },
    { c: '.remind', cat: 'automation', s: 'new', d: 'Sets quick reminders in chat so nothing slips.', u: '.remind <time> <task>' },
    { c: '.afk', cat: 'automation', s: 'new', d: 'Sets an away status that auto-replies until you\u2019re back.', u: '.afk <reason>' },

    /* ---------- Security & Owner (5) ---------- */
    { c: '.password', cat: 'security', s: 'fixed', d: 'Locks sensitive commands behind a passphrase and generates strong passwords.', u: '.password <length> | .password set <pass>' },
    { c: '.sudo', cat: 'security', s: 'fixed', d: 'Grants or revokes elevated access for trusted users.', u: '.sudo <@user>' },
    { c: '.antibot', cat: 'security', d: 'Blocks other bots from replying in your groups.', u: '.antibot on/off' },
    { c: '.backup', cat: 'security', s: 'new', d: 'Backs up bot settings and command preferences.', u: '.backup' },
    { c: '.session', cat: 'security', s: 'new', d: 'Lists paired devices and active bot sessions.', u: '.session' },

    /* ---------- Utility (12) ---------- */
    { c: '.menu', cat: 'utility', s: 'improved', d: 'Full, organised command menu with every category.', u: '.menu' },
    { c: '.help', cat: 'utility', d: 'Quick usage help for any command.', u: '.help <command>' },
    { c: '.ping', cat: 'utility', d: 'Checks bot response speed and uptime.', u: '.ping' },
    { c: '.qr', cat: 'utility', d: 'Generates a QR code from any text or link.', u: '.qr <text>' },
    { c: '.shorten', cat: 'utility', d: 'Shortens long URLs before you share them.', u: '.shorten <url>' },
    { c: '.weather', cat: 'utility', d: 'Current weather and short forecast for any city.', u: '.weather <city>' },
    { c: '.calc', cat: 'utility', d: 'Solves maths expressions instantly.', u: '.calc <expression>' },
    { c: '.whois', cat: 'utility', d: 'Shows profile picture, bio and account info.', u: '.whois (reply or @user)' },
    { c: '.getpp', cat: 'utility', d: 'Fetches anyone\u2019s profile picture in HD.', u: '.getpp (reply or @user)' },
    { c: '.vcf', cat: 'utility', d: 'Creates a shareable contact card.', u: '.vcf <name> | <number>' },
    { c: '.screenshot', cat: 'utility', d: 'Takes a full-page screenshot of any website.', u: '.screenshot <url>' },
    { c: '.ip', cat: 'utility', d: 'Shows country, ISP and network details for an IP address.', u: '.ip <address>' }
  ];

  var SECTIONS = [
    { id: 'update', label: 'What\u2019s new in V4', desc: 'New commands, fixes and upgrades' },
    { id: 'commands', label: 'Command library', desc: 'Search all ' + COMMANDS.length + ' commands' },
    { id: 'demo', label: 'Live chat', desc: 'Chat with the bot right here' },
    { id: 'features', label: 'Features', desc: 'Why V4 feels different' },
    { id: 'pricing', label: 'Plans', desc: 'Free, Premium and Lifetime' },
    { id: 'setup', label: 'Setup guide', desc: 'Link WhatsApp in three steps' },
    { id: 'changelog', label: 'Changelog', desc: 'The road to V4' },
    { id: 'faq', label: 'FAQ', desc: 'Quick answers' }
  ];

  var BROADCAST = [
    '*`EMMYHENZ V4 SMART UPDATE`* 🚀',
    '',
    '> New Commands ✨',
    '',
    '- .download',
    '- .antichannelfwd',
    '- .ai | .imagine | .voice | .translate',
    '- .enhance | .schedule | .antidelete | .autoreply',
    '',
    '> Fixed & Improved ✅',
    '',
    ' •   *.vv | .vv2 fixed🔥🐦‍🔥*',
    '- .tiktok',
    '- .instagram',
    '- .facebook',
    '- .video',
    '- .fwd',
    '- .password',
    '- .sudo',
    '- .antigroupstatus',
    '- .chreact',
    '- .pollvote',
    '',
    '> Also New 🎁',
    '',
    '- Videos & photos now arrive in HD',
    '- Bigger files (up to 1GB on Premium)',
    '- More free uses for free users',
    '- Faster chats on the website & app',
    '- ' + COMMANDS.length + ' commands across ' + CATS.length + ' categories',
    '',
    '> ' + SITE
  ].join('\n');

  /* ============================================================
     TOAST + COPY
     ============================================================ */
  var toastEl = $('#toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2000);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-200px;left:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  /* ============================================================
     HEADER, THEME, SCROLL PROGRESS, SPY
     ============================================================ */
  var header = $('#siteHeader');
  var navToggle = $('#navToggle');
  var scrollBar = $('#progressBar');

  function closeNav() {
    if (!header) return;
    header.classList.remove('nav-open');
    if (navToggle) { navToggle.setAttribute('aria-expanded', 'false'); navToggle.setAttribute('aria-label', 'Open menu'); }
  }
  if (navToggle) {
    navToggle.addEventListener('click', function () {
      var open = header.classList.toggle('nav-open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
  }
  var navLinks = $$('#primaryNav a');
  navLinks.forEach(function (a) { a.addEventListener('click', closeNav); });
  document.addEventListener('click', function (e) {
    if (header && header.classList.contains('nav-open') && !e.target.closest('#siteHeader')) closeNav();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeNav();
  });

  var themeToggle = $('#themeToggle');
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('eh-theme', theme); } catch (e) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f1faf5' : '#040b08');
  }
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
    });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle('scrolled', y > 8);
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      if (scrollBar) scrollBar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ============================================================
     REVEAL + COUNTERS
     ============================================================ */
  var revealEls = $$('.reveal');
  if (REDUCED || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); revealObs.unobserve(entry.target); }
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { revealObs.observe(el); });
  }

  var counters = $$('[data-count]');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    if (REDUCED) { el.textContent = target + suffix; return; }
    var start = null, dur = 900;
    function tick(now) {
      if (start === null) start = now;
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window && counters.length) {
    var countObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { runCounter(entry.target); countObs.unobserve(entry.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { countObs.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  var spySections = ['update', 'commands', 'demo', 'features', 'pricing', 'setup', 'faq'];
  if ('IntersectionObserver' in window) {
    var spyObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + id); });
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    spySections.forEach(function (id) { var el = document.getElementById(id); if (el) spyObs.observe(el); });
  }

  /* ============================================================
     MARQUEE
     ============================================================ */
  var marqueeTrack = $('#marqueeTrack');
  if (marqueeTrack) {
    var marqueeItems = ['.menu', '.download', '.tiktok', '.instagram', '.facebook', '.vv', '.vv2', '.hd', '.ai', '.imagine', '.voice', '.enhance', '.translate', '.antichannelfwd', '.antidelete', '.antigroupstatus', '.pollvote', '.chreact', '.fwd', '.schedule', '.password', '.sudo', '.welcome', '.play', '.sticker', '.weather', '.calc'];
    var html = marqueeItems.concat(marqueeItems).map(function (c) {
      return '<span class="marquee-item">' + esc(c) + '</span>';
    }).join('');
    marqueeTrack.innerHTML = html;
  }

  /* ============================================================
     COMMAND EXPLORER
     ============================================================ */
  var cmdGrid = $('#cmdGrid');
  var cmdSearch = $('#cmdSearch');
  var cmdCount = $('#cmdCount');
  var cmdEmpty = $('#cmdEmpty');
  var cmdReset = $('#cmdReset');
  var cmdEmptyReset = $('#cmdEmptyReset');
  var filterChips = $('#filterChips');
  var activeCat = 'all';
  var query = '';

  function cardHTML(cmd, idx) {
    var badges = [];
    if (cmd.s) badges.push('<span class="badge badge-' + cmd.s + '">' + STATUS_LABEL[cmd.s] + '</span>');
    if (cmd.p) badges.push('<span class="badge badge-premium">Premium</span>');
    return '<button class="cmd-card" type="button" data-cmd="' + esc(cmd.c) + '" style="animation-delay:' + Math.min(idx * 16, 170) + 'ms" aria-label="Copy command ' + esc(cmd.c) + '. ' + esc(cmd.d) + '">' +
      '<span class="cmd-head"><code class="cmd-name">' + esc(cmd.c) + '</code><span class="cmd-badges">' + badges.join('') + '</span></span>' +
      '<span class="cmd-desc">' + esc(cmd.d) + '</span>' +
      '<span class="cmd-foot"><code class="cmd-usage">' + esc(cmd.u) + '</code><span class="cmd-copy"><svg class="ic" aria-hidden="true"><use href="#i-copy"/></svg><span>Copy</span></span></span>' +
      '</button>';
  }

  function renderCommands() {
    if (!cmdGrid) return;
    var tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var list = COMMANDS.filter(function (cmd) {
      if (activeCat !== 'all' && cmd.cat !== activeCat) return false;
      if (!tokens.length) return true;
      var hay = (cmd.c + ' ' + cmd.d + ' ' + cmd.u + ' ' + CAT_LABEL[cmd.cat] + ' ' + (cmd.s || '') + (cmd.p ? ' premium' : '')).toLowerCase();
      return tokens.every(function (t) { return hay.indexOf(t) !== -1; });
    });
    cmdGrid.innerHTML = list.map(cardHTML).join('');
    cmdGrid.hidden = list.length === 0;
    if (cmdEmpty) cmdEmpty.hidden = list.length !== 0;
    if (cmdCount) cmdCount.textContent = 'Showing ' + list.length + ' of ' + COMMANDS.length;
    var filtered = activeCat !== 'all' || tokens.length > 0;
    if (cmdReset) cmdReset.hidden = !filtered;
    $$('.fchip', filterChips).forEach(function (chip) {
      chip.setAttribute('aria-selected', String(chip.getAttribute('data-cat') === activeCat));
    });
  }

  if (filterChips) {
    var chipDefs = [{ id: 'all', label: 'All', n: COMMANDS.length }].concat(CATS.map(function (c) {
      return { id: c.id, label: c.label, n: COMMANDS.filter(function (x) { return x.cat === c.id; }).length };
    }));
    filterChips.innerHTML = chipDefs.map(function (c) {
      return '<button class="fchip" type="button" role="tab" data-cat="' + c.id + '" aria-selected="' + (c.id === 'all') + '">' + esc(c.label) + ' <span class="n">' + c.n + '</span></button>';
    }).join('');
    filterChips.addEventListener('click', function (e) {
      var chip = e.target.closest('.fchip');
      if (!chip) return;
      activeCat = chip.getAttribute('data-cat');
      renderCommands();
    });
  }

  if (cmdSearch) {
    cmdSearch.addEventListener('input', function () {
      query = cmdSearch.value;
      renderCommands();
    });
  }
  function resetExplorer() {
    activeCat = 'all';
    query = '';
    if (cmdSearch) cmdSearch.value = '';
    renderCommands();
  }
  if (cmdReset) cmdReset.addEventListener('click', resetExplorer);
  if (cmdEmptyReset) cmdEmptyReset.addEventListener('click', function () { resetExplorer(); if (cmdSearch) cmdSearch.focus(); });

  if (cmdGrid) {
    cmdGrid.addEventListener('click', function (e) {
      var card = e.target.closest('.cmd-card');
      if (!card) return;
      var cmd = card.getAttribute('data-cmd');
      copyText(cmd).then(function (ok) {
        if (!ok) { toast('Could not copy — long-press the command to copy'); return; }
        card.classList.add('copied');
        var label = card.querySelector('.cmd-copy span');
        if (label) label.textContent = 'Copied';
        toast('Copied ' + cmd);
        setTimeout(function () {
          card.classList.remove('copied');
          if (label) label.textContent = 'Copy';
        }, 1300);
      });
    });
  }
  renderCommands();

  /* "/" focuses explorer search */
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (palette && !palette.hidden) return;
    e.preventDefault();
    var section = document.getElementById('commands');
    if (section) section.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
    if (cmdSearch) setTimeout(function () { cmdSearch.focus({ preventScroll: true }); }, REDUCED ? 0 : 380);
  });

  /* data-copy buttons (what's new chips, cmd-lines, etc.) */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-copy]');
    if (!el) return;
    var text = el.getAttribute('data-copy');
    copyText(text).then(function (ok) { toast(ok ? 'Copied ' + text : 'Could not copy'); });
  });

  /* ============================================================
     CHAT HELPERS
     ============================================================ */
  function createMsg(role, html) {
    var wrap = document.createElement('div');
    wrap.className = 'msg ' + role;
    var bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.innerHTML = html + '<span class="meta">' + timeNow() + (role === 'user' ? ' ✓✓' : '') + '</span>';
    wrap.appendChild(bubble);
    return wrap;
  }
  function createTyping() {
    var wrap = document.createElement('div');
    wrap.className = 'msg bot';
    wrap.innerHTML = '<div class="bubble"><span class="typing-bubble"><i></i><i></i><i></i></span></div>';
    return wrap;
  }
  function trimChat(chat, max) {
    while (chat.children.length > max) chat.removeChild(chat.firstElementChild);
  }
  function scrollChat(chat) { chat.scrollTop = chat.scrollHeight; }

  /* ============================================================
     HERO PHONE ANIMATION
     ============================================================ */
  var heroChat = $('#heroChat');
  var HERO_SCRIPT = [
    { role: 'user', text: '.vv2' },
    { role: 'bot', html: '<span class="bub-title">👁️ View-once opened</span>HD video · 9.8 MB — saved to your chat ✅' },
    { role: 'user', text: '.tiktok https://vt.tiktok.com/ZS6demo/' },
    { role: 'bot', html: '<span class="bub-title">🎬 TikTok · 1080p</span><span class="bub-row"><span>Quality</span><b>HD · no watermark</b></span><span class="bub-row"><span>Size</span><b>14.2 MB</b></span><span class="bub-progress"><i></i></span>' },
    { role: 'user', text: '.ai Draft a short leave request' },
    { role: 'bot', html: '<span class="bub-title">📝 Here you go</span><span class="bub-quote">“Hi, I\u2019d like to request leave from Monday to Wednesday. I\u2019ll hand over my tasks before I go.”</span>Want it shorter or more formal?' },
    { role: 'user', text: '.antichannelfwd on' },
    { role: 'bot', html: '🛡️ <strong>Channel forwards</strong> will now be deleted automatically in this group.' },
    { role: 'user', text: '.download https://…/video' },
    { role: 'bot', html: '<span class="bub-title">⬇️ Download complete</span><span class="bub-row"><span>Format</span><b>MP4 · 1080p</b></span><span class="bub-row"><span>Size</span><b>48.6 MB</b></span>' },
    { role: 'user', text: '.imagine neon Lagos skyline' },
    { role: 'bot', html: '<span class="bub-title">🎨 Image generated</span><span class="bub-art" style="background:linear-gradient(135deg,#0b1f4d,#7b2ff7 45%,#ff6ec7)"><span>“neon Lagos skyline” · 1024×1024</span></span>' }
  ];

  function initHeroChat() {
    if (!heroChat) return;
    if (REDUCED) {
      HERO_SCRIPT.slice(-4).forEach(function (st) {
        heroChat.appendChild(createMsg(st.role, st.html || esc(st.text)));
      });
      scrollChat(heroChat);
      return;
    }
    (async function loop() {
      for (;;) {
        heroChat.innerHTML = '';
        trimChat(heroChat, 0);
        await sleep(450);
        for (var i = 0; i < HERO_SCRIPT.length; i++) {
          var st = HERO_SCRIPT[i];
          if (st.role === 'user') {
            await sleep(480);
            heroChat.appendChild(createMsg('user', esc(st.text)));
            trimChat(heroChat, 8);
            scrollChat(heroChat);
            await sleep(950);
          } else {
            var typing = createTyping();
            heroChat.appendChild(typing);
            scrollChat(heroChat);
            await sleep(750 + (st.html.length % 5) * 90);
            typing.remove();
            heroChat.appendChild(createMsg('bot', st.html));
            trimChat(heroChat, 8);
            scrollChat(heroChat);
            await sleep(1150);
          }
        }
        await sleep(2800);
      }
    })();
  }
  initHeroChat();

  /* ============================================================
     LIVE CHAT ENGINE
     ============================================================ */
  var demoChat = $('#demoChat');
  var demoForm = $('#demoForm');
  var demoInput = $('#demoInput');
  var demoStatus = $('#demoStatus');
  var demoClear = $('#demoClear');
  var demoBusy = false;
  var demoHistory = [];
  var historyIdx = -1;

  var DEMO_WELCOME = '👋 Hi! I\u2019m <strong>EmmyHenz V4</strong> — online and ready. Type <code>.menu</code> to see all ' + COMMANDS.length + ' commands or tap a suggestion to jump right in.';

  function appendDemo(role, html) {
    demoChat.appendChild(createMsg(role, html));
    trimChat(demoChat, 80);
    scrollChat(demoChat);
  }
  function resetDemo() {
    if (!demoChat) return;
    demoChat.innerHTML = '';
    historyIdx = -1;
    appendDemo('bot', DEMO_WELCOME);
    if (demoStatus) demoStatus.textContent = 'online · replies instantly';
  }
  function setDemoBusy(b) {
    demoBusy = b;
    if (demoInput) demoInput.disabled = b;
    var sendBtn = demoForm ? demoForm.querySelector('.demo-send') : null;
    if (sendBtn) sendBtn.disabled = b;
    if (demoStatus) demoStatus.textContent = b ? 'typing…' : 'online · replies instantly';
  }

  var T_PREFIX = '<span class="bub-title">';
  function row(k, v) { return '<span class="bub-row"><span>' + k + '</span><b>' + v + '</b></span>'; }
  function progressBar() { return '<span class="bub-progress"><i></i></span>'; }
  function demoHint(t) { return '<span style="display:block;margin-top:5px;font-size:11px;opacity:.65">' + t + '</span>'; }

  function hostOf(url) {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return 'link'; }
  }

  /* Real network helpers (used by the live chat) */
  function fetchWithTimeout(url, opts, ms) {
    opts = opts || {};
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    if (ctrl) opts.signal = ctrl.signal;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, ms || 15000) : null;
    return fetch(url, opts).then(function (res) {
      if (timer) clearTimeout(timer);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res;
    }, function (err) { if (timer) clearTimeout(timer); throw err; });
  }
  function fetchJSON(url, ms) {
    return fetchWithTimeout(url, {}, ms).then(function (r) { return r.json(); });
  }
  function fetchText(url, ms) {
    return fetchWithTimeout(url, {}, ms).then(function (r) { return r.text(); });
  }

  /* Persistent bot state (toggles saved across sessions) */
  function botState() {
    try { return JSON.parse(localStorage.getItem('eh-bot-state') || '{}') || {}; } catch (e) { return {}; }
  }
  function saveBotState(patch) {
    var s = botState();
    Object.keys(patch).forEach(function (k) { s[k] = patch[k]; });
    try { localStorage.setItem('eh-bot-state', JSON.stringify(s)); } catch (e) {}
  }

  function toggleHandler(cmd, label, onText, offText) {
    return function (args) {
      var v = (args || '').trim().toLowerCase();
      var cur = !!botState()[cmd];
      if (!v) {
        return '🛡️ <strong>' + label + '</strong> is currently <strong>' + (cur ? 'ON' : 'OFF') + '</strong>.<br>Usage: <code>.' + cmd + ' on</code> or <code>.' + cmd + ' off</code>';
      }
      if (v !== 'on' && v !== 'off') return 'Usage: <code>.' + cmd + ' on</code> or <code>.' + cmd + ' off</code>';
      var on = v !== 'off';
      saveBotState((function () { var p = {}; p[cmd] = on; return p; })());
      return on
        ? '🛡️ <strong>' + label + '</strong> is now <strong>ON</strong> ✅<br>' + onText
        : '🛡️ <strong>' + label + '</strong> is now <strong>OFF</strong>.<br>' + offText;
    };
  }

  /* Lightweight markdown -> chat HTML for AI answers */
  function formatAI(text) {
    var s = esc(String(text || '').trim());
    s = s.replace(/```[a-z0-9]*\n?([\s\S]*?)```/gi, function (_, code) { return '<code style="display:block;white-space:pre-wrap;padding:7px 9px;margin:5px 0">' + code.trim() + '</code>'; });
    s = s.replace(/`([^`\n]+)`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/^#{1,6}\s*(.+)$/gm, '<strong>$1</strong>');
    s = s.replace(/\n{3,}/g, '\n\n').replace(/\n/g, '<br>');
    return s;
  }

  function localAI(q, err) {
    var a = q.toLowerCase();
    if (a.indexOf('smart update') !== -1) {
      return '• EmmyHenz V4 adds ' + COMMANDS.length + ' commands, HD everything and files up to 1 GB on Premium.<br>• .vv / .vv2, downloads and AI tools were rebuilt for speed and reliability.';
    }
    if (a.indexOf('vv') !== -1) {
      return '• <code>.vv</code> opens view-once photos and short videos.<br>• <code>.vv2</code> is the faster second-gen engine with HD video support.';
    }
    return aiErr(err) + ' You can also send <code>.menu</code> to explore every command.';
  }

  function aiErr(e) {
    if (e && e.retry) return '⏳ The free AI service is cooling down — try again in about ' + e.retry + 's (free tier allows one reply every 45 seconds per network).';
    return '⚠️ Couldn\u2019t reach the AI service right now. Try again in a moment.';
  }

  async function askAI(prompt, ms) {
    var clean = prompt + '\n\n(Answer for a WhatsApp chat: concise, helpful, plain text, short paragraphs, no headings.)';
    var models = ['openai', 'gpt-oss-20b', 'openai'];
    var out = '';
    for (var attempt = 0; attempt < models.length; attempt++) {
      var ctrl = new AbortController();
      var timer = setTimeout(function () { ctrl.abort(); }, ms || 25000);
      var rateErr = null;
      try {
        var res = await fetch('https://text.pollinations.ai/openai?t=' + Date.now() + '-' + attempt, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: models[attempt], messages: [{ role: 'user', content: clean }] }),
          signal: ctrl.signal
        });
        if (res.status === 402 || res.status === 429) {
          var info = null;
          try { info = await res.json(); } catch (e2) {}
          var wait = info && info.error && /Retry after (\d+)s/i.exec(info.error.message || '');
          rateErr = new Error('ai rate limited');
          rateErr.retry = wait ? parseInt(wait[1], 10) : 45;
        } else if (res.ok) {
          var data = await res.json();
          out = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
        }
      } catch (e) {}
      finally { clearTimeout(timer); }
      if (rateErr) throw rateErr;
      out = String(out || '').trim();
      if (out && !/^\s*(error|payment|unauthorized|rate)/i.test(out) && out.length <= 6000) return out;
      out = '';
      if (attempt < models.length - 1) await new Promise(function (r) { setTimeout(r, 450); });
    }
    throw new Error('ai unavailable');
  }

  /* Poll store (live voting) */
  var polls = {};
  var pollSeq = 0;
  function pollHTML(id) {
    var p = polls[id];
    var total = p.votes.reduce(function (a, b) { return a + b; }, 0) || 1;
    var bars = p.opts.map(function (o, i) {
      var pct = Math.round(p.votes[i] * 100 / total);
      var voted = p.mine === i ? ' voted' : '';
      return '<button type="button" class="poll-opt' + voted + '" data-poll="' + id + '" data-opt="' + i + '"><span class="poll-bar"><i style="width:' + pct + '%"></i><span>' + esc(o) + ' · ' + pct + '%</span></span></button>';
    }).join('');
    return '<span class="poll-q">📊 ' + esc(truncate(p.q, 50)) + '</span>' + bars +
      '<span class="poll-meta">' + (p.mine != null ? 'You voted for ' + esc(p.opts[p.mine]) + ' · ' : 'Tap an option to vote · ') + total + ' vote' + (total === 1 ? '' : 's') + '</span>';
  }

  /* Reminders / scheduled messages that actually fire in this chat */
  function msUntil(hhmm) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '').trim());
    if (!m) return null;
    var h = parseInt(m[1], 10), mi = parseInt(m[2], 10);
    if (h > 23 || mi > 59) return null;
    var now = new Date();
    var t = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, mi, 0, 0);
    if (t.getTime() <= now.getTime()) t.setDate(t.getDate() + 1);
    return t.getTime() - now.getTime();
  }
  function fmtWait(ms) {
    var mins = Math.round(ms / 60000);
    if (mins < 1) return 'less than a minute';
    if (mins < 60) return mins + ' min';
    var h = Math.floor(mins / 60), r = mins % 60;
    return h + 'h' + (r ? ' ' + r + 'm' : '');
  }
  function scheduleTimer(ms, html) {
    setTimeout(function () { appendDemo('bot', html); }, ms);
  }

  /* Safe maths evaluator (recursive descent, no eval) */
  function evalExpr(src) {
    var s = String(src).replace(/[×✕]/g, '*').replace(/[÷]/g, '/').replace(/\s+/g, '');
    var i = 0;
    function peek() { return s[i]; }
    function parseExpr() {
      var v = parseTerm();
      while (peek() === '+' || peek() === '-') { var op = s[i++]; var r = parseTerm(); v = op === '+' ? v + r : v - r; }
      return v;
    }
    function parseTerm() {
      var v = parsePower();
      while (peek() === '*' || peek() === '/' || peek() === '%') {
        var op = s[i++]; var r = parsePower();
        v = op === '*' ? v * r : op === '/' ? v / r : v % r;
      }
      return v;
    }
    function parsePower() {
      var v = parseUnary();
      if (peek() === '^') { i++; var r = parsePower(); v = Math.pow(v, r); }
      return v;
    }
    function parseUnary() {
      if (peek() === '-') { i++; return -parseUnary(); }
      if (peek() === '+') { i++; return parseUnary(); }
      return parseAtom();
    }
    function parseAtom() {
      if (peek() === '(') {
        i++;
        var v = parseExpr();
        if (s[i] !== ')') throw new Error('paren');
        i++;
        return v;
      }
      var m = /^(?:\d+(?:\.\d+)?|\.\d+)/.exec(s.slice(i));
      if (!m) throw new Error('num');
      i += m[0].length;
      return parseFloat(m[0]);
    }
    if (!s) throw new Error('empty');
    var out = parseExpr();
    if (i !== s.length || !isFinite(out)) throw new Error('bad');
    return out;
  }

  function randInt(n) {
    if (window.crypto && crypto.getRandomValues) {
      var buf = new Uint32Array(1);
      crypto.getRandomValues(buf);
      return buf[0] % n;
    }
    return Math.floor(Math.random() * n);
  }
  function genPassword(len) {
    var sets = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnopqrstuvwxyz', '23456789', '!@#$%&*?'];
    var all = sets.join('');
    var out = sets.map(function (set) { return set[randInt(set.length)]; });
    while (out.length < len) out.push(all[randInt(all.length)]);
    for (var i = out.length - 1; i > 0; i--) {
      var j = randInt(i + 1);
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out.slice(0, len).join('');
  }

  var ART_GRADIENTS = [
    'linear-gradient(135deg,#0b1f4d,#7b2ff7 45%,#ff6ec7)',
    'linear-gradient(135deg,#022c22,#00c896 50%,#d9ff7a)',
    'linear-gradient(135deg,#1a0b2e,#e6398d 50%,#ffb347)',
    'linear-gradient(135deg,#071b3a,#1f8fff 50%,#9dffcf)'
  ];

  var PHRASES = {
    'good morning': { french: 'Bonjour', spanish: 'Buenos días', yoruba: 'Ẹ káàárọ̀', hausa: 'Barka da safiya', igbo: 'Ụtụtụ ọma', german: 'Guten Morgen' },
    'thank you': { french: 'Merci', spanish: 'Gracias', yoruba: 'Ẹ ṣé', hausa: 'Na gode', igbo: 'Daalụ', german: 'Danke' },
    'hello': { french: 'Bonjour', spanish: 'Hola', yoruba: 'Ẹ n lẹ', hausa: 'Sannu', igbo: 'Ndeewo', german: 'Hallo' },
    'welcome': { french: 'Bienvenue', spanish: 'Bienvenido', yoruba: 'Ẹ káàbọ̀', hausa: 'Barka da zuwa', igbo: 'Nnọọ', german: 'Willkommen' }
  };

  function downloadCard(title, rows, note) {
    return [
      { html: T_PREFIX + title + '</span>' + rows.join('') + progressBar() + (note ? demoHint(note) : ''), delay: 900 },
      { html: '✅ <strong>Delivered in HD</strong> — saved to your chat.', delay: 520 }
    ];
  }

  var TOGGLES = {
    antichannelfwd: toggleHandler('antichannelfwd', 'Anti-channel-forward', 'Messages forwarded from WhatsApp Channels will be deleted automatically.', 'Channel forwards are allowed again.'),
    antigroupstatus: toggleHandler('antigroupstatus', 'Anti-group-status', 'Group-status mentions that ping everyone will be removed instantly.', 'Group-status mentions are allowed again.'),
    antilink: toggleHandler('antilink', 'Anti-link', 'Links from members will be deleted and they\u2019ll get a private warning.', 'Members can send links again.'),
    antispam: toggleHandler('antispam', 'Anti-spam', 'Floods and repeated messages will be rate-limited automatically.', 'Spam filtering is off.'),
    antibot: toggleHandler('antibot', 'Anti-bot', 'Other bots will be blocked from replying in your groups.', 'Other bots are allowed again.'),
    antidelete: toggleHandler('antidelete', 'Anti-delete', 'Deleted messages will be recovered and shown in chat.', 'Deleted messages are no longer recovered.'),
    autoview: toggleHandler('autoview', 'Auto-view statuses', 'Every status update will be viewed the moment it arrives.', 'Statuses will wait for you.'),
    autoread: toggleHandler('autoread', 'Auto-read', 'Incoming messages will be marked as read automatically.', 'Messages stay unread until you open them.'),
    autodl: toggleHandler('autodl', 'Auto-download', 'Media from supported links will download as soon as a link is posted.', 'Links will wait for a command.')
  };

  var DEMO = {
    menu: function () {
      return '<span class="bub-menu"><span class="mh">🚀 EMMYHENZ V4 — MENU</span>' +
        '<span class="cat">⬇️ Downloader</span><span class="mi">.download · .tiktok · .instagram · .facebook · .video · .vv · .vv2 · .hd</span>' +
        '<span class="cat">🤖 AI</span><span class="mi">.ai · .imagine · .enhance · .voice · .translate · .summary</span>' +
        '<span class="cat">🖼️ Media</span><span class="mi">.sticker · .toimg · .compress · .meme · .tomp3</span>' +
        '<span class="cat">👥 Group Admin</span><span class="mi">.antichannelfwd · .antigroupstatus · .antilink · .welcome · .pollvote</span>' +
        '<span class="cat">⚙️ Automation</span><span class="mi">.antidelete · .autoview · .autoreply · .schedule · .remind · .fwd</span>' +
        '<span class="cat">🛡️ Security &amp; Owner</span><span class="mi">.password · .sudo · .backup · .session</span>' +
        '<span class="cat">🧰 Utility</span><span class="mi">.menu · .plan · .help · .ping · .qr · .weather · .calc · .vcf</span>' +
        demoHint('…and more — ' + COMMANDS.length + ' commands in total. Use .help &lt;command&gt;.') + '</span>';
    },
    help: function (args) {
      if (!args) return 'Send <code>.help &lt;command&gt;</code> for usage — e.g. <code>.help .tiktok</code>.';
      var name = args.trim().toLowerCase().split(/\s+/)[0];
      if (name.charAt(0) !== '.') name = '.' + name;
      var cmd = COMMANDS.filter(function (c) { return c.c === name; })[0];
      if (!cmd) return 'I couldn\u2019t find <code>' + esc(name) + '</code>. Try <code>.menu</code> to see everything.';
      return '<strong>' + esc(cmd.c) + '</strong> · ' + esc(CAT_LABEL[cmd.cat]) + '<br>' + esc(cmd.d) + '<br><br>Usage: <code>' + esc(cmd.u) + '</code>';
    },
    ping: function () {
      var ms = (0.3 + Math.random() * 0.35).toFixed(2);
      return '⚡ <strong>Pong!</strong> ' + ms + 's<br>' + row('Server', 'Lagos edge') + row('Version', 'v4.0 Smart Update') + row('Status', 'All systems normal');
    },
    download: function (args) {
      if (!args) return 'Paste a link after the command: <code>.download &lt;link&gt;</code>';
      return downloadCard('⬇️ Download complete', [
        row('Source', esc(hostOf(args))), row('Best quality', '1080p · MP4'), row('Size', '48.6 MB'), row('Audio option', 'add --audio')
      ]);
    },
    tiktok: function (args) {
      if (!args) return 'Send a TikTok link: <code>.tiktok &lt;link&gt;</code>';
      return downloadCard('🎬 TikTok · 1080p', [
        row('Quality', 'HD · no watermark'), row('Format', 'MP4'), row('Size', '14.2 MB')
      ]);
    },
    instagram: function (args) {
      if (!args) return 'Send an Instagram link: <code>.instagram &lt;link&gt;</code>';
      return downloadCard('📸 Instagram Reel', [
        row('Resolution', '1080p · full quality'), row('Format', 'MP4'), row('Size', '6.8 MB')
      ]);
    },
    facebook: function (args) {
      if (!args) return 'Send a Facebook link: <code>.facebook &lt;link&gt;</code>';
      return downloadCard('📘 Facebook Video', [
        row('Quality', 'HD 1080p'), row('Format', 'MP4'), row('Size', '22.4 MB')
      ]);
    },
    video: function (args) {
      if (!args) return 'Send a link: <code>.video &lt;link&gt;</code>';
      return downloadCard('🎞️ Video ready', [
        row('Source', esc(hostOf(args))), row('Quality', '1080p · MP4'), row('Size', '31.7 MB')
      ]);
    },
    vv: function () {
      return '👁️ <strong>View-once opened</strong> by <code>.vv</code><br>Full-quality photo saved to your chat ✅';
    },
    vv2: function () {
      return '👁️ <strong>View-once opened</strong> by <code>.vv2</code><br>HD video · 9.8 MB — saved to your chat ✅';
    },
    hd: function () {
      return '🖼️ <strong>Original quality restored</strong> ✅<br>' + row('Resolution', '4096×3072') + row('Size', '3.2 MB');
    },
    play: function (args) {
      if (!args) return 'What should I play? e.g. <code>.play Blinding Lights</code>';
      return downloadCard('🎵 ' + esc(truncate(args, 34)), [
        row('Format', 'MP3 · 320 kbps'), row('Duration', '03:42'), row('Size', '8.4 MB')
      ]);
    },
    song: function (args) {
      if (!args) return 'Search a song: <code>.song <title></code>';
      return '🎧 <strong>' + esc(truncate(args, 34)) + '</strong><br>' + row('Format', 'MP3 · 320 kbps') + row('Bitrate', 'High fidelity') + row('Status', 'Ready to send');
    },
    x: function (args) {
      if (!args) return 'Send a post link: <code>.x &lt;link&gt;</code>';
      return downloadCard('𝕏 Video ready', [row('Quality', 'Original · 1080p'), row('Format', 'MP4'), row('Size', '18.1 MB')]);
    },
    pinterest: function (args) {
      if (!args) return 'Send a pin link: <code>.pinterest &lt;link&gt;</code>';
      return downloadCard('📌 Pin saved', [row('Quality', 'Original'), row('Format', 'JPG · 2 files'), row('Size', '4.6 MB')]);
    },
    spotify: function (args) {
      if (!args) return 'Send a Spotify link: <code>.spotify &lt;link&gt;</code>';
      return downloadCard('🎧 Spotify · Premium', [row('Track', '1 song'), row('Format', 'MP3 · 320 kbps'), row('Size', '9.1 MB')]);
    },
    ai: async function (args) {
      if (!args) return 'Ask me anything — e.g. <code>.ai explain the Smart Update in 2 lines</code>';
      var answer = null, aiError = null;
      try { answer = await askAI(args); } catch (e) { aiError = e; }
      if (!answer) return '<span class="bub-quote">' + esc(truncate(args, 72)) + '</span>🤖 ' + localAI(args, aiError);
      return '<span class="bub-quote">' + esc(truncate(args, 72)) + '</span>🤖 ' + formatAI(answer);
    },
    imagine: function (args) {
      if (!args) return 'Describe the image: <code>.imagine neon Lagos skyline at night</code>';
      var g = ART_GRADIENTS[hash(args) % ART_GRADIENTS.length];
      var src = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(args) + '?width=768&height=768&nologo=true&seed=' + (hash(args) % 100000);
      return '<span class="bub-title">🎨 Image generated</span>' +
        '<span class="bub-art bub-img" style="background:' + g + '">' +
        '<img src="' + src + '" alt="' + esc(truncate(args, 80)) + '" loading="lazy" onload="this.classList.add(\'ok\')" onerror="this.classList.add(\'bad\')">' +
        '<span class="bub-spin"></span><span class="bub-fallback">“' + esc(truncate(args, 42)) + '”</span></span>' +
        row('Prompt', esc(truncate(args, 30))) + row('Size', '768×768 · JPG');
    },
    enhance: function () {
      return '✨ <strong>Enhanced to HD</strong> ✅<br>' + row('Before', '640×480 · blurry') + row('After', '2560×1920 · 4× sharper') + row('Size', '2.4 MB');
    },
    voice: function (args) {
      if (!args) return 'Give me something to say: <code>.voice Good morning!</code>';
      var words = args.trim().split(/\s+/).length;
      var secs = Math.max(2, Math.min(14, Math.round(words / 2.2) + 1));
      var dur = '0:' + String(secs).padStart(2, '0');
      return '<span class="bub-voice" data-say="' + esc(args) + '" role="button" tabindex="0" aria-label="Play voice note"><span class="play"><svg class="ic"><use href="#i-play"/></svg></span><span class="wave"></span><span class="vdur">' + dur + '</span></span>' +
        '<span style="display:block;margin-top:4px;font-size:11.5px;opacity:.75">🎙️ “' + esc(truncate(args, 60)) + '” — tap to play</span>';
    },
    translate: async function (args) {
      if (!args) return 'Reply to text or write: <code>.translate French Good morning</code>';
      var parts = args.split(/\s+/);
      var targetRaw = parts[0];
      var text = parts.slice(1).join(' ');
      if (!text) return 'Add the text to translate — e.g. <code>.translate French Good morning</code>';
      var LANGS = {
        french: ['fr', 'French'], spanish: ['es', 'Spanish'], yoruba: ['yo', 'Yoruba'], hausa: ['ha', 'Hausa'], igbo: ['ig', 'Igbo'],
        german: ['de', 'German'], portuguese: ['pt', 'Portuguese'], arabic: ['ar', 'Arabic'], chinese: ['zh-CN', 'Chinese'],
        japanese: ['ja', 'Japanese'], hindi: ['hi', 'Hindi'], russian: ['ru', 'Russian'], italian: ['it', 'Italian'],
        dutch: ['nl', 'Dutch'], turkish: ['tr', 'Turkish'], korean: ['ko', 'Korean'], english: ['en', 'English'], pidgin: ['en', 'Pidgin']
      };
      var key = targetRaw.toLowerCase();
      var pair = LANGS[key] || (/^[a-z]{2}(-[A-Za-z]{2,4})?$/.test(targetRaw) ? [targetRaw, targetRaw.toUpperCase()] : null);
      if (!pair) return 'I don\u2019t know the language <code>' + esc(truncate(targetRaw, 20)) + '</code>. Try: French, Spanish, Yoruba, Hausa, Igbo, German, Arabic, Chinese, Japanese, Hindi, Portuguese.';
      var translated = null;
      try {
        var data = await fetchJSON('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) + '&langpair=' + encodeURIComponent('Autodetect|' + pair[0]), 12000);
        var t = data && data.responseData && data.responseData.translatedText;
        if (t && data.responseStatus === 200 && !/^(MYMEMORY WARNING|INVALID|QUERY LENGTH)/i.test(t)) translated = t;
      } catch (e) { translated = null; }
      if (!translated) {
        var phrase = PHRASES[text.toLowerCase()];
        translated = phrase && phrase[key];
      }
      if (!translated) return '⚠️ Couldn\u2019t reach the translation service right now. Try again in a moment.';
      return '🌐 <strong>' + esc(pair[1]) + '</strong><br><span class="bub-quote">“' + esc(truncate(text, 90)) + '”</span>→ <strong>“' + esc(translated) + '”</strong>';
    },
    summary: async function (args) {
      if (!args) return 'Paste the text to summarize after the command: <code>.summary &lt;long text&gt;</code>';
      var out, err = null;
      try { out = await askAI('Summarize the following text in 3 short bullet points:\n\n' + args); } catch (e) { out = null; err = e; }
      if (!out) return aiErr(err);
      return '📝 <strong>Summary</strong><br>' + formatAI(out);
    },
    caption: function (args) {
      if (!args) return 'Give me a topic: <code>.caption sunset at the beach</code>';
      var t = truncate(args, 26);
      return '✨ <strong>3 captions ready</strong><br>1. “' + esc(t) + ' — but make it iconic.”<br>2. “POV: ' + esc(t) + ' hits different.”<br>3. “' + esc(truncate(args, 20)) + '? Say less. 🔥”<br><span style="opacity:.8">#EmmyHenz #SmartUpdate #V4</span>';
    },
    code: async function (args) {
      if (!args) return 'Ask a coding question: <code>.code reverse a string in Python</code>';
      var out, err = null;
      try { out = await askAI('You are a coding assistant. Answer with working code and a one-line explanation.\nQuestion: ' + args, 30000); } catch (e) { out = null; err = e; }
      if (!out) return aiErr(err);
      return '💻 <strong>Code helper</strong><br>' + formatAI(out);
    },
    removebg: function () {
      return '🪄 <strong>Background removed</strong> ✅<br>PNG · transparent · 1024×1024 ready to send.';
    },
    ocr: function () {
      return '🔤 <strong>Text extracted from image</strong><br><span class="bub-quote">“EMMYHENZ V4 SMART UPDATE — ' + COMMANDS.length + ' commands, HD everything…”</span>15 lines detected · 98% confidence';
    },
    sticker: function () {
      return '🧩 <strong>Sticker created</strong> ✅<br>Image → sticker · 512×512 · 38 KB';
    },
    toimg: function () {
      return '🖼️ <strong>Sticker converted</strong> ✅<br>PNG · 512×512 · ready to send.';
    },
    compress: function () {
      return '🗜️ <strong>Compressed</strong> ✅<br>' + row('Before', '18.4 MB') + row('After', '4.1 MB (−78%)') + row('Quality', 'Kept at 92%');
    },
    meme: function (args) {
      if (!args || args.indexOf('|') === -1) return 'Format: <code>.meme top text | bottom text</code>';
      var p = args.split('|');
      return '🖼️ <strong>Meme ready</strong> ✅<br>' + row('Top', '“' + esc(truncate(p[0].trim(), 30)) + '”') + row('Bottom', '“' + esc(truncate(p.slice(1).join('|').trim(), 30)) + '”');
    },
    tomp3: function () {
      return downloadCard('🎵 Audio extracted', [row('Format', 'MP3 · 320 kbps'), row('Duration', '03:18'), row('Size', '7.6 MB')]);
    },
    welcome: function (args) {
      return '👋 <strong>Welcome message saved</strong> ✅<br><span class="bub-quote">“' + esc(args || 'Welcome to the group! 🎉') + '”</span>New members will see this when they join.';
    },
    goodbye: function (args) {
      return '👋 <strong>Goodbye message saved</strong> ✅<br><span class="bub-quote">“' + esc(args || 'Goodbye and good luck! 👋') + '”</span>Shown when a member leaves.';
    },
    promote: function () { return '👑 <strong>Promoted</strong> — member is now a group admin.'; },
    demote: function () { return '✅ Admin rights removed.'; },
    kick: function () { return '🚪 Member removed from the group.'; },
    tagall: function (args) {
      return '📣 <strong>Tagged 24 members</strong><br>@Ade @Bola @Chidi @Damilola @Emeka @Fatima …' + (args ? '<br><span class="bub-quote">' + esc(truncate(args, 60)) + '</span>' : '');
    },
    hidetag: function (args) {
      return '🤫 <strong>Silent mention sent</strong> to 24 members.' + (args ? '<br><span class="bub-quote">' + esc(truncate(args, 60)) + '</span>' : '');
    },
    mute: function (args) {
      var mins = parseInt(args, 10) || 10;
      return '🔇 <strong>Chat locked</strong> for ' + mins + ' minute' + (mins === 1 ? '' : 's') + '. Only admins can send messages.';
    },
    unmute: function () { return '🔊 <strong>Chat unlocked</strong> — everyone can talk again.'; },
    groupinfo: function () {
      return '👥 <strong>EmmyHenz Test Group</strong><br>' + row('Members', '128') + row('Admins', '4') + row('Created', '12 Mar 2025') + row('Anti-link', 'ON') + row('Anti-channel-fwd', 'ON');
    },
    pollvote: function (args) {
      if (!args) return 'Format: <code>.pollvote Question | Option A | Option B</code>';
      var parts = args.split('|').map(function (s) { return s.trim(); }).filter(Boolean);
      if (parts.length < 2) return 'Add options separated by <code>|</code> — e.g. <code>.pollvote Best feature? | HD media | AI tools</code>';
      var q = parts[0];
      var opts = parts.slice(1, 5);
      var weights = [46, 28, 16, 10];
      var id = 'p' + (++pollSeq);
      polls[id] = { q: q, opts: opts, votes: weights.slice(0, opts.length), mine: null };
      return '<span class="bub-poll" data-poll-box="' + id + '">' + pollHTML(id) + '</span>';
    },
    chreact: function (args) {
      var emoji = (args || '🔥').trim().split(/\s+/)[0];
      return '😍 <strong>Channel reactions set</strong> to ' + esc(emoji) + ' ✅<br>Every new channel post gets an instant reaction.';
    },
    fwd: function (args) {
      if (!args) return 'Tell me where to forward: <code>.fwd &lt;from&gt; &lt;to&gt;</code>';
      return '📤 <strong>Forwarding rule saved</strong> ✅<br>' + row('Filters', 'Keywords · media · no duplicates') + row('Status', 'Active');
    },
    autolike: function (args) {
      var emoji = (args || '❤️').trim().split(/\s+/)[0];
      return '💚 <strong>Auto-like is ON</strong> — reacting to every status with ' + esc(emoji) + '.';
    },
    autoreply: function (args) {
      return '🤖 <strong>Away auto-reply saved</strong> ✅<br><span class="bub-quote">“' + esc(args || 'I\u2019m away right now, I\u2019ll get back to you soon.') + '”</span>';
    },
    autotranslate: function (args) {
      return '🌐 <strong>Auto-translate ON</strong><br>Incoming messages will be translated to <strong>' + esc(args || 'English') + '</strong>.';
    },
    schedule: function (args) {
      if (!args) return 'Format: <code>.schedule 18:30 Happy new month!</code>';
      var p = args.split(/\s+/);
      var time = p[0];
      var rest = p.slice(1).join(' ');
      if (!rest) return 'Add a message after the time: <code>.schedule ' + esc(time) + ' Your message</code>';
      var ms = msUntil(time);
      if (ms == null) return 'Use a 24-hour time like <code>18:30</code> or <code>09:05</code> — e.g. <code>.schedule 18:30 Happy new month!</code>';
      scheduleTimer(ms, '📅 <strong>Scheduled message</strong> — “' + esc(truncate(rest, 70)) + '”');
      return '⏰ <strong>Scheduled</strong> ✅<br><span class="bub-quote">“' + esc(truncate(rest, 60)) + '”</span>' + row('Send at', esc(time)) + row('In', fmtWait(ms));
    },
    remind: function (args) {
      if (!args) return 'Format: <code>.remind 20:00 Call mum</code>';
      var p = args.split(/\s+/);
      var time = p[0];
      var rest = p.slice(1).join(' ');
      if (!rest) return 'Add what to remind you about: <code>.remind ' + esc(time) + ' Call mum</code>';
      var ms = msUntil(time);
      if (ms == null) return 'Use a 24-hour time like <code>20:00</code> — e.g. <code>.remind 20:00 Call mum</code>';
      scheduleTimer(ms, '🔔 <strong>Reminder</strong> — ' + esc(truncate(rest, 70)));
      return '🔔 <strong>Reminder set</strong><br>' + row('When', esc(time)) + row('Task', esc(truncate(rest, 44))) + row('Rings in', fmtWait(ms));
    },
    afk: function (args) {
      return '😴 <strong>AFK is ON</strong>' + (args ? ' — “' + esc(truncate(args, 50)) + '”' : '') + '<br>Anyone who mentions you gets an auto-reply until you\u2019re back.';
    },
    password: function (args) {
      var len = parseInt(args, 10);
      if (!len || isNaN(len)) len = 16;
      len = Math.max(8, Math.min(64, len));
      var pw = genPassword(len);
      var strength = len >= 16 ? 'Very strong' : len >= 12 ? 'Strong' : 'Good';
      return T_PREFIX + '🔐 Password generated</span><code style="display:block;padding:8px 10px;margin:4px 0;font-size:13px;white-space:normal;word-break:break-all;text-align:center">' + esc(pw) + '</code>' + row('Length', String(len)) + row('Strength', strength) + demoHint('Cryptographically random · never stored');
    },
    sudo: function (args) {
      if (!args) return 'Reply to a user or tag them: <code>.sudo @user</code>';
      return '✅ <strong>Sudo access granted</strong> to ' + esc(truncate(args, 30)) + '<br>They can use owner commands for the next hour.';
    },
    backup: function () {
      return '💾 <strong>Backup created</strong> ✅<br>' + row('Contents', 'Settings + toggles') + row('Size', '12 KB') + row('Status', 'Stored safely');
    },
    session: function () {
      return '📱 <strong>Active sessions</strong><br>• This device · online now<br>• Web dashboard · 2h ago<br>' + row('Linked devices', '1');
    },
    qr: function (args) {
      if (!args) return 'Give me text or a link: <code>.qr https://ibalofa.github.io/emmyhenz-v4/</code>';
      var src = 'https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=10&data=' + encodeURIComponent(args);
      return '🔳 <strong>QR code generated</strong> ✅' +
        '<span class="bub-art bub-qr"><img src="' + src + '" alt="QR code" onload="this.classList.add(\'ok\')" onerror="this.classList.add(\'bad\')"><span class="bub-spin"></span></span>' +
        row('Encodes', '“' + esc(truncate(args, 34)) + '”') + row('Format', 'PNG · ready to scan');
    },
    shorten: function (args) {
      if (!args) return 'Give me a URL: <code>.shorten &lt;url&gt;</code>';
      var url = args.trim();
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      if (!/^https?:\/\/[^\s.]+\.[^\s]{2,}/i.test(url)) return 'That doesn\u2019t look like a valid URL. Try <code>.shorten https://example.com</code>';
      var b = btoa(unescape(encodeURIComponent(url))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      var short = SITE + '#/go/' + b;
      return '🔗 <strong>Short link ready</strong><br><code style="display:block;padding:6px 8px;word-break:break-all">' + esc(short) + '</code>' +
        row('Opens', esc(hostOf(url))) + demoHint('Tap to copy — the link redirects straight to the original URL.');
    },
    weather: async function (args) {
      var city = (args || 'Lagos').trim();
      var geo;
      try {
        geo = await fetchJSON('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(city) + '&count=1&language=en&format=json', 12000);
      } catch (e) {
        return '⚠️ Couldn\u2019t reach the weather service right now. Check your connection and try again.';
      }
      var place = geo && geo.results && geo.results[0];
      if (!place) return '🤔 I couldn\u2019t find <strong>' + esc(truncate(city, 30)) + '</strong>. Try a nearby city, e.g. <code>.weather Lagos</code>.';
      var fc;
      try {
        fc = await fetchJSON('https://api.open-meteo.com/v1/forecast?latitude=' + place.latitude + '&longitude=' + place.longitude +
          '&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=auto', 12000);
      } catch (e) {
        return '⚠️ Couldn\u2019t fetch the forecast right now. Check your connection and try again.';
      }
      var cur = fc.current;
      var WMO = { 0: ['☀️', 'Clear sky'], 1: ['🌤️', 'Mainly clear'], 2: ['⛅', 'Partly cloudy'], 3: ['☁️', 'Overcast'], 45: ['🌫️', 'Fog'], 48: ['🌫️', 'Rime fog'], 51: ['🌦️', 'Light drizzle'], 53: ['🌦️', 'Drizzle'], 55: ['🌧️', 'Heavy drizzle'], 56: ['🌧️', 'Freezing drizzle'], 57: ['🌧️', 'Freezing drizzle'], 61: ['🌧️', 'Light rain'], 63: ['🌧️', 'Rain'], 65: ['🌧️', 'Heavy rain'], 66: ['🌧️', 'Freezing rain'], 67: ['🌧️', 'Freezing rain'], 71: ['🌨️', 'Light snow'], 73: ['🌨️', 'Snow'], 75: ['❄️', 'Heavy snow'], 77: ['🌨️', 'Snow grains'], 80: ['🌦️', 'Rain showers'], 81: ['🌦️', 'Rain showers'], 82: ['⛈️', 'Violent showers'], 85: ['🌨️', 'Snow showers'], 86: ['❄️', 'Snow showers'], 95: ['⛈️', 'Thunderstorm'], 96: ['⛈️', 'Thunderstorm, hail'], 99: ['⛈️', 'Thunderstorm, hail'] };
      var w = WMO[cur.weather_code] || ['🌡️', 'Current conditions'];
      var placeName = esc(place.name) + (place.country ? ', ' + esc(place.country) : '');
      var hi = fc.daily && fc.daily.temperature_2m_max ? ' · ' + Math.round(fc.daily.temperature_2m_min[0]) + '° – ' + Math.round(fc.daily.temperature_2m_max[0]) + '°' : '';
      return w[0] + ' <strong>' + placeName + '</strong> · ' + w[1] + ' · <strong>' + Math.round(cur.temperature_2m) + '°C</strong>' +
        row('Feels like', Math.round(cur.apparent_temperature) + '°C') + row('Humidity', Math.round(cur.relative_humidity_2m) + '%') +
        row('Wind', Math.round(cur.wind_speed_10m) + ' km/h') + row('Today', esc(hi.replace(' · ', '')));
    },
    calc: function (args) {
      if (!args) return 'Try <code>.calc (12 + 8) * 3</code>';
      try {
        var out = evalExpr(args);
        var pretty = Number(out.toPrecision(12));
        return '🧮 <code>' + esc(truncate(args, 40)) + '</code> = <strong>' + esc(String(pretty)) + '</strong>';
      } catch (e) {
        return '🤔 That doesn\u2019t look like a maths expression. Try <code>.calc (12 + 8) * 3</code>';
      }
    },
    whois: function (args) {
      var who = args ? esc(truncate(args, 26)) : 'EmmyHenz User';
      return '👤 <strong>Contact info</strong><br>' + row('Name', who) + row('About', '“Building smarter chats”') + row('Account', 'WhatsApp Business');
    },
    getpp: function () {
      return '🖼️ <strong>Profile picture fetched</strong> ✅<br>HD · 1080×1080 · JPG';
    },
    vcf: function (args) {
      if (!args) return 'Give me a name and number: <code>.vcf Name | Phone number</code>';
      var p = args.split('|');
      var name = p[0].trim() || 'Contact';
      var phone = p.slice(1).join('|').trim() || '+234 800 000 0000';
      var vcard = 'BEGIN:VCARD\r\nVERSION:3.0\r\nFN:' + name.replace(/[\r\n]/g, ' ') + '\r\nTEL;TYPE=CELL:' + phone.replace(/[\r\n]/g, ' ') + '\r\nEND:VCARD\n';
      var file = (name.replace(/[^\w\- ]+/g, '').trim() || 'contact').replace(/\s+/g, '-') + '.vcf';
      var href = 'data:text/vcard;charset=utf-8,' + encodeURIComponent(vcard);
      return '📇 <strong>Contact card created</strong> ✅<br>' + row('Name', esc(truncate(name, 26))) + row('Phone', esc(truncate(phone, 22))) +
        '<a class="bub-btn" href="' + href + '" download="' + esc(file) + '">⬇️ Download ' + esc(truncate(file, 24)) + '</a>';
    },
    screenshot: async function (args) {
      if (!args) return 'Send a website: <code>.screenshot &lt;url&gt;</code>';
      var url = args.trim();
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      if (!/^https?:\/\/[^\s.]+\.[^\s]{2,}/i.test(url)) return 'That doesn\u2019t look like a valid URL. Try <code>.screenshot https://example.com</code>';
      var shot = null;
      try {
        var data = await fetchJSON('https://api.microlink.io/?url=' + encodeURIComponent(url) + '&screenshot=true&meta=false', 25000);
        shot = data && data.status === 'success' && data.data && data.data.screenshot && data.data.screenshot.url;
      } catch (e) { shot = null; }
      if (!shot) return '⚠️ Couldn\u2019t capture <strong>' + esc(truncate(hostOf(url), 30)) + '</strong> right now. Check the address or try again in a moment.';
      return '📸 <strong>Screenshot captured</strong> ✅' +
        '<span class="bub-art bub-img" style="background:linear-gradient(135deg,#11233d,#2b5876 55%,#9dffcf)"><img src="' + esc(shot) + '" alt="Screenshot of ' + esc(hostOf(url)) + '" onload="this.classList.add(\'ok\')" onerror="this.classList.add(\'bad\')"><span class="bub-spin"></span><span class="bub-fallback">' + esc(hostOf(url)) + '</span></span>' +
        row('Site', esc(hostOf(url)));
    },
    ip: async function (args) {
      var target = (args || '').trim();
      var data;
      try {
        data = await fetchJSON('https://api.ipapi.is/' + (target ? '?q=' + encodeURIComponent(target) : ''), 12000);
      } catch (e) {
        return '⚠️ Couldn\u2019t reach the IP lookup service right now. Try again in a moment.';
      }
      if (!data || data.error) return '🤔 <code>' + esc(truncate(target || 'that', 30)) + '</code> isn\u2019t a valid IP address. Try <code>.ip 8.8.8.8</code>, or send <code>.ip</code> alone to check your own connection.';
      var loc = [data.city, data.region, data.country].filter(Boolean).join(', ');
      return '🌍 <strong>' + esc(data.ip || target || 'Your connection') + '</strong>' + (target ? '' : ' <span style="opacity:.7">(your connection)</span>') + '<br>' +
        row('Location', esc(truncate(loc || 'Unknown', 30))) +
        row('ISP', esc(truncate(data.company || data.asn || 'Unknown', 26))) +
        row('Hostname', esc(truncate(data.hostname || '—', 24))) +
        row('Timezone', esc(truncate(data.timezone || '—', 22)));
    },
    plan: function (args) {
      var which = (args || '').trim().toLowerCase();
      if (which.indexOf('premium') !== -1) {
        return '💎 <strong>Premium</strong> · monthly or yearly<br>' +
          row('File size', 'Up to 1 GB') + row('Daily uses', 'Higher limits') + row('Media', 'HD + priority queue') + row('AI tools', 'Higher limits') + row('Support', 'Priority') +
          demoHint('Includes all ' + COMMANDS.length + ' commands. Send .plan to compare every plan.');
      }
      if (which.indexOf('lifetime') !== -1) {
        return '👑 <strong>Lifetime</strong> · one-time activation<br>' +
          row('File size', 'Up to 1 GB') + row('Daily uses', 'Highest limits') + row('Media', 'HD + priority queue') + row('AI tools', 'Highest limits') + row('Support', 'VIP') +
          demoHint('Includes every current and future command. Send .plan to compare every plan.');
      }
      return '📋 <strong>Plans</strong><br>' +
        row('Free', 'All 72 commands · HD · standard file size') +
        row('Premium', '1 GB files · higher limits · priority queue') +
        row('Lifetime', '1 GB files · highest limits · VIP support') +
        demoHint('Send .plan premium or .plan lifetime for the full breakdown.');
    }
  };

  Object.keys(TOGGLES).forEach(function (k) { DEMO[k] = TOGGLES[k]; });

  async function respondDemo(reply) {
    var bubbles = Array.isArray(reply) ? reply : [{ html: reply }];
    for (var i = 0; i < bubbles.length; i++) {
      var b = bubbles[i];
      var typing = createTyping();
      demoChat.appendChild(typing);
      scrollChat(demoChat);
      var delay = b.delay != null ? b.delay : Math.min(1100, 420 + (b.html.length * 1.1));
      await sleep(REDUCED ? 60 : delay);
      typing.remove();
      appendDemo('bot', b.html);
    }
  }

  function addWaAction(cmdText) {
    var last = demoChat && demoChat.querySelector('.msg.bot:last-child .bubble');
    if (!last || last.querySelector('.bub-wa')) return;
    var a = document.createElement('a');
    a.className = 'bub-wa';
    a.href = waURL(cmdText);
    a.target = '_blank';
    a.rel = 'noopener';
    a.innerHTML = '<svg class="ic"><use href="#i-whatsapp"/></svg> Send the same in WhatsApp';
    last.appendChild(a);
  }

  async function runDemo(raw) {
    if (demoBusy || !demoChat) return;
    var text = String(raw || '').trim();
    if (!text) return;
    demoHistory.push(text);
    historyIdx = -1;
    setDemoBusy(true);
    appendDemo('user', esc(text));
    await sleep(REDUCED ? 40 : 240);
    var m = /^\.(\S+)(?:\s+([\s\S]*))?$/.exec(text);
    try {
      var reply;
      if (!m) {
        reply = 'Commands start with a dot — try <code>.menu</code> to see all ' + COMMANDS.length + ' commands, or ask <code>.ai &lt;question&gt;</code>.';
      } else {
        var name = m[1].toLowerCase();
        var args = (m[2] || '').trim();
        var handler = DEMO[name];
        reply = handler ? await handler(args) : 'Hmm, <code>.' + esc(name) + '</code> isn\u2019t a command I know. Send <code>.menu</code> to see everything.';
      }
      await respondDemo(reply);
      if (CONFIG.botWhatsApp) addWaAction(text);
    } catch (err) {
      await respondDemo('⚠️ Something went wrong. Try <code>.menu</code> again.');
    } finally {
      setDemoBusy(false);
      if (demoInput) demoInput.focus({ preventScroll: true });
    }
  }

  if (demoForm) {
    demoForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!demoInput || demoBusy) return;
      var v = demoInput.value;
      demoInput.value = '';
      runDemo(v);
    });
  }
  if (demoInput) {
    demoInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp') {
        if (!demoHistory.length) return;
        e.preventDefault();
        if (historyIdx === -1) historyIdx = demoHistory.length - 1;
        else if (historyIdx > 0) historyIdx--;
        demoInput.value = demoHistory[historyIdx];
      } else if (e.key === 'ArrowDown') {
        if (historyIdx === -1) return;
        e.preventDefault();
        historyIdx++;
        if (historyIdx >= demoHistory.length) { historyIdx = -1; demoInput.value = ''; }
        else demoInput.value = demoHistory[historyIdx];
      }
    });
  }
  if (demoClear) {
    demoClear.addEventListener('click', function () {
      if (demoBusy) return;
      resetDemo();
      if (demoInput) demoInput.focus({ preventScroll: true });
    });
  }
  var demoChips = $('#demoChips');
  if (demoChips) {
    demoChips.addEventListener('click', function (e) {
      var chip = e.target.closest('[data-demo]');
      if (!chip) return;
      runDemo(chip.getAttribute('data-demo'));
    });
  }
  if (demoChat) {
    demoChat.addEventListener('click', function (e) {
      var opt = e.target.closest('[data-opt]');
      if (opt) {
        var id = opt.getAttribute('data-poll');
        var i = parseInt(opt.getAttribute('data-opt'), 10);
        var p = polls[id];
        var box = demoChat.querySelector('[data-poll-box="' + id + '"]');
        if (!p || !box || isNaN(i)) return;
        if (p.mine === i) return;
        if (p.mine != null) p.votes[p.mine] = Math.max(0, p.votes[p.mine] - 5);
        p.votes[i] += 5;
        p.mine = i;
        box.innerHTML = pollHTML(id);
        return;
      }
      var voice = e.target.closest('.bub-voice');
      if (voice) speakVoice(voice);
    });
    demoChat.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var voice = e.target.closest && e.target.closest('.bub-voice');
      if (voice) { e.preventDefault(); speakVoice(voice); }
    });
  }
  function speakVoice(el) {
    if (!('speechSynthesis' in window)) { toast('Voice playback isn\u2019t supported in this browser'); return; }
    var text = el.getAttribute('data-say') || '';
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.rate = 1.02; u.pitch = 1;
      $$('.bub-voice.playing', demoChat).forEach(function (x) { x.classList.remove('playing'); });
      el.classList.add('playing');
      u.onend = u.onerror = function () { el.classList.remove('playing'); };
      window.speechSynthesis.speak(u);
    } catch (err) { el.classList.remove('playing'); }
  }

  /* data-run buttons: jump to the live chat and send a command */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-run]');
    if (!btn) return;
    e.preventDefault();
    var cmd = btn.getAttribute('data-run');
    var sec = document.getElementById('demo');
    if (sec) sec.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { runDemo(cmd); }, REDUCED ? 60 : 700);
  });

  /* ============================================================
     SHARE & CONNECT — WhatsApp / Telegram / X / Facebook / QR / FAB
     ============================================================ */
  (function initShareAndConnect() {
    var shareMsg = CONFIG.shareText + ' ' + SITE;
    var wa = $('#shWa'); if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent(shareMsg);
    var tg = $('#shTg'); if (tg) tg.href = 'https://t.me/share/url?url=' + encodeURIComponent(SITE) + '&text=' + encodeURIComponent(CONFIG.shareText);
    var x = $('#shX'); if (x) x.href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(CONFIG.shareText) + '&url=' + encodeURIComponent(SITE);
    var fb = $('#shFb'); if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(SITE);
    var cp = $('#shCopy'); if (cp) cp.addEventListener('click', function () { copyText(SITE); });
    var more = $('#shMore'); if (more) more.addEventListener('click', function () {
      if (navigator.share) { navigator.share({ title: 'EmmyHenz V4 — Smart Update', text: CONFIG.shareText, url: SITE }).catch(function () {}); }
      else copyText(SITE);
    });
    var qr = $('#shareQr');
    if (qr) qr.src = 'https://api.qrserver.com/v1/create-qr-code/?size=224x224&margin=8&data=' + encodeURIComponent(SITE);

    var launch = $('#waLaunch');
    if (launch) {
      launch.href = waURL(CONFIG.botWhatsApp ? '.menu' : shareMsg);
      launch.textContent = CONFIG.botWhatsApp ? 'WhatsApp' : 'Share';
    }

    var row = $('#socialRow');
    if (row) {
      var links = [];
      if (CONFIG.socials.x) links.push(['X', CONFIG.socials.x, '#i-x']);
      if (CONFIG.socials.facebook) links.push(['Facebook', CONFIG.socials.facebook, '#i-facebook']);
      if (CONFIG.socials.telegram) links.push(['Telegram', CONFIG.socials.telegram, '#i-telegram']);
      if (CONFIG.socials.instagram) links.push(['Instagram', CONFIG.socials.instagram, '#i-heart']);
      if (links.length) {
        row.hidden = false;
        row.innerHTML = '<h4>Follow</h4><div class="share-row">' + links.map(function (l) {
          return '<a class="share-btn" href="' + esc(l[1]) + '" target="_blank" rel="noopener"><svg class="ic"><use href="' + l[2] + '"/></svg> ' + esc(l[0]) + '</a>';
        }).join('') + '</div>';
      }
    }

    var fab = $('#chatFab');
    if (fab) {
      fab.addEventListener('click', function () {
        var sec = $('#demo');
        if (sec) sec.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
        setTimeout(function () { if (demoInput) demoInput.focus({ preventScroll: true }); }, REDUCED ? 60 : 650);
      });
      var dsec = $('#demo');
      if ('IntersectionObserver' in window && dsec) {
        new IntersectionObserver(function (entries) {
          fab.classList.toggle('show', !entries[0].isIntersecting);
        }, { threshold: 0.04 }).observe(dsec);
      } else {
        fab.classList.add('show');
      }
    }
  })();

  resetDemo();

  /* ============================================================
     COMMAND PALETTE (Ctrl/Cmd + K)
     ============================================================ */
  var palette = $('#palette');
  var paletteInput = $('#paletteInput');
  var paletteList = $('#paletteList');
  var paletteItems = [];
  var paletteActive = 0;
  var paletteLastFocus = null;

  function buildPaletteItems(q) {
    var tokens = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var cmds = COMMANDS.map(function (c) {
      return { type: 'cmd', label: c.c, desc: c.d, kind: CAT_LABEL[c.cat], hay: (c.c + ' ' + c.d + ' ' + c.u + ' ' + CAT_LABEL[c.cat]).toLowerCase() };
    });
    var secs = SECTIONS.map(function (s) {
      return { type: 'section', label: s.label, desc: s.desc, kind: 'Jump', hay: (s.label + ' ' + s.desc + ' ' + s.id + ' section jump go to').toLowerCase() };
    });
    var all = cmds.concat(secs).filter(function (it) {
      return tokens.every(function (t) { return it.hay.indexOf(t) !== -1; });
    });
    return all.slice(0, 9);
  }

  function renderPalette() {
    var q = paletteInput ? paletteInput.value : '';
    paletteItems = buildPaletteItems(q);
    paletteActive = 0;
    if (!paletteItems.length) {
      paletteList.innerHTML = '<li class="palette-empty">No commands or sections match “' + esc(truncate(q, 30)) + '”.</li>';
      return;
    }
    paletteList.innerHTML = paletteItems.map(function (it, i) {
      return '<li class="palette-item' + (i === 0 ? ' active' : '') + '" role="option" id="popt-' + i + '" data-idx="' + i + '" aria-selected="' + (i === 0) + '">' +
        '<span class="p-cmd">' + esc(it.label) + '</span>' +
        '<span class="p-desc">' + esc(truncate(it.desc, 64)) + '</span>' +
        '<span class="p-kind">' + esc(it.kind) + '</span>' +
        '</li>';
    }).join('');
  }

  function updatePaletteActive() {
    $$('.palette-item', paletteList).forEach(function (li, i) {
      var on = i === paletteActive;
      li.classList.toggle('active', on);
      li.setAttribute('aria-selected', String(on));
      if (on) li.scrollIntoView({ block: 'nearest' });
    });
  }

  function openPalette() {
    if (!palette) return;
    paletteLastFocus = document.activeElement;
    palette.hidden = false;
    document.body.style.overflow = 'hidden';
    if (paletteInput) { paletteInput.value = ''; paletteInput.focus(); }
    renderPalette();
  }
  function closePalette() {
    if (!palette || palette.hidden) return;
    palette.hidden = true;
    document.body.style.overflow = '';
    if (paletteLastFocus && typeof paletteLastFocus.focus === 'function') paletteLastFocus.focus();
  }
  function choosePaletteItem(it) {
    if (!it) return;
    if (it.type === 'cmd') {
      copyText(it.label).then(function (ok) { toast(ok ? 'Copied ' + it.label : 'Could not copy'); });
      closePalette();
    } else {
      closePalette();
      var target = SECTIONS.filter(function (s) { return s.label === it.label; })[0];
      var el = target ? document.getElementById(target.id) : null;
      if (el) el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
    }
  }

  if (palette) {
    $$('.cmd-trigger').forEach(function (btn) { btn.addEventListener('click', openPalette); });
    palette.addEventListener('click', function (e) {
      if (e.target.closest('[data-close-palette]')) closePalette();
    });
    paletteList.addEventListener('click', function (e) {
      var li = e.target.closest('.palette-item');
      if (!li) return;
      choosePaletteItem(paletteItems[parseInt(li.getAttribute('data-idx'), 10)]);
    });
    paletteList.addEventListener('mousemove', function (e) {
      var li = e.target.closest('.palette-item');
      if (!li) return;
      var idx = parseInt(li.getAttribute('data-idx'), 10);
      if (idx !== paletteActive) { paletteActive = idx; updatePaletteActive(); }
    });
    paletteInput.addEventListener('input', renderPalette);
    paletteInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (paletteItems.length) { paletteActive = (paletteActive + 1) % paletteItems.length; updatePaletteActive(); }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (paletteItems.length) { paletteActive = (paletteActive - 1 + paletteItems.length) % paletteItems.length; updatePaletteActive(); }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        choosePaletteItem(paletteItems[paletteActive]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closePalette();
      } else if (e.key === 'Tab') {
        e.preventDefault();
      }
    });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key || '').toLowerCase() === 'k') {
        e.preventDefault();
        if (palette.hidden) openPalette(); else closePalette();
      } else if (e.key === 'Escape' && !palette.hidden) {
        closePalette();
      }
    });
  }

  /* ============================================================
     BROADCAST + SHARE
     ============================================================ */
  var copyBroadcastBtn = $('#copyBroadcast');
  if (copyBroadcastBtn) {
    copyBroadcastBtn.addEventListener('click', function () {
      copyText(BROADCAST).then(function (ok) {
        toast(ok ? 'Broadcast copied — paste it in WhatsApp' : 'Could not copy broadcast');
      });
    });
  }

  var shareBtn = $('#shareBtn');
  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      var url = location.href;
      var data = {
        title: 'EmmyHenz V4 — Smart Update',
        text: COMMANDS.length + ' commands, HD everything, 1 GB files on Premium and AI built into your WhatsApp chat.',
        url: url
      };
      if (navigator.share) {
        navigator.share(data).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          copyText(url).then(function (ok) { toast(ok ? 'Page link copied' : 'Could not share'); });
        });
      } else {
        copyText(url).then(function (ok) { toast(ok ? 'Page link copied' : 'Could not copy link'); });
      }
    });
  }

  /* ============================================================
     SERVICE WORKER
     ============================================================ */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () { /* offline support is optional */ });
    });
  }
})();
