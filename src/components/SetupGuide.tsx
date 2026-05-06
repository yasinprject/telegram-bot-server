import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Copy, ChevronRight, Terminal, Package, Key, Rocket } from 'lucide-react';

interface Step {
  id: number;
  icon: React.ElementType;
  title: string;
  description: string;
  commands?: string[];
  envVars?: { key: string; desc: string }[];
  note?: string;
}

const STEPS: Step[] = [
  {
    id: 1,
    icon: Package,
    title: 'প্রজেক্ট সেটআপ',
    description: 'নতুন ফোল্ডার তৈরি করে প্রয়োজনীয় প্যাকেজ ইনস্টল করুন।',
    commands: [
      'mkdir channel-manager-bot && cd channel-manager-bot',
      'npm init -y',
      'npm install express node-telegram-bot-api dotenv',
    ],
  },
  {
    id: 2,
    icon: Key,
    title: 'Environment Variables',
    description: '.env ফাইলে আপনার credentials সেট করুন।',
    envVars: [
      { key: 'BOT_TOKEN', desc: '@BotFather থেকে পাওয়া টোকেন' },
      { key: 'CHANNEL_ID', desc: 'চ্যানেলের ID (যেমন: -100xxxxxxxxxx)' },
      { key: 'OWNER_IDS', desc: 'আপনার Telegram User ID (কমা দিয়ে একাধিক)' },
      { key: 'GHOST_MODE', desc: 'true/false - ইউজারের মেসেজ অটো ডিলিট' },
      { key: 'PORT', desc: 'সার্ভার পোর্ট (ডিফল্ট: 3000)' },
    ],
    note: 'CHANNEL_ID পেতে চ্যানেলে একটি মেসেজ ফরওয়ার্ড করুন @userinfobot এ।',
  },
  {
    id: 3,
    icon: Terminal,
    title: 'কোড সেটআপ',
    description: 'উপরের কোডটি bot.js ফাইলে সেভ করুন এবং বটকে চ্যানেলে অ্যাডমিন করুন।',
    commands: ['# বটকে চ্যানেলে Admin হিসেবে যোগ করুন', '# অবশ্যই "Post Messages" পারমিশন দিন'],
    note: 'বটকে চ্যানেলে Admin হিসেবে যোগ না করলে পোস্ট পাঠাতে পারবে না!',
  },
  {
    id: 4,
    icon: Rocket,
    title: 'বট চালু করুন',
    description: 'নিচের কমান্ড দিয়ে বট চালু করুন। Production এ pm2 ব্যবহার করুন।',
    commands: ['node bot.js', '', '# Production:', 'npm install -g pm2', 'pm2 start bot.js --name channel-bot'],
  },
];

export default function SetupGuide() {
  const [activeStep, setActiveStep] = useState(0);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const copyCommand = async (cmd: string) => {
    await navigator.clipboard.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  return (
    <div className="rounded-2xl border border-gray-700/50 bg-gray-800/50 backdrop-blur-sm">
      {/* Step indicators */}
      <div className="flex border-b border-gray-700/50 overflow-x-auto">
        {STEPS.map((step, i) => (
          <button
            key={step.id}
            onClick={() => setActiveStep(i)}
            className={`flex flex-1 items-center justify-center gap-2 px-4 py-4 text-sm font-medium transition-all min-w-[120px] ${
              i === activeStep
                ? 'border-b-2 border-blue-500 text-blue-400'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <div
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                i < activeStep
                  ? 'bg-green-500/20 text-green-400'
                  : i === activeStep
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'bg-gray-700 text-gray-500'
              }`}
            >
              {i < activeStep ? <Check size={12} /> : step.id}
            </div>
            <span className="hidden sm:inline">{step.title}</span>
          </button>
        ))}
      </div>

      {/* Step content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="p-6"
        >
          <div className="mb-6">
            <h3 className="mb-2 text-xl font-semibold text-white">
              {STEPS[activeStep].title}
            </h3>
            <p className="text-gray-400">{STEPS[activeStep].description}</p>
          </div>

          {/* Commands */}
          {STEPS[activeStep].commands && (
            <div className="mb-4 space-y-2">
              {STEPS[activeStep].commands!.filter(c => c.trim()).map((cmd, i) => (
                <div
                  key={i}
                  className="group flex items-center justify-between rounded-lg bg-gray-900/80 px-4 py-3"
                >
                  <code className={`text-sm ${cmd.startsWith('#') ? 'text-gray-500 italic' : 'text-green-400'}`}>
                    {cmd.startsWith('#') ? cmd : `$ ${cmd}`}
                  </code>
                  {!cmd.startsWith('#') && (
                    <button
                      onClick={() => copyCommand(cmd)}
                      className="ml-2 rounded p-1 text-gray-500 opacity-0 transition-all hover:text-white group-hover:opacity-100"
                    >
                      {copiedCmd === cmd ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Env vars */}
          {STEPS[activeStep].envVars && (
            <div className="mb-4 overflow-hidden rounded-xl border border-gray-700/50">
              <div className="bg-gray-900/80 px-4 py-2">
                <code className="text-xs text-gray-400">.env</code>
              </div>
              <div className="divide-y divide-gray-700/30">
                {STEPS[activeStep].envVars!.map((env) => (
                  <div key={env.key} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
                    <code className="text-sm font-medium text-cyan-400 min-w-[140px]">{env.key}</code>
                    <span className="text-sm text-gray-400">{env.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Note */}
          {STEPS[activeStep].note && (
            <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-4">
              <p className="text-sm text-yellow-300/80">
                💡 {STEPS[activeStep].note}
              </p>
            </div>
          )}

          {/* Navigation */}
          <div className="mt-6 flex justify-between">
            <button
              onClick={() => setActiveStep(Math.max(0, activeStep - 1))}
              disabled={activeStep === 0}
              className="rounded-lg bg-gray-700/50 px-4 py-2 text-sm text-gray-300 transition-all hover:bg-gray-600/50 disabled:opacity-30"
            >
              ← আগে
            </button>
            <button
              onClick={() => setActiveStep(Math.min(STEPS.length - 1, activeStep + 1))}
              disabled={activeStep === STEPS.length - 1}
              className="flex items-center gap-1 rounded-lg bg-blue-500/20 px-4 py-2 text-sm text-blue-400 transition-all hover:bg-blue-500/30 disabled:opacity-30"
            >
              পরবর্তী <ChevronRight size={16} />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
