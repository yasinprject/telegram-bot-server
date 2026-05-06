import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  id: number;
  from: 'bot' | 'user';
  text: string;
  buttons?: string[][];
  replyKeyboard?: string[][];
  time: string;
}

const DEMO_FLOW: Message[] = [
  {
    id: 1,
    from: 'user',
    text: '/start',
    time: '10:01',
  },
  {
    id: 2,
    from: 'bot',
    text: '🌅 সুপ্রভাত, Admin! 👋\n\n━━━━━━━━━━━━━━━━━━━━\n👑 Channel Manager Pro v2.0\n━━━━━━━━━━━━━━━━━━━━\n\n📊 আজকের পোস্ট: 3\n📈 মোট পোস্ট: 47\n🔐 Ghost Mode: ON ✅\n\n👇 নিচের মেনু থেকে কাজ শুরু করুন:',
    replyKeyboard: [
      ['📝 টেক্সট পোস্ট', '📎 মিডিয়া / অ্যালবাম'],
      ['💻 Raw HTML', '🔄 রিপোস্ট'],
      ['📋 টেমপ্লেট', '📊 পোস্ট হিস্ট্রি'],
      ['🧹 স্ক্রিন ক্লিয়ার', '❌ ক্যান্সেল'],
    ],
    time: '10:01',
  },
  {
    id: 3,
    from: 'user',
    text: '📝 টেক্সট পোস্ট',
    time: '10:02',
  },
  {
    id: 4,
    from: 'bot',
    text: '📝 টেক্সট বিল্ডার\n━━━━━━━━━━━━━━━━━━━━\n\n✏️ আপনার টেক্সট লিখে পাঠান।\n\n💡 টিপস:\n• একাধিক ব্লক যোগ করতে পারবেন\n• প্রতিটি ব্লকে আলাদা স্টাইল দিতে পারবেন',
    buttons: [['❌ বাতিল করুন']],
    time: '10:02',
  },
  {
    id: 5,
    from: 'user',
    text: 'নতুন আপডেট এসেছে!',
    time: '10:02',
  },
  {
    id: 6,
    from: 'bot',
    text: '🎨 স্টাইল নির্বাচন করুন\n━━━━━━━━━━━━━━━━━━━━\n\n👇 আপনার টেক্সটের জন্য একটি স্টাইল বেছে নিন:',
    buttons: [
      ['🔤 Normal', '🏆 Title', '𝐁 Bold'],
      ['𝐼 Italic', '🔹 Heading', '🌫 Spoiler'],
      ['✨ Highlight', '📌 Note', '⚠️ Warn'],
    ],
    time: '10:03',
  },
  {
    id: 7,
    from: 'bot',
    text: '🧾 পোস্ট প্রিভিউ:\n\n──────────────\n🏆 নতুন আপডেট এসেছে!\n━━━━━━━━━━━━━━━━━\n──────────────\n\n📊 ব্লক সংখ্যা: 1',
    buttons: [
      ['✅ পাবলিশ', '➕ ব্লক যোগ করুন'],
      ['🔕 সাইলেন্ট', '📌 পিন', '🔇 S+Pin'],
      ['↩️ শেষ ব্লক মুছুন'],
      ['❌ বাতিল করুন'],
    ],
    time: '10:03',
  },
  {
    id: 8,
    from: 'bot',
    text: '✅ সফলভাবে পাবলিশ হয়েছে!\n📌 পিন করা হয়েছে\n\nনিচের মেনু থেকে নতুন কাজ শুরু করুন।',
    time: '10:04',
  },
];

