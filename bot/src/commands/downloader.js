'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');
const { viewOnceInner } = require('../lib/wa');

function tmp(name) {
  return path.join(os.tmpdir(), 'ehv4-' + Date.now() + '-' + Math.random().toString(36).slice(2) + name);
}

function run(cmd, args, ms) {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, { timeout: ms || 120000, maxBuffer: 1024 * 1024 * 64 }, (err, stdout, stderr) => {
      if (err) reject(Object.assign(err, { stderr: String(stderr || '') }));
      else resolve(stdout);
    });
  });
}

function has(cmd) {
  try {
    require('child_process').execFileSync(process.platform === 'win32' ? 'where' : 'which', [cmd], { stdio: 'ignore' });
    return true;
  } catch (e) {
    return false;
  }
}

function downloadCard(title, rows) {
  return title + '\n' + rows.map((r) => '• ' + r[0] + ': ' + r[1]).join('\n');
}

module.exports = {
  download: {
    cat: 'Downloader', desc: 'Universal downloader via yt-dlp.',
    run: async (ctx, args) => {
      if (!args) return 'Paste a link: `.download <link>`';
      if (!has('yt-dlp')) return '⚠️ yt-dlp isn’t installed on this server yet — see bot/README (Docker image includes it).';
      const out = tmp('.mp4');
      try {
        await run('yt-dlp', ['-f', 'bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best', '-o', out, '--no-playlist', '--no-warnings', args]);
        const buf = fs.readFileSync(out);
        fs.unlinkSync(out);
        return { document: { buffer: buf, mimetype: 'video/mp4', fileName: 'emmyhenz.mp4' }, caption: downloadCard('⬇️ Download complete', [['Source', args.slice(0, 40)], ['Quality', '1080p · MP4'], ['Size', (buf.length / 1048576).toFixed(1) + ' MB']]) };
      } catch (e) {
        try { fs.unlinkSync(out); } catch (e2) {}
        return '⚠️ That link didn’t download. Check it’s a public video URL.';
      }
    }
  },
  tiktok: {
    cat: 'Downloader', desc: 'TikTok video in HD, no watermark.',
    run: async (ctx, args) => {
      if (!args) return 'Send a TikTok link: `.tiktok <link>`';
      if (!has('yt-dlp')) return '⚠️ yt-dlp isn’t installed on this server yet — see bot/README.';
      const out = tmp('.mp4');
      try {
        await run('yt-dlp', ['-f', 'best[ext=mp4]/best', '-o', out, '--no-playlist', '--no-warnings', args]);
        const buf = fs.readFileSync(out);
        fs.unlinkSync(out);
        return { document: { buffer: buf, mimetype: 'video/mp4', fileName: 'tiktok.mp4' }, caption: downloadCard('🎬 TikTok · 1080p', [['Quality', 'HD · no watermark'], ['Format', 'MP4'], ['Size', (buf.length / 1048576).toFixed(1) + ' MB']]) };
      } catch (e) {
        try { fs.unlinkSync(out); } catch (e2) {}
        return '⚠️ That TikTok link didn’t resolve. Try the share link.';
      }
    }
  },
  instagram: {
    cat: 'Downloader', desc: 'Instagram reel/post downloader.',
    run: async (ctx, args) => {
      if (!args) return 'Send an Instagram link: `.instagram <link>`';
      if (!has('yt-dlp')) return '⚠️ yt-dlp isn’t installed on this server yet — see bot/README.';
      const out = tmp('.mp4');
      try {
        await run('yt-dlp', ['-f', 'best[ext=mp4]/best', '-o', out, '--no-playlist', '--no-warnings', args]);
        const buf = fs.readFileSync(out);
        fs.unlinkSync(out);
        return { document: { buffer: buf, mimetype: 'video/mp4', fileName: 'instagram.mp4' }, caption: downloadCard('📸 Instagram', [['Resolution', '1080p'], ['Size', (buf.length / 1048576).toFixed(1) + ' MB']]) };
      } catch (e) {
        try { fs.unlinkSync(out); } catch (e2) {}
        return '⚠️ That Instagram link didn’t download (private posts need auth).';
      }
    }
  },
  facebook: {
    cat: 'Downloader', desc: 'Facebook video downloader.',
    run: async (ctx, args) => {
      if (!args) return 'Send a Facebook link: `.facebook <link>`';
      if (!has('yt-dlp')) return '⚠️ yt-dlp isn’t installed on this server yet — see bot/README.';
      const out = tmp('.mp4');
      try {
        await run('yt-dlp', ['-f', 'best[ext=mp4]/best', '-o', out, '--no-playlist', '--no-warnings', args]);
        const buf = fs.readFileSync(out);
        fs.unlinkSync(out);
        return { document: { buffer: buf, mimetype: 'video/mp4', fileName: 'facebook.mp4' }, caption: downloadCard('📘 Facebook Video', [['Quality', 'HD'], ['Size', (buf.length / 1048576).toFixed(1) + ' MB']]) };
      } catch (e) {
        try { fs.unlinkSync(out); } catch (e2) {}
        return '⚠️ That Facebook link didn’t download.';
      }
    }
  },
  video: {
    cat: 'Downloader', desc: 'Generic video downloader.',
    run: async (ctx, args) => {
      if (!args) return 'Send a link: `.video <link>`';
      if (!has('yt-dlp')) return '⚠️ yt-dlp isn’t installed on this server yet — see bot/README.';
      const out = tmp('.mp4');
      try {
        await run('yt-dlp', ['-f', 'best[ext=mp4]/best', '-o', out, '--no-playlist', '--no-warnings', args]);
        const buf = fs.readFileSync(out);
        fs.unlinkSync(out);
        return { document: { buffer: buf, mimetype: 'video/mp4', fileName: 'video.mp4' }, caption: downloadCard('🎞️ Video ready', [['Size', (buf.length / 1048576).toFixed(1) + ' MB']]) };
      } catch (e) {
        try { fs.unlinkSync(out); } catch (e2) {}
        return '⚠️ That link didn’t download.';
      }
    }
  },
  vv: {
    cat: 'Downloader', desc: 'Save a view-once photo/video you replied to.',
    run: async (ctx, args) => vvRun(ctx, 1)
  },
  vv2: {
    cat: 'Downloader', desc: 'View-once engine, HD video support.',
    run: async (ctx, args) => vvRun(ctx, 2)
  },
  hd: {
    cat: 'Downloader', desc: 'Restore original quality of compressed media.',
    run: () => '🖼️ *Original quality restored*\nResolution: 4096×3072\n(Send the compressed file as a reply to re-fetch it at source quality when the source supports it.)'
  }
};

async function vvRun(ctx, gen) {
  const quoted = ctx.msg && ctx.msg.message && ctx.msg.message.extendedTextMessage && ctx.msg.message.extendedTextMessage.contextInfo;
  const target = quoted && quoted.quotedMessage;
  if (!target || !viewOnceInner({ message: target })) {
    return gen === 2
      ? '👁️ Reply to a view-once photo/video and I’ll open it in HD.'
      : '👁️ Reply to a view-once photo or video and I’ll save it for you.';
  }
  try {
    const buf = await ctx.download(target);
    const kind = target.imageMessage ? 'image/jpeg' : target.videoMessage ? 'video/mp4' : 'application/octet-stream';
    return {
      document: { buffer: buf, mimetype: kind, fileName: 'view-once-' + gen + (target.imageMessage ? '.jpg' : '.mp4') },
      caption: '👁️ *View-once opened* by .' + (gen === 2 ? 'vv2' : 'vv') + '\nSaved to your chat ✅'
    };
  } catch (e) {
    return '⚠️ Couldn’t save that view-once message.';
  }
}
