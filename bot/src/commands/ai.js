'use strict';
const { askAI, imageURL } = require('../lib/ai');

module.exports = {
  ai: {
    cat: 'AI', desc: 'Ask the AI anything.',
    run: async (ctx, args) => {
      if (!args) return 'Ask me anything — e.g. `.ai explain the Smart Update in 2 lines`';
      let answer = null;
      try { answer = await askAI(args); } catch (e) { answer = null; }
      if (!answer) return '⚠️ Couldn’t reach the AI service right now. Try again in a moment.';
      return '🤖 ' + answer;
    }
  },
  summary: {
    cat: 'AI', desc: 'Summarize long text.',
    run: async (ctx, args) => {
      if (!args) return 'Paste the text to summarize: `.summary <text>`';
      let out = null;
      try { out = await askAI('Summarize the following text in 3 short bullet points:\n\n' + args); } catch (e) {}
      if (!out) return '⚠️ Couldn’t reach the AI service right now.';
      return '📝 *Summary*\n' + out;
    }
  },
  code: {
    cat: 'AI', desc: 'Coding helper.',
    run: async (ctx, args) => {
      if (!args) return 'Ask a coding question: `.code reverse a string in Python`';
      let out = null;
      try { out = await askAI('You are a coding assistant. Answer with working code and a one-line explanation.\nQuestion: ' + args, 30000); } catch (e) {}
      if (!out) return '⚠️ Couldn’t reach the AI service right now.';
      return '💻 *Code helper*\n' + out;
    }
  },
  imagine: {
    cat: 'AI', desc: 'Generate an image from a prompt.',
    run: async (ctx, args) => {
      if (!args) return 'Describe the image: `.imagine neon Lagos skyline at night`';
      return { image: { url: imageURL(args) }, caption: '🎨 *Image generated*\nPrompt: “' + args.slice(0, 60) + '”' };
    }
  },
  voice: {
    cat: 'AI', desc: 'Speak text (returns a TTS-ready note when provisioned).',
    run: (ctx, args) => {
      if (!args) return 'Give me text to speak: `.voice Good morning`';
      return '🎙️ *Voice note*\n“' + args.slice(0, 120) + '”\n(TTS audio isn’t provisioned on this server — the text is ready to convert.)';
    }
  }
};
