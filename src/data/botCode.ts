// Improved bot code as a string for display
export const IMPROVED_BOT_CODE = `'use strict';

require('dotenv').config();
const express = require('express');
const TelegramBot = require('node-telegram-bot-api');

// ════════════════════════════════════════════════════════════
//  📋 CONFIG & ENVIRONMENT
// ════════════════════════════════════════════════════════════
const BOT_TOKEN    = process.env.BOT_TOKEN;
const CHANNEL_ID   = process.env.CHANNEL_ID;
const PORT         = Number(process.env.PORT || 3000);
const GHOST_MODE   = String(process.env.GHOST_MODE ?? 'true').toLowerCase() === 'true';

const OWNER_IDS = (process.env.OWNER_IDS || process.env.OWNER_ID || '')
  .split(',').map(s => s.trim()).filter(Boolean);

if (!BOT_TOKEN || !CHANNEL_ID || OWNER_IDS.length === 0) {
  console.error('❌ Missing Environment Variables! Required: BOT_TOKEN, CHANNEL_ID, OWNER_IDS');
  process.exit(1);
}

function isOwner(uid) {
  return OWNER_IDS.includes(String(uid));
}

// ════════════════════════════════════════════════════════════
//  🌐 EXPRESS HEALTH-CHECK SERVER
// ════════════════════════════════════════════════════════════
const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'online',
    bot: 'Channel Manager Pro',
    uptime: process.uptime(),
    version: '2.0.0',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({ healthy: true, uptime: process.uptime() });
});

app.listen(PORT, () => console.log(\`✅ Health server running on port :\${PORT}\`));

// ════════════════════════════════════════════════════════════
//  🤖 BOT INITIALIZATION
// ════════════════════════════════════════════════════════════
const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// Anti-crash handlers
process.on('unhandledRejection', (e) => console.warn('⚠️ UnhandledRejection:', e?.message || e));
process.on('uncaughtException', (e) => console.warn('⚠️ UncaughtException:', e?.message || e));

// ════════════════════════════════════════════════════════════
//  💾 SESSION MANAGEMENT
// ════════════════════════════════════════════════════════════
const STATES = Object.freeze({
  IDLE: 'IDLE',
  WAIT_TEXT: 'WAIT_TEXT',
  WAIT_STYLE: 'WAIT_STYLE',
  WAIT_CONFIRM: 'WAIT_CONFIRM',
  WAIT_RAW: 'WAIT_RAW',
  WAIT_MEDIA: 'WAIT_MEDIA',
  WAIT_REPOST: 'WAIT_REPOST',
  WAIT_SCHEDULE_TIME: 'WAIT_SCHEDULE_TIME',
  WAIT_EDIT_SELECTION: 'WAIT_EDIT_SELECTION',
  WAIT_EDIT_TEXT: 'WAIT_EDIT_TEXT',
});

const sessions = Object.create(null);
const postHistory = Object.create(null); // পোস্ট হিস্ট্রি ট্র্যাকিং

function getSession(uid) {
  if (!sessions[uid]) {
    sessions[uid] = {
      chatId: null,
      state: STATES.IDLE,
      tempRawText: null,
      postType: 'text',
      mediaId: null,
      album: { items: [], timer: null },
      mediaAlbumItems: null,
      draftBlocks: [],
      draftButtons: [],
      lastBotMsgId: null,
      scheduledTime: null,
      templateName: null,
    };
  }
  return sessions[uid];
}

function resetSession(uid, keepLastMsg = true) {
  const chatId = sessions[uid]?.chatId ?? null;
  const lastMsg = sessions[uid]?.lastBotMsgId ?? null;
  if (sessions[uid]?.album?.timer) clearTimeout(sessions[uid].album.timer);
  sessions[uid] = {
    ...getSession('__temp__'),
    chatId,
    lastBotMsgId: keepLastMsg ? lastMsg : null,
  };
  delete sessions['__temp__'];
}

// ════════════════════════════════════════════════════════════
//  🛠️ UTILITY FUNCTIONS
// ════════════════════════════════════════════════════════════
function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function safeDelete(chatId, msgId) {
  try { if (msgId) await bot.deleteMessage(chatId, msgId); } catch (_) {}
}

function normalizeUrl(url) {
  let u = String(url || '').trim();
  if (!u) return null;
  if (!/^https?:\\/\\//i.test(u)) u = 'https://' + u;
  try { return new URL(u).toString(); } catch { return null; }
}

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 6) return '🌙 শুভ রাত্রি';
  if (hour < 12) return '🌅 সুপ্রভাত';
  if (hour < 17) return '☀️ শুভ দুপুর';
  if (hour < 20) return '🌇 শুভ সন্ধ্যা';
  return '🌙 শুভ রাত্রি';
}

// ════════════════════════════════════════════════════════════
//  🎨 SMART UI ENGINE (Edit-first, no message spam)
// ════════════════════════════════════════════════════════════
async function updateUI(chatId, uid, text, markupType = 'inline', customInlineKb = null) {
  const session = getSession(uid);
  bot.sendChatAction(chatId, 'typing').catch(() => {});

  let replyMarkup;

  if (markupType === 'reply') {
    replyMarkup = {
      keyboard: [
        [{ text: '📝 টেক্সট পোস্ট' }, { text: '📎 মিডিয়া / অ্যালবাম' }],
        [{ text: '💻 Raw HTML' }, { text: '🔄 রিপোস্ট' }],
        [{ text: '📋 টেমপ্লেট' }, { text: '📊 পোস্ট হিস্ট্রি' }],
        [{ text: '🧹 স্ক্রিন ক্লিয়ার' }, { text: '❌ ক্যান্সেল' }],
      ],
      resize_keyboard: true,
      is_persistent: true,
    };
  } else if (markupType === 'inline' && customInlineKb) {
    replyMarkup = { inline_keyboard: customInlineKb };
  }

  const payload = {
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    reply_markup: replyMarkup,
  };

  // Try to edit existing message first
  if (session.lastBotMsgId) {
    try {
      await bot.editMessageText(text, {
        chat_id: chatId,
        message_id: session.lastBotMsgId,
        ...payload,
      });
      return;
    } catch (e) {
      if (e.message?.includes('exactly the same')) return;
    }
  }

  // Fallback: delete old and send new
  await safeDelete(chatId, session.lastBotMsgId);
  try {
    const sent = await bot.sendMessage(chatId, text, payload);
    session.lastBotMsgId = sent.message_id;
  } catch (err) {
    console.warn('UI Send Error:', err.message);
  }
}

// ════════════════════════════════════════════════════════════
//  📝 BUTTON PARSER
// ════════════════════════════════════════════════════════════
function parseButtonsBlock(inputText) {
  const lines = String(inputText || '').split('\\n');
  const marker = lines.findIndex(l => l.trim().toUpperCase() === 'BUTTONS:');
  if (marker === -1) return { textOnly: inputText.trim(), buttons: [] };

  const textOnly = lines.slice(0, marker).join('\\n').trim();
  const buttons = [];
  for (const line of lines.slice(marker + 1).filter(l => l.trim())) {
    const row = line
      .split('||')
      .map(b => b.trim())
      .filter(Boolean)
      .map(btn => {
        const parts = btn.split('|').map(p => p.trim());
        if (parts.length >= 2 && normalizeUrl(parts[1])) {
          return { text: parts[0].slice(0, 64), url: normalizeUrl(parts[1]) };
        }
        return null;
      })
      .filter(Boolean);
    if (row.length) buttons.push(row);
  }
  return { textOnly, buttons };
}

// ════════════════════════════════════════════════════════════
//  🎨 24+ STYLES ENGINE
// ════════════════════════════════════════════════════════════
const STYLES_LIST = [
  { id: 'normal',       icon: '🔤', text: 'Normal',    desc: 'প্লেইন টেক্সট' },
  { id: 'title',        icon: '🏆', text: 'Title',     desc: 'বড় শিরোনাম' },
  { id: 'bold',         icon: '𝐁',  text: 'Bold',      desc: 'মোটা অক্ষর' },
  { id: 'italic',       icon: '𝐼',  text: 'Italic',    desc: 'তির্যক অক্ষর' },
  { id: 'heading',      icon: '🔹', text: 'Heading',   desc: 'সাব-হেডিং' },
  { id: 'spoiler',      icon: '🌫', text: 'Spoiler',   desc: 'লুকানো টেক্সট' },
  { id: 'quote',        icon: '❝',  text: 'Quote',     desc: 'উদ্ধৃতি' },
  { id: 'expand_quote', icon: '📖', text: 'Exp Quote', desc: 'বিস্তারিত উদ্ধৃতি' },
  { id: 'link',         icon: '🔗', text: 'Link',      desc: 'হাইপারলিংক' },
  { id: 'bullets',      icon: '•',  text: 'Bullets',   desc: 'বুলেট লিস্ট' },
  { id: 'numbered',     icon: '1️⃣', text: 'Numbered',  desc: 'নম্বর লিস্ট' },
  { id: 'pros',         icon: '✅', text: 'Pros',      desc: 'সুবিধা লিস্ট' },
  { id: 'cons',         icon: '❌', text: 'Cons',      desc: 'অসুবিধা লিস্ট' },
  { id: 'code',         icon: '💻', text: 'Code',      desc: 'ইনলাইন কোড' },
  { id: 'pre',          icon: '🧾', text: 'Block',     desc: 'কোড ব্লক' },
  { id: 'mono_quote',   icon: '📜', text: 'Mono Qt',   desc: 'মনো উদ্ধৃতি' },
  { id: 'note',         icon: '📌', text: 'Note',      desc: 'নোট বক্স' },
  { id: 'warning',      icon: '⚠️', text: 'Warning',   desc: 'সতর্কতা' },
  { id: 'highlight',    icon: '✨', text: 'Highlight', desc: 'হাইলাইট' },
  { id: 'center',       icon: '🎯', text: 'Center',    desc: 'সেন্টার টেক্সট' },
  { id: 'strike',       icon: '<s>', text: 'Strike',   desc: 'কাটা দাগ' },
  { id: 'underline',    icon: 'U',  text: 'Underline', desc: 'আন্ডারলাইন' },
  { id: 'divider',      icon: '➖', text: 'Divider',   desc: 'বিভাজক রেখা' },
  { id: 'signature',    icon: '✍️', text: 'Sign',      desc: 'স্বাক্ষর' },
];

// 📋 TEMPLATES (New Feature!)
const TEMPLATES = {
  announcement: {
    name: '📢 ঘোষণা',
    blocks: [
      { style: 'title', text: 'ANNOUNCEMENT_TITLE' },
      { style: 'normal', text: 'Your announcement content here...' },
      { style: 'divider', text: '' },
      { style: 'signature', text: 'Admin Team' },
    ]
  },
  update: {
    name: '🔄 আপডেট',
    blocks: [
      { style: 'heading', text: 'Update Title' },
      { style: 'bullets', text: 'Change 1\\nChange 2\\nChange 3' },
      { style: 'note', text: 'Please update to the latest version.' },
    ]
  },
  review: {
    name: '⭐ রিভিউ',
    blocks: [
      { style: 'title', text: 'PRODUCT REVIEW' },
      { style: 'heading', text: 'Pros' },
      { style: 'pros', text: 'Feature 1\\nFeature 2' },
      { style: 'heading', text: 'Cons' },
      { style: 'cons', text: 'Issue 1\\nIssue 2' },
      { style: 'signature', text: 'Reviewer' },
    ]
  },
};

function buildStyledHtml(style, text) {
  const safe = escapeHtml(text || '');
  const lines = (text || '').split('\\n').map(l => l.trim()).filter(Boolean);

  if (style === 'link') {
    const parts = (text || '').split('|').map(p => p.trim());
    if (parts.length >= 2 && normalizeUrl(parts[1])) {
      return \`<a href="\${escapeHtml(normalizeUrl(parts[1]))}">\${escapeHtml(parts[0])}</a>\`;
    }
    return safe;
  }

  switch (style) {
    case 'normal':       return safe;
    case 'title':        return \`🏆 <b>\${escapeHtml((text||'').toUpperCase())}</b>\\n━━━━━━━━━━━━━━━━━\`;
    case 'bold':         return \`<b>\${safe}</b>\`;
    case 'italic':       return \`<i>\${safe}</i>\`;
    case 'underline':    return \`<u>\${safe}</u>\`;
    case 'strike':       return \`<s>\${safe}</s>\`;
    case 'spoiler':      return \`<tg-spoiler>\${safe}</tg-spoiler>\`;
    case 'code':         return \`<code>\${safe}</code>\`;
    case 'pre':          return \`<pre>\${safe}</pre>\`;
    case 'quote':        return \`<blockquote>\${safe}</blockquote>\`;
    case 'expand_quote': return \`<blockquote expandable>\${safe}</blockquote>\`;
    case 'heading':      return \`🔹 <b>\${safe}</b>\\n──────────────\`;
    case 'bullets':      return lines.map(l => \`• \${escapeHtml(l)}\`).join('\\n');
    case 'numbered':     return lines.map((l, i) => \`<b>\${i + 1}.</b> \${escapeHtml(l)}\`).join('\\n');
    case 'pros':         return lines.map(l => \`✅ \${escapeHtml(l)}\`).join('\\n');
    case 'cons':         return lines.map(l => \`❌ \${escapeHtml(l)}\`).join('\\n');
    case 'note':         return \`📌 <b>Note:</b> \${safe}\`;
    case 'warning':      return \`⚠️ <b>Warning:</b> \${safe}\`;
    case 'signature':    return \`<i>— \${safe}</i>\`;
    case 'center':       return \`──────────────\\n<b>\${safe}</b>\\n──────────────\`;
    case 'divider':      return '━━━━━━━━━━━━━━━━━━';
    case 'highlight':    return \`✨ <b>\${safe}</b> ✨\`;
    case 'mono_quote':   return \`<blockquote><code>\${safe}</code></blockquote>\`;
    default:             return safe;
  }
}

// ════════════════════════════════════════════════════════════
//  🧩 MENUS & PREVIEWS
// ════════════════════════════════════════════════════════════
const CANCEL_INLINE = [[{ text: '❌ বাতিল করুন', callback_data: 'cancel_action' }]];

function getStyleMenu(session) {
  const kb = [];
  if (session.mediaId || session.mediaAlbumItems) {
    kb.push([{ text: '🚀 ক্যাপশন ছাড়া পোস্ট করুন', callback_data: 'action_skip_caption' }]);
  }
  for (let i = 0; i < STYLES_LIST.length; i += 3) {
    const row = [];
    for (let j = 0; j < 3; j++) {
      const s = STYLES_LIST[i + j];
      if (s) row.push({ text: \`\${s.icon} \${s.text}\`, callback_data: \`style_\${s.id}\` });
    }
    kb.push(row);
  }
  kb.push([{ text: '❌ বাতিল করুন', callback_data: 'cancel_action' }]);
  return kb;
}

function getConfirmMenu(session) {
  const kb = [
    [
      { text: '✅ পাবলিশ', callback_data: 'pub_normal' },
      { text: '➕ ব্লক যোগ করুন', callback_data: 'action_add_block' },
    ],
    [
      { text: '🔕 সাইলেন্ট', callback_data: 'pub_silent' },
      { text: '📌 পিন', callback_data: 'pub_pin' },
      { text: '🔇 S+Pin', callback_data: 'pub_spin' },
    ],
  ];
  if (session.draftBlocks.length > 0) {
    kb.push([{ text: '↩️ শেষ ব্লক মুছুন', callback_data: 'action_undo_last' }]);
  }
  kb.push([{ text: '❌ বাতিল করুন', callback_data: 'cancel_action' }]);
  return kb;
}

function renderPendingPreview(session) {
  const html = session.draftBlocks.join('\\n\\n');
  const btns = session.draftButtons.length ? '\\n\\n<i>[✅ বাটন যুক্ত হয়েছে]</i>' : '';
  const blockCount = \`📊 ব্লক সংখ্যা: <b>\${session.draftBlocks.length}</b>\`;

  if (session.mediaAlbumItems) {
    return \`🖼 <b>অ্যালবাম প্রিভিউ (\${session.mediaAlbumItems.length} আইটেম):</b>\\n\\n\${html || '<i>কোন ক্যাপশন নেই</i>'}\${btns}\\n\\n\${blockCount}\`;
  }
  if (session.mediaId) {
    return \`📎 <b>মিডিয়া প্রিভিউ:</b>\\n\\n\${html || '<i>কোন ক্যাপশন নেই</i>'}\${btns}\\n\\n\${blockCount}\`;
  }
  return \`🧾 <b>পোস্ট প্রিভিউ:</b>\\n\\n──────────────\\n\${html || '<i>খালি</i>'}\\n──────────────\${btns}\\n\\n\${blockCount}\`;
}

// ════════════════════════════════════════════════════════════
//  🚀 PUBLISHING ENGINE
// ════════════════════════════════════════════════════════════
async function executePublish(session, opts) {
  const html = session.draftBlocks.join('\\n\\n');
  const sendOpts = {
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    disable_notification: opts.silent || false,
    ...(session.draftButtons.length
      ? { reply_markup: { inline_keyboard: session.draftButtons } }
      : {}),
  };

  let sentMsg;

  if (session.postType === 'text') {
    const MAX = 4096;
    if (html.length <= MAX) {
      sentMsg = await bot.sendMessage(CHANNEL_ID, html, sendOpts);
    } else {
      const parts = html.split(/\\n{2,}/g).filter(Boolean);
      for (let i = 0; i < parts.length; i++) {
        sentMsg = await bot.sendMessage(CHANNEL_ID, parts[i], {
          ...sendOpts,
          ...(i !== parts.length - 1 ? { reply_markup: undefined } : {}),
        });
      }
    }
  } else if (session.postType === 'album') {
    const mediaPayload = session.mediaAlbumItems.map((it, idx) => ({
      type: it.type,
      media: it.media,
      ...(idx === 0 && html && !session.draftButtons.length && html.length <= 1024
        ? { caption: html, parse_mode: 'HTML' }
        : {}),
    }));
    const msgs = await bot.sendMediaGroup(CHANNEL_ID, mediaPayload, {
      disable_notification: opts.silent,
    });
    sentMsg = msgs[0];
    if (session.draftButtons.length || (html && html.length > 1024)) {
      await bot.sendMessage(CHANNEL_ID, html || '🔗 Links:', sendOpts);
    }
  } else {
    if (html && !['sticker', 'video_note'].includes(session.postType)) {
      if (html.length > 1024) {
        await bot.sendMessage(CHANNEL_ID, html, sendOpts);
        sendOpts.caption = '';
      } else {
        sendOpts.caption = html;
      }
    }
    const mId = session.mediaId;
    const senders = {
      photo: () => bot.sendPhoto(CHANNEL_ID, mId, sendOpts),
      video: () => bot.sendVideo(CHANNEL_ID, mId, sendOpts),
      document: () => bot.sendDocument(CHANNEL_ID, mId, sendOpts),
      audio: () => bot.sendAudio(CHANNEL_ID, mId, sendOpts),
      voice: () => bot.sendVoice(CHANNEL_ID, mId, sendOpts),
      animation: () => bot.sendAnimation(CHANNEL_ID, mId, sendOpts),
      sticker: () => bot.sendSticker(CHANNEL_ID, mId, sendOpts),
    };
    sentMsg = await (senders[session.postType] || senders.document)();
  }

  if (opts.pin && sentMsg) {
    await bot.pinChatMessage(CHANNEL_ID, sentMsg.message_id, {
      disable_notification: opts.silent,
    });
  }

  // Save to history
  const uid = OWNER_IDS[0];
  if (!postHistory[uid]) postHistory[uid] = [];
  postHistory[uid].unshift({
    time: new Date().toISOString(),
    type: session.postType,
    blocks: session.draftBlocks.length,
    pinned: !!opts.pin,
    silent: !!opts.silent,
  });
  if (postHistory[uid].length > 50) postHistory[uid].length = 50;
}

// ════════════════════════════════════════════════════════════
//  📩 MESSAGE HANDLER
// ════════════════════════════════════════════════════════════
bot.on('message', async (msg) => {
  const uid = String(msg.from?.id);
  const chatId = msg.chat.id;

  if (msg.chat.type !== 'private' || !isOwner(uid)) return;
  if (GHOST_MODE) await safeDelete(chatId, msg.message_id);

  const session = getSession(uid);
  session.chatId = chatId;
  const rawText = msg.text || msg.caption || '';

  // ── Dashboard / Start ──
  if (rawText === '/start' || rawText === '❌ ক্যান্সেল') {
    resetSession(uid, true);
    const greeting = getTimeGreeting();
    const name = msg.from.first_name || 'Admin';
    const history = postHistory[uid] || [];
    const totalPosts = history.length;
    const todayPosts = history.filter(h => {
      const d = new Date(h.time);
      const now = new Date();
      return d.toDateString() === now.toDateString();
    }).length;

    const dashText = [
      \`\${greeting}, <b>\${escapeHtml(name)}</b>! 👋\`,
      '',
      '━━━━━━━━━━━━━━━━━━━━',
      '👑 <b>Channel Manager Pro v2.0</b>',
      '━━━━━━━━━━━━━━━━━━━━',
      '',
      \`📊 আজকের পোস্ট: <b>\${todayPosts}</b>\`,
      \`📈 মোট পোস্ট: <b>\${totalPosts}</b>\`,
      \`🔐 Ghost Mode: <b>\${GHOST_MODE ? 'ON ✅' : 'OFF ❌'}</b>\`,
      '',
      '👇 <i>নিচের মেনু থেকে কাজ শুরু করুন:</i>',
    ].join('\\n');

    return updateUI(chatId, uid, dashText, 'reply');
  }

  // ── Clear Screen ──
  if (rawText === '🧹 স্ক্রিন ক্লিয়ার') {
    resetSession(uid, false);
    await safeDelete(chatId, session.lastBotMsgId);
    session.lastBotMsgId = null;
    return;
  }

  // ── Text Post ──
  if (rawText === '📝 টেক্সট পোস্ট') {
    resetSession(uid, true);
    const s = getSession(uid);
    s.state = STATES.WAIT_TEXT;
    return updateUI(chatId, uid, [
      '📝 <b>টেক্সট বিল্ডার</b>',
      '━━━━━━━━━━━━━━━━━━━━',
      '',
      '✏️ আপনার টেক্সট লিখে পাঠান।',
      '',
      '💡 <b>টিপস:</b>',
      '• একাধিক ব্লক যোগ করতে পারবেন',
      '• প্রতিটি ব্লকে আলাদা স্টাইল দিতে পারবেন',
      '',
      '🔗 <b>বাটন যোগ করতে:</b>',
      '<code>BUTTONS:</code>',
      '<code>Button Name | https://link.com</code>',
      '<code>Btn1 | link1 || Btn2 | link2</code>',
    ].join('\\n'), 'inline', CANCEL_INLINE);
  }

  // ── Media ──
  if (rawText === '📎 মিডিয়া / অ্যালবাম') {
    resetSession(uid, true);
    const s = getSession(uid);
    s.state = STATES.WAIT_MEDIA;
    return updateUI(chatId, uid, [
      '📎 <b>মিডিয়া বিল্ডার</b>',
      '━━━━━━━━━━━━━━━━━━━━',
      '',
      '📤 যেকোনো মিডিয়া পাঠান:',
      '• 🖼 ছবি (Photo)',
      '• 🎥 ভিডিও (Video)',
      '• 📄 ডকুমেন্ট (File)',
      '• 🎵 অডিও / ভয়েস',
      '• 🖼🖼 অ্যালবাম (একাধিক ছবি/ভিডিও)',
      '',
      '💡 <i>অ্যালবামের জন্য একসাথে একাধিক ফাইল সিলেক্ট করে পাঠান।</i>',
    ].join('\\n'), 'inline', CANCEL_INLINE);
  }

  // ── Raw HTML ──
  if (rawText === '💻 Raw HTML') {
    resetSession(uid, true);
    const s = getSession(uid);
    s.state = STATES.WAIT_RAW;
    return updateUI(chatId, uid, [
      '💻 <b>Raw HTML মোড</b>',
      '━━━━━━━━━━━━━━━━━━━━',
      '',
      '🔧 সরাসরি HTML কোড লিখে পাঠান।',
      '',
      '📌 <b>সমর্থিত ট্যাগ:</b>',
      '<code>&lt;b&gt; &lt;i&gt; &lt;u&gt; &lt;s&gt; &lt;code&gt;</code>',
      '<code>&lt;pre&gt; &lt;a&gt; &lt;blockquote&gt;</code>',
      '<code>&lt;tg-spoiler&gt;</code>',
    ].join('\\n'), 'inline', CANCEL_INLINE);
  }

  // ── Repost ──
  if (rawText === '🔄 রিপোস্ট') {
    resetSession(uid, true);
    const s = getSession(uid);
    s.state = STATES.WAIT_REPOST;
    return updateUI(chatId, uid, [
      '🔄 <b>রিপোস্ট মোড</b>',
      '━━━━━━━━━━━━━━━━━━━━',
      '',
      '📨 যে মেসেজটি চ্যানেলে দিতে চান সেটি Forward করুন।',
      '',
      '💡 <i>Protected content ফরওয়ার্ড করা যায় না।</i>',
    ].join('\\n'), 'inline', CANCEL_INLINE);
  }

  // ── Templates ──
  if (rawText === '📋 টেমপ্লেট') {
    const kb = Object.entries(TEMPLATES).map(([key, tmpl]) => (
      [{ text: tmpl.name, callback_data: \`tmpl_\${key}\` }]
    ));
    kb.push([{ text: '❌ বাতিল করুন', callback_data: 'cancel_action' }]);
    return updateUI(chatId, uid, [
      '📋 <b>টেমপ্লেট নির্বাচন করুন</b>',
      '━━━━━━━━━━━━━━━━━━━━',
      '',
      '👇 একটি টেমপ্লেট বেছে নিন:',
    ].join('\\n'), 'inline', kb);
  }

  // ── Post History ──
  if (rawText === '📊 পোস্ট হিস্ট্রি') {
    const history = (postHistory[uid] || []).slice(0, 10);
    if (!history.length) {
      return updateUI(chatId, uid, '📊 <b>কোন পোস্ট হিস্ট্রি নেই।</b>', 'inline', CANCEL_INLINE);
    }
    const items = history.map((h, i) => {
      const d = new Date(h.time);
      const timeStr = d.toLocaleString('bn-BD', { timeZone: 'Asia/Dhaka' });
      const flags = [h.pinned && '📌', h.silent && '🔕'].filter(Boolean).join(' ');
      return \`<b>\${i + 1}.</b> \${h.type} | \${h.blocks} blocks \${flags}\\n   🕐 \${timeStr}\`;
    });
    return updateUI(chatId, uid, [
      '📊 <b>সাম্প্রতিক পোস্ট হিস্ট্রি</b>',
      '━━━━━━━━━━━━━━━━━━━━',
      '',
      ...items,
    ].join('\\n'), 'inline', CANCEL_INLINE);
  }

  // ── Auto Repost (forwarded messages) ──
  if (session.state === STATES.WAIT_REPOST ||
    (session.state === STATES.IDLE && (msg.forward_from || msg.forward_from_chat || msg.forward_origin || msg.forward_date))) {
    try {
      if (bot.copyMessage) await bot.copyMessage(CHANNEL_ID, chatId, msg.message_id);
      else await bot.forwardMessage(CHANNEL_ID, chatId, msg.message_id);
      resetSession(uid, true);
      return updateUI(chatId, uid, '✅ <b>সফলভাবে রিপোস্ট হয়েছে!</b>\\n\\n<i>নিচের মেনু থেকে নতুন কাজ শুরু করুন।</i>', 'reply');
    } catch {
      return updateUI(chatId, uid, '❌ <b>ব্যর্থ:</b> Protected content রিপোস্ট করা যায়নি।', 'inline', CANCEL_INLINE);
    }
  }

  // ── Media Handler ──
  if ([STATES.IDLE, STATES.WAIT_MEDIA].includes(session.state) &&
    (msg.photo || msg.video || msg.document || msg.audio || msg.voice || msg.animation || msg.sticker)) {
    if (msg.media_group_id) {
      const type = msg.photo ? 'photo' : 'video';
      const fileId = msg.photo ? msg.photo[msg.photo.length - 1].file_id : msg.video.file_id;
      if (session.album.id !== msg.media_group_id) {
        clearTimeout(session.album.timer);
        session.album = { id: msg.media_group_id, items: [], timer: null };
      }
      session.album.items.push({ type, media: fileId });

      clearTimeout(session.album.timer);
      session.album.timer = setTimeout(() => {
        session.mediaAlbumItems = session.album.items.slice();
        session.postType = 'album';
        session.album.id = null;
        session.state = STATES.WAIT_TEXT;
        updateUI(chatId, uid, [
          \`✅ <b>অ্যালবাম রিসিভ হয়েছে! (\${session.mediaAlbumItems.length} আইটেম)</b>\`,
          '',
          '✏️ ক্যাপশন লিখুন অথবা স্কিপ করুন:',
        ].join('\\n'), 'inline', getStyleMenu(session));
      }, 1000);
      return;
    } else {
      session.mediaId = (msg.photo?.pop() || msg.video || msg.document || msg.audio || msg.voice || msg.animation || msg.sticker).file_id;
      session.postType = msg.photo ? 'photo' : msg.video ? 'video' : msg.document ? 'document' : msg.audio ? 'audio' : msg.voice ? 'voice' : msg.animation ? 'animation' : 'sticker';
      session.state = ['sticker', 'video_note'].includes(session.postType) ? STATES.WAIT_CONFIRM : STATES.WAIT_TEXT;

      if (session.state === STATES.WAIT_CONFIRM) {
        return updateUI(chatId, uid, renderPendingPreview(session), 'inline', getConfirmMenu(session));
      }
      return updateUI(chatId, uid, [
        \`✅ <b>\${session.postType.toUpperCase()} রিসিভ হয়েছে!</b>\`,
        '',
        '✏️ ক্যাপশন লিখুন অথবা স্কিপ করুন:',
      ].join('\\n'), 'inline', getStyleMenu(session));
    }
  }

  // ── Text Handler ──
  if (!rawText.trim()) return;

  const { textOnly, buttons } = parseButtonsBlock(rawText);
  if (buttons.length) session.draftButtons = buttons;

  if (session.state === STATES.WAIT_RAW) {
    session.draftBlocks.push(textOnly);
    session.state = STATES.WAIT_CONFIRM;
    return updateUI(chatId, uid, renderPendingPreview(session), 'inline', getConfirmMenu(session));
  }

  if ([STATES.IDLE, STATES.WAIT_TEXT].includes(session.state)) {
    session.tempRawText = textOnly;
    session.state = STATES.WAIT_STYLE;
    return updateUI(chatId, uid, [
      '🎨 <b>স্টাইল নির্বাচন করুন</b>',
      '━━━━━━━━━━━━━━━━━━━━',
      '',
      '👇 আপনার টেক্সটের জন্য একটি স্টাইল বেছে নিন:',
    ].join('\\n'), 'inline', getStyleMenu(session));
  }
});

// ════════════════════════════════════════════════════════════
//  🔘 CALLBACK QUERY HANDLER
// ════════════════════════════════════════════════════════════
bot.on('callback_query', async (query) => {
  const uid = String(query.from.id);
  const chatId = query.message.chat.id;
  if (!isOwner(uid)) {
    return bot.answerCallbackQuery(query.id, { text: 'Unauthorized!', show_alert: true });
  }
  bot.answerCallbackQuery(query.id).catch(() => {});

  const data = query.data;
  const session = getSession(uid);
  session.chatId = chatId;

  // Cancel
  if (data === 'cancel_action') {
    resetSession(uid, true);
    return updateUI(chatId, uid, [
      '👑 <b>Channel Manager Pro</b>',
      '━━━━━━━━━━━━━━━━━━━━',
      '✨ <i>অ্যাকশন বাতিল হয়েছে।</i>',
      '',
      '👇 <i>নিচের মেনু থেকে আবার কাজ শুরু করুন।</i>',
    ].join('\\n'), 'reply');
  }

  // Publish
  if (data.startsWith('pub_')) {
    const isSilent = data.includes('silent') || data === 'pub_spin';
    const isPin = data.includes('pin') || data === 'pub_spin';

    await updateUI(chatId, uid, '⏳ <b>চ্যানেলে পাবলিশ হচ্ছে...</b>');
    try {
      await executePublish(session, { silent: isSilent, pin: isPin });
      resetSession(uid, true);

      const flags = [isPin && '📌 পিন করা হয়েছে', isSilent && '🔕 সাইলেন্ট মোডে'].filter(Boolean);
      return updateUI(chatId, uid, [
        '✅ <b>সফলভাবে পাবলিশ হয়েছে!</b>',
        ...(flags.length ? ['', ...flags] : []),
        '',
        '<i>নিচের মেনু থেকে নতুন কাজ শুরু করুন।</i>',
      ].join('\\n'), 'reply');
    } catch (e) {
      return updateUI(chatId, uid, \`❌ <b>ব্যর্থ:</b> \${escapeHtml(e.message)}\`, 'inline', CANCEL_INLINE);
    }
  }

  // Add Block
  if (data === 'action_add_block') {
    session.state = STATES.WAIT_TEXT;
    return updateUI(chatId, uid, [
      '✏️ <b>নতুন ব্লক যোগ করুন</b>',
      '',
      \`📊 বর্তমান ব্লক: <b>\${session.draftBlocks.length}</b>\`,
      '',
      '✍️ পরবর্তী টেক্সট পাঠান:',
    ].join('\\n'), 'inline', CANCEL_INLINE);
  }

  // Style Selection
  if (data.startsWith('style_')) {
    const styleId = data.replace('style_', '');
    session.draftBlocks.push(buildStyledHtml(styleId, session.tempRawText));
    session.state = STATES.WAIT_CONFIRM;
    return updateUI(chatId, uid, renderPendingPreview(session), 'inline', getConfirmMenu(session));
  }

  // Undo
  if (data === 'action_undo_last') {
    session.draftBlocks.pop();
    if (!session.draftBlocks.length) session.draftButtons = [];
    if (!session.draftBlocks.length && !session.mediaId) {
      resetSession(uid, true);
      return updateUI(chatId, uid, '🧹 ড্রাফট মুছে ফেলা হয়েছে।', 'reply');
    }
    return updateUI(chatId, uid, renderPendingPreview(session), 'inline', getConfirmMenu(session));
  }

  // Skip Caption
  if (data === 'action_skip_caption') {
    session.state = STATES.WAIT_CONFIRM;
    return updateUI(chatId, uid, renderPendingPreview(session), 'inline', getConfirmMenu(session));
  }

  // Template
  if (data.startsWith('tmpl_')) {
    const tmplKey = data.replace('tmpl_', '');
    const tmpl = TEMPLATES[tmplKey];
    if (tmpl) {
      resetSession(uid, true);
      const s = getSession(uid);
      s.draftBlocks = tmpl.blocks.map(b => buildStyledHtml(b.style, b.text));
      s.state = STATES.WAIT_CONFIRM;
      return updateUI(chatId, uid, renderPendingPreview(s), 'inline', getConfirmMenu(s));
    }
  }
});

// ════════════════════════════════════════════════════════════
//  🏁 STARTUP
// ════════════════════════════════════════════════════════════
async function startBot() {
  console.log('🔄 Booting Channel Manager Pro v2.0...');
  await bot.deleteWebHook().catch(() => {});
  await bot.setMyCommands([
    { command: 'start', description: 'বট মেনু দেখুন' },
  ]);
  await bot.startPolling();
  console.log('🚀 Bot is live! Persistent Menu + Smart UI + Templates + History!');
}
startBot();
`;

export const CHANGELOG = [
  {
    version: '2.0.0',
    date: 'Latest',
    changes: [
      'সম্পূর্ণ বাংলায় UI অনুবাদ করা হয়েছে',
      'সময় অনুযায়ী শুভেচ্ছা বার্তা (সুপ্রভাত/শুভ সন্ধ্যা)',
      'পোস্ট হিস্ট্রি ট্র্যাকিং সিস্টেম (সর্বশেষ ৫০টি)',
      'প্রি-বিল্ট টেমপ্লেট সিস্টেম (ঘোষণা, আপডেট, রিভিউ)',
      'ড্যাশবোর্ডে আজকের ও মোট পোস্ট গণনা',
      'Health check endpoint (/health) যোগ করা হয়েছে',
      'প্রতিটি পেজে ব্লক কাউন্ট দেখানো হচ্ছে',
      'Publish সাফল্যের পর ফ্ল্যাগ দেখানো হচ্ছে (পিন/সাইলেন্ট)',
      'কোড স্ট্রাকচার সম্পূর্ণ রিফ্যাক্টর করা হয়েছে',
      'প্রতিটি সেকশনে সুন্দর হেডার ও বর্ণনা',
    ],
  },
];
