'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');

function tmp(name) {
  return path.join(os.tmpdir(), 'ehv4m-' + Date.now() + '-' + Math.random().toString(36).slice(2) + name);
}

function sharpLib() {
  try { return require('sharp'); } catch (e) { return null; }
}

function has(cmd) {
  try {
    require('child_process').execFileSync(process.platform === 'win32' ? 'where' : 'which', [cmd], { stdio: 'ignore' });
    return true;
  } catch (e) {
    return false;
  }
}

module.exports = {
  sticker: {
    cat: 'Media', desc: 'Turn an image into a sticker.',
    run: async (ctx) => {
      const sharp = sharpLib();
      const media = ctx.messageMedia();
      if (!media) return 'Reply to a photo with `.sticker`.';
      if (!sharp) return '⚠️ sharp isn’t installed on this server — sticker conversion needs it.';
      const buf = await ctx.download(media);
      const out = tmp('.webp');
      await sharp(buf).resize(512, 512).webp({ quality: 80 }).toFile(out);
      const data = fs.readFileSync(out);
      fs.unlinkSync(out);
      return { image: data, mimetype: 'image/webp', caption: '🖼️ Sticker ready' };
    }
  },
  toimg: {
    cat: 'Media', desc: 'Convert a sticker back to an image.',
    run: async (ctx) => {
      const sharp = sharpLib();
      const media = ctx.messageMedia();
      if (!media) return 'Reply to a sticker with `.toimg`.';
      if (!sharp) return '⚠️ sharp isn’t installed on this server.';
      const buf = await ctx.download(media);
      const out = tmp('.png');
      await sharp(buf).png().toFile(out);
      const data = fs.readFileSync(out);
      fs.unlinkSync(out);
      return { image: data, mimetype: 'image/png', caption: '🖼️ Sticker converted' };
    }
  },
  compress: {
    cat: 'Media', desc: 'Compress a photo or document.',
    run: async (ctx) => {
      const sharp = sharpLib();
      const media = ctx.messageMedia();
      if (!media) return 'Reply to a photo or file with `.compress`.';
      if (!sharp) return '⚠️ sharp isn’t installed on this server.';
      const buf = await ctx.download(media);
      const out = tmp('.jpg');
      await sharp(buf).jpeg({ quality: 70 }).toFile(out);
      const data = fs.readFileSync(out);
      fs.unlinkSync(out);
      return { document: { buffer: data, mimetype: 'image/jpeg', fileName: 'compressed.jpg' }, caption: '🗜️ Compressed: ' + (buf.length / 1024).toFixed(0) + ' KB → ' + (data.length / 1024).toFixed(0) + ' KB' };
    }
  },
  meme: {
    cat: 'Media', desc: 'Add top/bottom caption to an image.',
    run: async (ctx, args) => {
      const sharp = sharpLib();
      const media = ctx.messageMedia();
      if (!media) return 'Reply to a photo with `.meme TOP | BOTTOM`.';
      if (!sharp) return '⚠️ sharp isn’t installed on this server.';
      const parts = String(args || '').split('|');
      const top = (parts[0] || '').trim();
      const bottom = (parts.slice(1).join('|') || '').trim();
      const buf = await ctx.download(media);
      const meta = await sharp(buf).metadata();
      const w = meta.width || 800;
      const h = meta.height || 800;
      const svg = '<svg width="' + w + '" height="' + h + '"><text x="50%" y="' + Math.round(h * 0.08) + '" font-size="' + Math.round(w * 0.08) + '" fill="white" stroke="black" stroke-width="3" text-anchor="middle" font-family="sans-serif">' + esc(top) + '</text>' +
        '<text x="50%" y="' + Math.round(h * 0.95) + '" font-size="' + Math.round(w * 0.08) + '" fill="white" stroke="black" stroke-width="3" text-anchor="middle" font-family="sans-serif">' + esc(bottom) + '</text></svg>';
      const out = tmp('.jpg');
      await sharp(buf).composite([{ input: Buffer.from(svg), top: 0, left: 0 }]).jpeg({ quality: 85 }).toFile(out);
      const data = fs.readFileSync(out);
      fs.unlinkSync(out);
      return { image: data, mimetype: 'image/jpeg', caption: '😂 Meme ready' };
    }
  },
  tomp3: {
    cat: 'Media', desc: 'Convert audio/video to MP3.',
    run: async (ctx) => {
      if (!has('ffmpeg')) return '⚠️ ffmpeg isn’t installed on this server — see bot/README.';
      const media = ctx.messageMedia();
      if (!media) return 'Reply to audio or video with `.tomp3`.';
      const buf = await ctx.download(media);
      const src = tmp('.src');
      const out = tmp('.mp3');
      fs.writeFileSync(src, buf);
      try {
        await new Promise((res, rej) => execFile('ffmpeg', ['-y', '-i', src, '-b:a', '192k', out], (e) => (e ? rej(e) : res())));
        const data = fs.readFileSync(out);
        return { document: { buffer: data, mimetype: 'audio/mpeg', fileName: 'audio.mp3' }, caption: '🎵 MP3 ready · ' + (data.length / 1048576).toFixed(1) + ' MB' };
      } finally {
        try { fs.unlinkSync(src); } catch (e) {}
        try { fs.unlinkSync(out); } catch (e) {}
      }
    }
  }
};

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
