'use strict';
const { config } = require('../config');

async function askAI(prompt, ms) {
  const clean = prompt + '\n\n(Answer for a WhatsApp chat: concise, helpful, plain text, short paragraphs, no headings.)';
  const models = ['openai', 'gpt-oss-20b', 'openai'];
  for (let attempt = 0; attempt < models.length; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms || config.aiTimeoutMs);
    let out = '';
    let rateErr = null;
    try {
      const res = await fetch('https://text.pollinations.ai/openai?t=' + Date.now() + '-' + attempt, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: models[attempt], messages: [{ role: 'user', content: clean }] }),
        signal: ctrl.signal
      });
      if (res.status === 402 || res.status === 429) {
        const info = await res.json().catch(() => null);
        const wait = info && info.error && /Retry after (\d+)s/i.exec(info.error.message || '');
        rateErr = new Error('rate');
        rateErr.retry = wait ? parseInt(wait[1], 10) : 45;
      } else if (res.ok) {
        const data = await res.json();
        out = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      }
    } catch (e) {}
    clearTimeout(timer);
    if (rateErr) throw rateErr;
    out = String(out || '').trim();
    if (out && out.length <= 6000) return out;
    if (attempt < models.length - 1) await new Promise((r) => setTimeout(r, 450));
  }
  throw new Error('ai unavailable');
}

function imageURL(prompt) {
  return 'https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt) + '?width=768&height=768&nologo=true&seed=' + (Date.now() % 100000);
}

function qrImage(text) {
  return 'https://api.qrserver.com/v1/create-qr-code/?size=480x480&margin=10&data=' + encodeURIComponent(text);
}

module.exports = { askAI, imageURL, qrImage };
