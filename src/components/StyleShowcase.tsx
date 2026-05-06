import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Style {
  id: string;
  icon: string;
  name: string;
  description: string;
  input: string;
  output: string;
}

const STYLES: Style[] = [
  { id: 'normal', icon: '🔤', name: 'Normal', description: 'প্লেইন টেক্সট - কোন ফরম্যাটিং নেই', input: 'Hello World', output: 'Hello World' },
  { id: 'title', icon: '🏆', name: 'Title', description: 'বড় শিরোনাম - উপরে মোটা অক্ষরে', input: 'New Update', output: '🏆 𝐍𝐄𝐖 𝐔𝐏𝐃𝐀𝐓𝐄\n━━━━━━━━━━━━━━━━━' },
  { id: 'bold', icon: '𝐁', name: 'Bold', description: 'মোটা অক্ষর', input: 'Important text', output: '𝐈𝐦𝐩𝐨𝐫𝐭𝐚𝐧𝐭 𝐭𝐞𝐱𝐭' },
  { id: 'heading', icon: '🔹', name: 'Heading', description: 'সাব-হেডিং সেকশন', input: 'Features', output: '🔹 𝐅𝐞𝐚𝐭𝐮𝐫𝐞𝐬\n──────────────' },
  { id: 'bullets', icon: '•', name: 'Bullets', description: 'বুলেট পয়েন্ট লিস্ট', input: 'Feature 1\nFeature 2\nFeature 3', output: '• Feature 1\n• Feature 2\n• Feature 3' },
  { id: 'numbered', icon: '1️⃣', name: 'Numbered', description: 'নম্বর সহ লিস্ট', input: 'Step one\nStep two\nStep three', output: '𝟏. Step one\n𝟐. Step two\n𝟑. Step three' },
  { id: 'pros', icon: '✅', name: 'Pros', description: 'সুবিধাগুলো দেখাতে', input: 'Fast speed\nEasy to use', output: '✅ Fast speed\n✅ Easy to use' },
  { id: 'cons', icon: '❌', name: 'Cons', description: 'অসুবিধাগুলো দেখাতে', input: 'High price\nLimited support', output: '❌ High price\n❌ Limited support' },
  { id: 'quote', icon: '❝', name: 'Quote', description: 'উদ্ধৃতি ব্লক', input: 'Stay hungry, stay foolish.', output: '┃ Stay hungry, stay foolish.' },
  { id: 'note', icon: '📌', name: 'Note', description: 'গুরুত্বপূর্ণ নোট', input: 'This is important.', output: '📌 𝐍𝐨𝐭𝐞: This is important.' },
  { id: 'warning', icon: '⚠️', name: 'Warning', description: 'সতর্কতা বার্তা', input: 'Server maintenance at 3AM', output: '⚠️ 𝐖𝐚𝐫𝐧𝐢𝐧𝐠: Server maintenance at 3AM' },
  { id: 'highlight', icon: '✨', name: 'Highlight', description: 'হাইলাইটেড টেক্সট', input: 'Special Offer!', output: '✨ 𝐒𝐩𝐞𝐜𝐢𝐚𝐥 𝐎𝐟𝐟𝐞𝐫! ✨' },
  { id: 'code', icon: '💻', name: 'Code', description: 'ইনলাইন কোড', input: 'npm install bot', output: '`npm install bot`' },
  { id: 'divider', icon: '➖', name: 'Divider', description: 'বিভাজক রেখা', input: '(any)', output: '━━━━━━━━━━━━━━━━━━' },
  { id: 'signature', icon: '✍️', name: 'Signature', description: 'স্বাক্ষর', input: 'Admin Team', output: '— 𝘈𝘥𝘮𝘪𝘯 𝘛𝘦𝘢𝘮' },
  { id: 'center', icon: '🎯', name: 'Center', description: 'সেন্টারড টেক্সট', input: 'The End', output: '──────────────\n     𝐓𝐡𝐞 𝐄𝐧𝐝\n──────────────' },
];

export default function StyleShowcase() {
  const [selected, setSelected] = useState<string>('title');
  const active = STYLES.find((s) => s.id === selected) || STYLES[0];

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-700/50 bg-gray-800/50 backdrop-blur-sm">
      {/* Style selector grid */}
      <div className="border-b border-gray-700/50 p-4">
        <h3 className="mb-3 text-sm font-medium text-gray-400">স্টাইল নির্বাচন করুন:</h3>
        <div className="flex flex-wrap gap-2">
          {STYLES.map((style) => (
            <button
              key={style.id}
              onClick={() => setSelected(style.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                selected === style.id
                  ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                  : 'bg-gray-700/50 text-gray-400 hover:bg-gray-600/50 hover:text-gray-300'
              }`}
            >
              {style.icon} {style.name}
            </button>
          ))}
        </div>
      </div>

      {/* Preview */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="p-6"
        >
          <div className="mb-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{active.icon}</span>
              <h4 className="text-lg font-semibold text-white">{active.name}</h4>
            </div>
            <p className="mt-1 text-sm text-gray-400">{active.description}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {/* Input */}
            <div className="rounded-xl bg-gray-900/50 p-4">
              <div className="mb-2 flex items-center gap-2 text-xs text-gray-500">
                <div className="h-2 w-2 rounded-full bg-yellow-500" />
                ইনপুট
              </div>
              <pre className="whitespace-pre-line font-mono text-sm text-gray-300">{active.input}</pre>
            </div>

            {/* Output */}
            <div className="rounded-xl bg-[#0e1621] p-4">
              <div className="mb-2 flex items-center gap-2 text-xs text-gray-500">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                আউটপুট (টেলিগ্রামে)
              </div>
              <pre className="whitespace-pre-line text-sm text-gray-200">{active.output}</pre>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