export default function PhoneMockup() {
  const [visibleMsgs, setVisibleMsgs] = useState<Message[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    if (currentIdx >= DEMO_FLOW.length) {
      const resetTimer = setTimeout(() => {
        setVisibleMsgs([]);
        setCurrentIdx(0);
      }, 5000);
      return () => clearTimeout(resetTimer);
    }

    const delay = currentIdx === 0 ? 800 : DEMO_FLOW[currentIdx].from === 'bot' ? 1200 : 600;
    const timer = setTimeout(() => {
      setVisibleMsgs((prev) => [...prev, DEMO_FLOW[currentIdx]]);
      setCurrentIdx((i) => i + 1);
    }, delay);

    return () => clearTimeout(timer);
  }, [currentIdx]);

  return (
    <div className="relative mx-auto w-[300px] sm:w-[320px]">
      {/* Phone Frame */}
      <div className="rounded-[40px] border-[6px] border-gray-800 bg-gray-900 p-1 shadow-2xl shadow-blue-500/10">
        {/* Notch */}
        <div className="absolute left-1/2 top-2 z-20 h-5 w-24 -translate-x-1/2 rounded-b-2xl bg-gray-800" />

        {/* Screen */}
        <div className="relative overflow-hidden rounded-[32px] bg-[#0e1621]">
          {/* Telegram Header */}
          <div className="sticky top-0 z-10 flex items-center gap-3 bg-[#17212b] px-4 pb-2 pt-8">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-sm font-bold text-white">
              CM
            </div>
            <div>
              <div className="text-sm font-semibold text-white">Channel Manager Pro</div>
              <div className="text-xs text-gray-400">online</div>
            </div>
          </div>

          {/* Chat Area */}
          <div className="h-[480px] overflow-y-auto px-2 py-3 scrollbar-thin" id="chat-scroll">
            <AnimatePresence>
              {visibleMsgs.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className={`mb-2 flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3 py-2 text-[11px] leading-relaxed ${
                      msg.from === 'user'
                        ? 'rounded-br-sm bg-[#2b5278] text-white'
                        : 'rounded-bl-sm bg-[#182533] text-gray-200'
                    }`}
                  >
                    <div className="whitespace-pre-line">{msg.text}</div>

                    {/* Inline Buttons */}
                    {msg.buttons && (
                      <div className="mt-2 space-y-1">
                        {msg.buttons.map((row, ri) => (
                          <div key={ri} className="flex gap-1">
                            {row.map((btn, bi) => (
                              <div
                                key={bi}
                                className="flex-1 rounded bg-[#2b5278]/60 px-1.5 py-1 text-center text-[9px] text-blue-300"
                              >
                                {btn}
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className={`mt-1 text-right text-[8px] ${msg.from === 'user' ? 'text-blue-300/50' : 'text-gray-500'}`}>
                      {msg.time}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing indicator */}
            {currentIdx < DEMO_FLOW.length && DEMO_FLOW[currentIdx]?.from === 'bot' && visibleMsgs.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="rounded-xl rounded-bl-sm bg-[#182533] px-4 py-2">
                  <div className="flex gap-1">
                    <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: '0ms' }} />
                    <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: '150ms' }} />
                    <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Reply Keyboard */}
          <AnimatePresence>
            {visibleMsgs.some((m) => m.replyKeyboard) && (
              <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="border-t border-gray-700/50 bg-[#17212b] px-2 py-2"
              >
                {visibleMsgs
                  .filter((m) => m.replyKeyboard)
                  .pop()
                  ?.replyKeyboard?.map((row, ri) => (
                    <div key={ri} className="mb-1 flex gap-1">
                      {row.map((btn, bi) => (
                        <div
                          key={bi}
                          className="flex-1 rounded-lg bg-[#2b3a4e] px-1 py-1.5 text-center text-[9px] text-gray-200"
                        >
                          {btn}
                        </div>
                      ))}
                    </div>
                  ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Input Bar */}
          <div className="flex items-center gap-2 bg-[#17212b] px-3 py-2">
            <div className="flex-1 rounded-full bg-[#242f3d] px-3 py-1.5 text-[10px] text-gray-500">
              মেসেজ লিখুন...
            </div>
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-500">
              <svg className="h-3.5 w-3.5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
