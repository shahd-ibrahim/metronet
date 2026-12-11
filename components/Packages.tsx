"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  CalendarRange,
  Check,
  Clock,
  Gamepad2,
  Infinity as InfinityIcon,
  Smartphone,
  Tv,
  Wifi,
  Zap,
} from "lucide-react";
import SectionHeading from "./SectionHeading";
import { WhatsAppIcon } from "./BrandIcons";
import { useSite } from "./SiteProvider";
import { CATEGORIES, packageWaMessage, type CategoryId, type Package } from "@/lib/data";

const CATEGORY_ICONS: Record<CategoryId, typeof Clock> = {
  daily: Clock,
  weekly: CalendarDays,
  monthly: CalendarRange,
};

export default function Packages() {
  const [category, setCategory] = useState<CategoryId>("weekly");
  const { packages, pricing } = useSite();
  const visible = packages.filter((p) => !p.hidden);
  const list = visible.filter((p) => p.category === category);
  const maxSpeed = Math.max(1, ...visible.map((p) => p.speed));

  return (
    <section id="packages" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          icon={Wifi}
          eyebrow="بطاقات WiFi Hotspot"
          title={
            <>
              اختر بطاقتك و<span className="text-gradient">انطلق فوراً</span>
            </>
          }
          description="باقات مرنة تناسب كل احتياج — من ساعات قليلة للتصفح السريع إلى اشتراكات شهرية مفتوحة للعائلة والعمل. جميعها بحجم مفتوح وتفعيل فوري."
        />

        {/* مبدّل الفئات */}
        <div className="mb-12 flex justify-center">
          <div
            role="tablist"
            aria-label="فئات الباقات"
            className="glass inline-flex w-full max-w-2xl flex-col gap-1 rounded-2xl p-1.5 sm:w-auto sm:flex-row sm:rounded-full"
          >
            {CATEGORIES.map((c) => {
              const Icon = CATEGORY_ICONS[c.id];
              const selected = c.id === category;
              return (
                <button
                  key={c.id}
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setCategory(c.id)}
                  className={`relative flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-colors sm:rounded-full md:text-base ${
                    selected ? "text-white" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="pkg-tab"
                      className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-l from-electric to-glow/80 shadow-[0_8px_30px_-8px_rgba(0,136,255,0.8)] sm:rounded-full"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <Icon className="h-4 w-4" />
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>

        <motion.div layout className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {list.map((pkg, i) => (
              <PackageCard key={pkg.id} pkg={pkg} index={i} maxSpeed={maxSpeed} />
            ))}
          </AnimatePresence>
        </motion.div>

        {pricing.hotspotNote && (
          <p className="mt-10 text-center text-sm text-slate-500">{pricing.hotspotNote}</p>
        )}
      </div>
    </section>
  );
}

function PackageCard({ pkg, index, maxSpeed }: { pkg: Package; index: number; maxSpeed: number }) {
  const { wa, pricing } = useSite();
  const percent = Math.round((pkg.speed / maxSpeed) * 100);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.97 }}
      transition={{ duration: 0.45, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative flex flex-col overflow-hidden rounded-3xl p-7 glass glow-hover hover:-translate-y-1 ${
        pkg.popular ? "border-glow/40 shadow-[0_0_0_1px_rgba(0,229,255,0.15),0_30px_80px_-30px_rgba(0,136,255,0.6)]" : ""
      }`}
    >
      {/* توهج علوي */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-electric/20 blur-3xl transition-opacity duration-500 group-hover:opacity-100 md:opacity-50" />

      {pkg.popular && (
        <span className="absolute top-5 left-5 rounded-full bg-gradient-to-l from-electric to-glow px-3 py-1 text-xs font-bold text-white shadow-lg">
          الأكثر طلباً
        </span>
      )}

      <div className="relative">
        <h3 className="text-xl font-bold text-white">{pkg.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-400">
          <Clock className="h-3.5 w-3.5" />
          صلاحية {pkg.validity}
        </p>

        {/* السرعة */}
        <div className="mt-6 flex items-end gap-2" dir="ltr">
          <span className="text-6xl font-bold leading-none text-white">{pkg.speed}</span>
          <span className="mb-1.5 text-lg font-semibold text-glow">Mbps</span>
        </div>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/5">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 1, delay: 0.2 + index * 0.08, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-l from-glow to-electric"
          />
        </div>

        {/* مزايا سريعة */}
        <div className="mt-6 grid grid-cols-2 gap-2 text-xs">
          <Chip icon={InfinityIcon} label="حجم مفتوح" />
          <Chip icon={Zap} label="تفعيل فوري" />
          <Chip icon={Smartphone} label={`حتى ${pkg.devices} أجهزة`} />
          {pkg.gaming ? (
            <Chip icon={Gamepad2} label="مثالية للألعاب" highlight />
          ) : pkg.streaming ? (
            <Chip icon={Tv} label="بث HD" highlight />
          ) : (
            <Chip icon={Wifi} label="تصفح سلس" />
          )}
        </div>

        <ul className="mt-6 space-y-2.5">
          {pkg.features.map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-sm text-slate-300">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-glow/10 text-glow">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              {f}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative mt-auto pt-8">
        <div className="mb-4 flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-white">{pkg.price}</span>
          <span className="text-sm text-slate-400">{pricing.currency}</span>
        </div>
        <a
          href={wa(packageWaMessage(pkg))}
          target="_blank"
          rel="noopener noreferrer"
          className={`${pkg.popular ? "btn-primary" : "btn-ghost"} w-full py-3.5`}
        >
          <WhatsAppIcon className="h-4 w-4" />
          اطلب البطاقة
        </a>
      </div>
    </motion.article>
  );
}

function Chip({
  icon: Icon,
  label,
  highlight,
}: {
  icon: typeof Clock;
  label: string;
  highlight?: boolean;
}) {
  return (
    <span
      className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-2 ${
        highlight
          ? "border-glow/25 bg-glow/10 text-glow"
          : "border-white/5 bg-white/[0.03] text-slate-300"
      }`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {label}
    </span>
  );
}
