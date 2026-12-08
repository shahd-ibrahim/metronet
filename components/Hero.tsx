"use client";

import { motion } from "framer-motion";
import { Activity, ArrowLeft, Gauge, MapPin, ShieldCheck, Sparkles, Wifi } from "lucide-react";
import CountUp from "./CountUp";
import { WhatsAppIcon } from "./BrandIcons";
import { waLink } from "@/lib/data";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
};

const STATS = [
  { icon: MapPin, value: 2, suffix: "", label: "مدينتان بتغطية شاملة", sub: "الحسكة والرقة" },
  { icon: ShieldCheck, value: 24, suffix: "/7", label: "اتصال مستقر", sub: "ليلاً ونهاراً" },
  { icon: Gauge, value: 50, suffix: "", label: "Mbps سرعات مفتوحة", sub: "حتى 50 ميغابت" },
];

export default function Hero() {
  return (
    <section id="home" className="relative flex min-h-screen items-center pt-28 pb-16 md:pt-32">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-5 md:px-8 lg:grid-cols-[1.1fr_0.9fr]">
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.span
            variants={item}
            className="inline-flex items-center gap-2 rounded-full border border-glow/25 bg-glow/5 px-4 py-1.5 text-sm font-medium text-glow"
          >
            <Sparkles className="h-4 w-4" />
            شبكة ذكية من الجيل الجديد
          </motion.span>

          <motion.h1
            variants={item}
            className="mt-6 text-4xl font-bold leading-[1.25] text-white sm:text-5xl lg:text-6xl"
          >
            ميترو نت.. نربطك بالعالم
            <span className="mt-2 block text-gradient">بسرعة المستقبل</span>
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-6 max-w-xl text-lg leading-relaxed text-slate-400"
          >
            إنترنت لامحدود وشبكات WiFi Hotspot فائقة الاستقرار تغطي أحياء الحسكة والرقة. بطاقات
            بتفعيل فوري، سرعات مفتوحة للتصفح والألعاب والبث، ودعم فني يرافقك على مدار الساعة.
          </motion.p>

          <motion.div variants={item} className="mt-9 flex flex-wrap gap-3">
            <a
              href={waLink("مرحباً ميترو نت 👋 أرغب بطلب بطاقة إنترنت.")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary px-7 py-3.5 text-base"
            >
              <WhatsAppIcon className="h-5 w-5" />
              اطلب بطاقتك الآن
            </a>
            <a href="#packages" className="btn-ghost px-7 py-3.5 text-base">
              استكشف الباقات
              <ArrowLeft className="h-4 w-4" />
            </a>
            <a href="#advisor" className="btn-ghost px-5 py-3.5 text-base">
              <Sparkles className="h-4 w-4 text-glow" />
              المستشار الذكي
            </a>
          </motion.div>

          <motion.dl variants={item} className="mt-12 grid grid-cols-3 gap-3 sm:gap-4">
            {STATS.map(({ icon: Icon, value, suffix, label, sub }) => (
              <div key={label} className="glass glow-hover rounded-2xl p-3 sm:p-5">
                <Icon className="h-5 w-5 text-glow" />
                <dd className="mt-3 text-2xl font-bold text-white sm:text-3xl" dir="ltr">
                  <CountUp to={value} suffix={suffix} />
                </dd>
                <dt className="mt-1 text-xs font-medium text-slate-300 sm:text-sm">{label}</dt>
                <p className="mt-0.5 hidden text-xs text-slate-500 sm:block">{sub}</p>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <HeroVisual />
      </div>
    </section>
  );
}

/** رسم تفاعلي: نواة الشبكة الذكية مع حلقات مدارية وبطاقات حالة حية */
function HeroVisual() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
      className="relative mx-auto aspect-square w-full max-w-[480px]"
      aria-hidden="true"
    >
      {/* الحلقات المدارية */}
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#00E5FF" stopOpacity="0.9" />
            <stop offset="1" stopColor="#0088FF" stopOpacity="0.1" />
          </linearGradient>
          <radialGradient id="core" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#00E5FF" stopOpacity="0.55" />
            <stop offset="0.6" stopColor="#0088FF" stopOpacity="0.15" />
            <stop offset="1" stopColor="#0088FF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="150" fill="url(#core)" />
        <g className="origin-center animate-spin-slower" style={{ transformBox: "fill-box" }}>
          <circle cx="200" cy="200" r="185" fill="none" stroke="rgba(0,136,255,0.18)" strokeDasharray="2 10" />
        </g>
        <g className="origin-center animate-spin-slow" style={{ transformBox: "view-box", transformOrigin: "200px 200px" }}>
          <circle cx="200" cy="200" r="150" fill="none" stroke="url(#ring)" strokeWidth="1.5" strokeDasharray="220 720" strokeLinecap="round" />
          <circle cx="350" cy="200" r="5" fill="#00E5FF" />
        </g>
        <g style={{ transformOrigin: "200px 200px", animation: "spin 16s linear infinite reverse" }}>
          <circle cx="200" cy="200" r="110" fill="none" stroke="rgba(0,229,255,0.25)" strokeDasharray="60 40" />
          <circle cx="90" cy="200" r="4" fill="#0088FF" />
        </g>
        <circle cx="200" cy="200" r="72" fill="rgba(10,22,40,0.85)" stroke="rgba(0,229,255,0.4)" />
      </svg>

      {/* موجات النبض */}
      <div className="absolute inset-0 grid place-items-center">
        <span className="absolute h-36 w-36 rounded-full border border-glow/40 animate-pulse-ring" />
        <span
          className="absolute h-36 w-36 rounded-full border border-electric/40 animate-pulse-ring"
          style={{ animationDelay: "1.1s" }}
        />
        <div className="relative grid h-28 w-28 place-items-center rounded-full bg-gradient-to-br from-electric to-glow shadow-[0_0_60px_rgba(0,229,255,0.55)]">
          <Wifi className="h-12 w-12 text-white" strokeWidth={2.2} />
        </div>
      </div>

      {/* بطاقة السرعة */}
      <div className="glass absolute top-[6%] right-0 w-48 rounded-2xl p-4 animate-float sm:-right-4">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>السرعة الحالية</span>
          <Gauge className="h-4 w-4 text-glow" />
        </div>
        <div className="mt-1 text-2xl font-bold text-white" dir="ltr">
          48.6 <span className="text-sm font-medium text-glow">Mbps</span>
        </div>
        <svg viewBox="0 0 160 40" className="mt-2 h-8 w-full">
          <polyline
            fill="none"
            stroke="#00E5FF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points="0,30 16,26 32,28 48,18 64,22 80,12 96,16 112,8 128,12 144,6 160,9"
          />
        </svg>
      </div>

      {/* بطاقة الاستجابة */}
      <div
        className="glass absolute bottom-[10%] left-0 w-44 rounded-2xl p-4 animate-float sm:-left-4"
        style={{ animationDelay: "1.5s" }}
      >
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Activity className="h-4 w-4 text-electric" />
          زمن الاستجابة
        </div>
        <div className="mt-1 text-2xl font-bold text-white" dir="ltr">
          12 <span className="text-sm font-medium text-electric">ms</span>
        </div>
        <div className="mt-2 flex gap-1">
          {[60, 80, 45, 90, 70, 100, 85].map((h, i) => (
            <span
              key={i}
              className="w-full rounded-sm bg-gradient-to-t from-electric/40 to-glow"
              style={{ height: `${h * 0.22}px` }}
            />
          ))}
        </div>
      </div>

      {/* شارة الحالة */}
      <div className="glass absolute bottom-[2%] right-[12%] flex items-center gap-2 rounded-full px-4 py-2 text-sm">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </span>
        <span className="text-slate-200">الشبكة مستقرة</span>
      </div>
    </motion.div>
  );
}
