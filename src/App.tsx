import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  Shield,
  Palette,
  Send,
  Image,
  FileText,
  History,
  Layout,
  Ghost,
  Pin,
  MessageSquare,
  Code2,
  Globe,
  ChevronUp,
  Star,
  BookOpen,
  Sparkles,
  Bot,
  Menu,
  X,
} from 'lucide-react';
import PhoneMockup from './components/PhoneMockup';
import CodeViewer from './components/CodeViewer';
import FeatureCard from './components/FeatureCard';
import StyleShowcase from './components/StyleShowcase';
import SetupGuide from './components/SetupGuide';
import { CHANGELOG } from './data/botCode';

export default function App() {
  
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 500);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileMenuOpen(false);
  };

  const navItems = [
    { id: 'features', label: 'ফিচার্স', icon: Sparkles },
    { id: 'demo', label: 'ডেমো', icon: Bot },
    { id: 'styles', label: 'স্টাইলস', icon: Palette },
    { id: 'setup', label: 'সেটআপ', icon: BookOpen },
    { id: 'code', label: 'কোড', icon: Code2 },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {/* ═══════════ NAVIGATION ═══════════ */}
      <nav className="fixed left-0 right-0 top-0 z-50 border-b border-gray-800/50 bg-[#0a0a0f]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/20">
              <Bot size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold sm:text-base">Channel Manager Pro</h1>
              <p className="text-[10px] text-gray-500">v2.0 — Enhanced Edition</p>
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-gray-400 transition-colors hover:bg-gray-800 hover:text-white"
              >
                <item.icon size={14} />
                {item.label}
              </button>
            ))}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-800 md:hidden"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-gray-800/50 md:hidden"
            >
              <div className="space-y-1 px-4 py-3">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => scrollTo(item.id)}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-gray-400 transition-colors hover:bg-gray-800 hover:text-white"
                  >
                    <item.icon size={16} />
                    {item.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* ═══════════ HERO SECTION ═══════════ */}
      <section id="hero" className="relative overflow-hidden pt-20">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute left-1/4 top-1/4 h-[600px] w-[600px] rounded-full bg-blue-500/5 blur-[150px]" />
          <div className="absolute bottom-1/4 right-1/4 h-[500px] w-[500px] rounded-full bg-cyan-500/5 blur-[150px]" />
          <div className="absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/5 blur-[120px]" />
        </div>

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }} />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-32">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7 }}
            >
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-1.5 text-sm text-blue-400">
                <Sparkles size={14} />
                v2.0 — সম্পূর্ণ নতুনভাবে ডিজাইন করা হয়েছে
              </div>

              <h1 className="mb-6 text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                <span className="bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
                  Channel Manager
                </span>
                <br />
                <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent">
                  Pro Bot
                </span>
              </h1>

              <p className="mb-8 max-w-lg text-lg leading-relaxed text-gray-400">
                টেলিগ্রাম চ্যানেল ম্যানেজমেন্টের জন্য সবচেয়ে শক্তিশালী বট। 
                ২৪+ স্টাইল, মাল্টি-ব্লক পোস্ট, মিডিয়া অ্যালবাম, টেমপ্লেট, 
                Ghost Mode এবং আরো অনেক কিছু — সব এক জায়গায়।
              </p>

              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => scrollTo('setup')}
                  className="group flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-3 font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-xl hover:shadow-blue-500/30"
                >
                  <Zap size={18} />
                  সেটআপ গাইড দেখুন
                </button>
                <button
                  onClick={() => scrollTo('code')}
                  className="flex items-center gap-2 rounded-xl border border-gray-700 bg-gray-800/50 px-6 py-3 font-semibold text-gray-300 transition-all hover:border-gray-600 hover:bg-gray-700/50"
                >
                  <Code2 size={18} />
                  কোড দেখুন
                </button>
              </div>

              {/* Quick stats */}
              <div className="mt-10 grid grid-cols-3 gap-4">
                {[
                  { value: '24+', label: 'স্টাইল' },
                  { value: '∞', label: 'ব্লক' },
                  { value: '0', label: 'ক্র্যাশ' },
                ].map((stat, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    className="rounded-xl border border-gray-800 bg-gray-900/50 p-4 text-center"
                  >
                    <div className="text-2xl font-black text-white">{stat.value}</div>
                    <div className="text-xs text-gray-500">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Right - Phone Mockup */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="flex justify-center"
            >
              <PhoneMockup />
            </motion.div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="relative h-24">
          <svg className="absolute bottom-0 w-full" viewBox="0 0 1440 100" preserveAspectRatio="none">
            <path
              d="M0,40 C360,100 720,0 1080,60 C1260,80 1380,50 1440,40 L1440,100 L0,100 Z"
              fill="rgba(17, 24, 39, 0.5)"
            />
          </svg>
        </div>
      </section>

      {/* ═══════════ FEATURES SECTION ═══════════ */}
      <section id="features" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16 text-center"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-purple-500/20 bg-purple-500/10 px-4 py-1.5 text-sm text-purple-400">
              <Star size={14} />
              ফিচার সমূহ
            </div>
            <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
              আপনার চ্যানেলের জন্য{' '}
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                সবকিছু
              </span>
            </h2>
            <p className="mx-auto max-w-2xl text-gray-400">
              Channel Manager Pro v2.0 এ এমন সব ফিচার আছে যা আপনার চ্যানেল পরিচালনাকে সহজ, দ্রুত এবং পেশাদার করে তুলবে।
            </p>
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <FeatureCard
              icon={Palette}
              title="24+ স্টাইল"
              description="Normal, Bold, Italic, Title, Heading, Quote, Code, Bullets, Numbered, Pros, Cons সহ ২৪টিরও বেশি স্টাইল।"
              color="bg-blue-500"
              delay={0}
            />
            <FeatureCard
              icon={Layout}
              title="মাল্টি-ব্লক পোস্ট"
              description="একটি পোস্টে একাধিক ব্লক যোগ করুন, প্রতিটি আলাদা স্টাইলে। জটিল পোস্ট তৈরি করুন সহজে।"
              color="bg-purple-500"
              delay={0.05}
            />
            <FeatureCard
              icon={Image}
              title="মিডিয়া ও অ্যালবাম"
              description="ছবি, ভিডিও, অডিও, ডকুমেন্ট এবং অ্যালবাম সাপোর্ট। ক্যাপশনসহ পোস্ট করুন।"
              color="bg-green-500"
              delay={0.1}
            />
            <FeatureCard
              icon={Ghost}
              title="Ghost Mode"
              description="আপনার পাঠানো সব মেসেজ অটো ডিলিট হবে। শুধু বটের মেসেজটি থাকবে — ক্লিন স্ক্রিন!"
              color="bg-cyan-500"
              delay={0.15}
            />
            <FeatureCard
              icon={Send}
              title="স্মার্ট পাবলিশিং"
              description="Normal, Silent, Pin, এবং Silent+Pin — চারটি পাবলিশ অপশন। দীর্ঘ পোস্ট অটো স্প্লিট হবে।"
              color="bg-orange-500"
              delay={0.2}
            />
            <FeatureCard
              icon={FileText}
              title="টেমপ্লেট সিস্টেম"
              description="ঘোষণা, আপডেট, রিভিউ — প্রি-বিল্ট টেমপ্লেট ব্যবহার করে দ্রুত পোস্ট তৈরি করুন।"
              color="bg-pink-500"
              delay={0.25}
            />
            <FeatureCard
              icon={History}
              title="পোস্ট হিস্ট্রি"
              description="সর্বশেষ ৫০টি পোস্টের হিস্ট্রি দেখুন — টাইপ, সময়, পিন স্ট্যাটাস সহ।"
              color="bg-yellow-500"
              delay={0.3}
            />
            <FeatureCard
              icon={Code2}
              title="Raw HTML সাপোর্ট"
              description="সরাসরি HTML কোড লিখে পোস্ট করুন। সব Telegram HTML ট্যাগ সমর্থিত।"
              color="bg-red-500"
              delay={0.35}
            />
            <FeatureCard
              icon={MessageSquare}
              title="ইনলাইন বাটন"
              description="পোস্টে URL বাটন যোগ করুন। একাধিক সারিতে একাধিক বাটন — সহজ সিনট্যাক্সে।"
              color="bg-indigo-500"
              delay={0.4}
            />
            <FeatureCard
              icon={Pin}
              title="অটো পিনিং"
              description="পোস্ট পাবলিশ করার সময়ই পিন করুন। Silent পিনিং এও সাপোর্ট আছে।"
              color="bg-teal-500"
              delay={0.45}
            />
            <FeatureCard
              icon={Shield}
              title="অ্যান্টি-ক্র্যাশ"
              description="UnhandledRejection ও UncaughtException হ্যান্ডল করা আছে। বট কখনো ক্র্যাশ হবে না।"
              color="bg-emerald-500"
              delay={0.5}
            />
            <FeatureCard
              icon={Globe}
              title="Health Endpoint"
              description="Express সার্ভারে /health এন্ডপয়েন্ট — আপটাইম মনিটরিং এর জন্য পারফেক্ট।"
              color="bg-violet-500"
              delay={0.55}
            />
          </div>
        </div>
      </section>

      {/* ═══════════ DEMO SECTION ═══════════ */}
      <section id="demo" className="relative py-20 sm:py-28">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-500/[0.02] to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16 text-center"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-4 py-1.5 text-sm text-cyan-400">
              <Bot size={14} />
              লাইভ ডেমো
            </div>
            <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
              দেখুন কিভাবে{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                কাজ করে
              </span>
            </h2>
            <p className="mx-auto max-w-2xl text-gray-400">
              নিচের ডেমোতে দেখুন বটের সম্পূর্ণ ওয়ার্কফ্লো — স্টার্ট থেকে পাবলিশ পর্যন্ত।
            </p>
          </motion.div>

          <div className="grid items-center gap-12 lg:grid-cols-2">
            {/* Phone */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="flex justify-center"
            >
              <PhoneMockup />
            </motion.div>

            {/* Flow description */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <h3 className="text-2xl font-bold">পোস্ট তৈরির ধাপ</h3>

              {[
                {
                  step: '১',
                  title: '/start দিয়ে শুরু করুন',
                  desc: 'বট আপনাকে সময় অনুযায়ী শুভেচ্ছা জানাবে এবং ড্যাশবোর্ড দেখাবে।',
                  color: 'from-blue-500 to-cyan-500',
                },
                {
                  step: '২',
                  title: 'পোস্ট টাইপ বেছে নিন',
                  desc: 'টেক্সট, মিডিয়া, Raw HTML, রিপোস্ট বা টেমপ্লেট — যেকোনো একটি।',
                  color: 'from-purple-500 to-pink-500',
                },
                {
                  step: '৩',
                  title: 'কন্টেন্ট পাঠান',
                  desc: 'আপনার টেক্সট বা মিডিয়া পাঠান। বাটন যোগ করতে BUTTONS: ব্যবহার করুন।',
                  color: 'from-green-500 to-emerald-500',
                },
                {
                  step: '৪',
                  title: 'স্টাইল নির্বাচন করুন',
                  desc: '২৪+ স্টাইল থেকে পছন্দের স্টাইল বেছে নিন। আরো ব্লক যোগ করুন।',
                  color: 'from-orange-500 to-yellow-500',
                },
                {
                  step: '৫',
                  title: 'প্রিভিউ দেখে পাবলিশ করুন',
                  desc: 'পোস্ট প্রিভিউ দেখুন, তারপর Normal/Silent/Pin এ পাবলিশ করুন।',
                  color: 'from-red-500 to-pink-500',
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex gap-4"
                >
                  <div
                    className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.color} text-sm font-bold shadow-lg`}
                  >
                    {item.step}
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">{item.title}</h4>
                    <p className="text-sm text-gray-400">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════ STYLES SECTION ═══════════ */}
      <section id="styles" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-pink-500/20 bg-pink-500/10 px-4 py-1.5 text-sm text-pink-400">
              <Palette size={14} />
              স্টাইল গ্যালারি
            </div>
            <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
              ২৪+ পোস্ট{' '}
              <span className="bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
                স্টাইল
              </span>
            </h2>
            <p className="mx-auto max-w-2xl text-gray-400">
              প্রতিটি স্টাইল কিভাবে কাজ করে দেখুন। ইনপুট দিন, আউটপুট দেখুন।
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <StyleShowcase />
          </motion.div>
        </div>
      </section>

      {/* ═══════════ BUTTON SYNTAX SECTION ═══════════ */}
      <section className="relative py-20 sm:py-28">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-500/[0.02] to-transparent" />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
              ইনলাইন বাটন{' '}
              <span className="bg-gradient-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">
                সিনট্যাক্স
              </span>
            </h2>
            <p className="mx-auto max-w-2xl text-gray-400">
              পোস্টে URL বাটন যোগ করার সহজ পদ্ধতি
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="rounded-2xl border border-gray-700/50 bg-gray-800/50 p-6"
            >
              <h3 className="mb-4 text-lg font-semibold text-white">📝 সিনট্যাক্স</h3>
              <div className="space-y-3">
                <div className="rounded-lg bg-gray-900/80 p-4">
                  <p className="mb-2 text-xs text-gray-500">একটি বাটন:</p>
                  <code className="text-sm text-green-400">
                    আপনার টেক্সট এখানে...
                    <br />
                    <br />
                    BUTTONS:
                    <br />
                    Button Name | https://example.com
                  </code>
                </div>
                <div className="rounded-lg bg-gray-900/80 p-4">
                  <p className="mb-2 text-xs text-gray-500">একই সারিতে একাধিক বাটন:</p>
                  <code className="text-sm text-green-400">
                    BUTTONS:
                    <br />
                    Btn1 | link1 || Btn2 | link2
                  </code>
                </div>
                <div className="rounded-lg bg-gray-900/80 p-4">
                  <p className="mb-2 text-xs text-gray-500">একাধিক সারি:</p>
                  <code className="text-sm text-green-400">
                    BUTTONS:
                    <br />
                    Row 1 Btn | link1
                    <br />
                    Row 2 Btn | link2
                  </code>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="rounded-2xl border border-gray-700/50 bg-gray-800/50 p-6"
            >
              <h3 className="mb-4 text-lg font-semibold text-white">📱 আউটপুট উদাহরণ</h3>
              {/* Telegram-style preview */}
              <div className="rounded-xl bg-[#0e1621] p-4">
                <div className="mb-3 rounded-lg bg-[#182533] p-3">
                  <p className="text-sm text-gray-200">
                    🏆 <strong>নতুন আপডেট এসেছে!</strong>
                    <br />
                    ━━━━━━━━━━━━━━━━━
                    <br />
                    <br />
                    ✅ নতুন ফিচার যোগ হয়েছে
                    <br />
                    ✅ বাগ ফিক্স করা হয়েছে
                    <br />
                    <br />
                    📌 <strong>Note:</strong> আপডেট করুন!
                  </p>
                  <div className="mt-3 space-y-1.5">
                    <div className="flex gap-1.5">
                      <div className="flex-1 rounded bg-[#2b5278]/80 py-2 text-center text-xs text-blue-300">
                        📥 ডাউনলোড
                      </div>
                      <div className="flex-1 rounded bg-[#2b5278]/80 py-2 text-center text-xs text-blue-300">
                        📖 চেঞ্জলগ
                      </div>
                    </div>
                    <div className="rounded bg-[#2b5278]/80 py-2 text-center text-xs text-blue-300">
                      🌐 ওয়েবসাইট
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════ SETUP GUIDE SECTION ═══════════ */}
      <section id="setup" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-green-500/20 bg-green-500/10 px-4 py-1.5 text-sm text-green-400">
              <BookOpen size={14} />
              সেটআপ গাইড
            </div>
            <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
              সেটআপ করুন{' '}
              <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                ৪ ধাপে
              </span>
            </h2>
            <p className="mx-auto max-w-2xl text-gray-400">
              মাত্র কয়েক মিনিটেই আপনার বট চালু করুন
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <SetupGuide />
          </motion.div>
        </div>
      </section>

      {/* ═══════════ CODE SECTION ═══════════ */}
      <section id="code" className="relative py-20 sm:py-28">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-green-500/[0.02] to-transparent" />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-1.5 text-sm text-emerald-400">
              <Code2 size={14} />
              সোর্স কোড
            </div>
            <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
              উন্নত{' '}
              <span className="bg-gradient-to-r from-emerald-400 to-green-400 bg-clip-text text-transparent">
                সোর্স কোড
              </span>
            </h2>
            <p className="mx-auto max-w-2xl text-gray-400">
              সম্পূর্ণ কোড কপি করে আপনার সার্ভারে ব্যবহার করুন। v2.0 এ নতুন ফিচার যোগ করা হয়েছে।
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <CodeViewer />
          </motion.div>
        </div>
      </section>

      {/* ═══════════ CHANGELOG SECTION ═══════════ */}
      <section id="changelog" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
              চেঞ্জলগ{' '}
              <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                v2.0
              </span>
            </h2>
            <p className="text-gray-400">কি কি পরিবর্তন ও উন্নতি করা হয়েছে</p>
          </motion.div>

          {CHANGELOG.map((release) => (
            <motion.div
              key={release.version}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="rounded-2xl border border-gray-700/50 bg-gray-800/50 p-6"
            >
              <div className="mb-4 flex items-center gap-3">
                <span className="rounded-lg bg-gradient-to-r from-yellow-500 to-orange-500 px-3 py-1 text-sm font-bold">
                  v{release.version}
                </span>
                <span className="text-sm text-gray-500">{release.date}</span>
              </div>
              <ul className="space-y-3">
                {release.changes.map((change, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-start gap-3"
                  >
                    <div className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-green-400" />
                    <span className="text-sm text-gray-300">{change}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══════════ FOOTER ═══════════ */}
      <footer className="border-t border-gray-800/50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400">
                <Bot size={22} className="text-white" />
              </div>
              <div className="text-left">
                <h3 className="font-bold">Channel Manager Pro</h3>
                <p className="text-xs text-gray-500">v2.0 — Enhanced Edition</p>
              </div>
            </div>
            <p className="max-w-md text-sm text-gray-500">
              টেলিগ্রাম চ্যানেল ম্যানেজমেন্টের জন্য সবচেয়ে শক্তিশালী ও ব্যবহারবান্ধব বট।
              সম্পূর্ণ ফ্রি ও ওপেন সোর্স।
            </p>
            <div className="flex gap-4 text-gray-600">
              <span className="text-xs">Node.js</span>
              <span className="text-gray-700">•</span>
              <span className="text-xs">Express</span>
              <span className="text-gray-700">•</span>
              <span className="text-xs">node-telegram-bot-api</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ═══════════ BACK TO TOP ═══════════ */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-6 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-blue-500 shadow-lg shadow-blue-500/25 transition-colors hover:bg-blue-600"
          >
            <ChevronUp size={20} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
