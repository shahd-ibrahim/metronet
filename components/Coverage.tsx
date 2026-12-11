"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Building2, ExternalLink, MapPin, Navigation, Radio, SatelliteDish, Store, Wifi, Wrench } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { useSite } from "./SiteProvider";
import { POINT_TYPE_LABELS, type PointType } from "@/lib/data";

const POINT_META: Record<PointType, { label: string; icon: typeof Store; color: string; ring: string }> = {
  hq: { label: POINT_TYPE_LABELS.hq, icon: Building2, color: "#00E5FF", ring: "bg-glow" },
  sale: { label: POINT_TYPE_LABELS.sale, icon: Store, color: "#0088FF", ring: "bg-electric" },
  service: { label: POINT_TYPE_LABELS.service, icon: Wrench, color: "#34d399", ring: "bg-emerald-400" },
};

export default function Coverage() {
  const { cities, contact } = useSite();
  const [cityId, setCityId] = useState(cities[0]?.id ?? "");
  const [hovered, setHovered] = useState<number | null>(null);
  const city = cities.find((c) => c.id === cityId) ?? cities[0];
  if (!city) return null;

  return (
    <section id="coverage" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          icon={Radio}
          eyebrow="خريطة التغطية"
          title={
            <>
              شبكتنا <span className="text-gradient">أقرب إليك</span> مما تتوقع
            </>
          }
          description="اختر مدينتك لاستعراض الأحياء المخدّمة ونقاط بيع البطاقات ومراكز الصيانة القريبة منك."
        />

        <div className="mb-10 flex justify-center gap-3">
          {cities.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setCityId(c.id);
                setHovered(null);
              }}
              aria-pressed={c.id === cityId}
              className={`relative flex items-center gap-2 rounded-2xl border px-6 py-3.5 text-base font-semibold transition-all md:px-10 ${
                c.id === cityId
                  ? "border-glow/50 bg-glow/10 text-white shadow-[0_0_40px_-10px_rgba(0,229,255,0.6)]"
                  : "border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/25 hover:text-white"
              }`}
            >
              <MapPin className="h-4 w-4" />
              {c.name}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          {/* الخريطة التوضيحية */}
          <div className="glass relative overflow-hidden rounded-3xl p-4 md:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-white">مدينة {city.name}</h3>
                <p className="text-sm text-slate-400">{city.tagline}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {city.hotspot && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-electric/15 px-2.5 py-1 text-xs font-medium text-sky-300">
                      <Wifi className="h-3 w-3" /> WiFi Hotspot
                    </span>
                  )}
                  {city.satellite && (
                    <a
                      href="#satellite"
                      className="inline-flex items-center gap-1 rounded-full bg-glow/15 px-2.5 py-1 text-xs font-medium text-glow hover:bg-glow/25"
                    >
                      <SatelliteDish className="h-3 w-3" /> إنترنت فضائي
                    </a>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                {(Object.keys(POINT_META) as PointType[]).map((t) => (
                  <span key={t} className="flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${POINT_META[t].ring}`} />
                    {POINT_META[t].label}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/5 bg-ink/60">
              <MapCanvas />
              {/* خط المسح */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="h-1/2 w-full bg-gradient-to-b from-transparent via-glow/[0.06] to-transparent animate-scan" />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={city.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="absolute inset-0"
                >
                  {/* خطوط الربط بين النقاط */}
                  <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                    {city.points.slice(1).map((p, i) => (
                      <motion.line
                        key={i}
                        x1={city.points[0].x}
                        y1={city.points[0].y}
                        x2={p.x}
                        y2={p.y}
                        stroke="rgba(0,229,255,0.35)"
                        strokeWidth="0.3"
                        strokeDasharray="1 1"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.8, delay: 0.2 + i * 0.1 }}
                      />
                    ))}
                  </svg>

                  {city.points.map((p, i) => {
                    const meta = POINT_META[p.type];
                    const Icon = meta.icon;
                    const active = hovered === i;
                    return (
                      <motion.button
                        key={p.name}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", delay: 0.1 + i * 0.08 }}
                        onMouseEnter={() => setHovered(i)}
                        onMouseLeave={() => setHovered(null)}
                        onFocus={() => setHovered(i)}
                        onBlur={() => setHovered(null)}
                        onClick={() => setHovered(active ? null : i)}
                        className="absolute -translate-x-1/2 -translate-y-1/2"
                        style={{ left: `${p.x}%`, top: `${p.y}%` }}
                        aria-label={`${p.name} — ${p.area}`}
                      >
                        <span
                          className={`absolute inset-0 rounded-full ${meta.ring} opacity-40 animate-pulse-ring`}
                          style={{ animationDelay: `${i * 0.3}s` }}
                        />
                        <span
                          className={`relative grid place-items-center rounded-full border-2 border-ink text-ink transition-transform ${
                            p.type === "hq" ? "h-11 w-11" : "h-8 w-8"
                          } ${active ? "scale-125" : ""}`}
                          style={{ background: meta.color, boxShadow: `0 0 24px ${meta.color}` }}
                        >
                          <Icon className={p.type === "hq" ? "h-5 w-5" : "h-4 w-4"} />
                        </span>
                        <AnimatePresence>
                          {active && (
                            <motion.span
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 6 }}
                              className="glass absolute bottom-full left-1/2 mb-3 -translate-x-1/2 whitespace-nowrap rounded-xl px-3 py-2 text-right text-xs"
                            >
                              <span className="block font-semibold text-white">{p.name}</span>
                              <span className="block text-slate-400">{p.area}</span>
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* التفاصيل */}
          <div className="flex flex-col gap-6">
            {/* المركز الرئيسي */}
            <div className="relative overflow-hidden rounded-3xl border border-glow/30 bg-gradient-to-br from-electric/20 via-navy/60 to-ink p-6">
              <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-glow/20 blur-3xl" />
              <div className="relative flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-glow/15 text-glow">
                  <Building2 className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-sm font-medium text-glow">المركز الرئيسي</p>
                  <p className="mt-1 text-xl font-bold text-white" dir="ltr">
                    {contact.address}
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    للاشتراكات، الاستفسارات، وتركيب نقاط الهوتسبوت الجديدة.
                  </p>
                  <a
                    href={contact.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost mt-4 px-5 py-2.5 text-sm"
                  >
                    <Navigation className="h-4 w-4" />
                    الاتجاهات على الخريطة
                    <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                  </a>
                </div>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={city.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35 }}
                className="glass flex-1 rounded-3xl p-6"
              >
                <h4 className="flex items-center gap-2 font-bold text-white">
                  <Radio className="h-4 w-4 text-glow" />
                  الأحياء المخدّمة في {city.name}
                  <span className="mr-auto rounded-full bg-glow/10 px-2.5 py-0.5 text-xs text-glow">
                    {city.neighborhoods.length} حياً
                  </span>
                </h4>
                <div className="mt-4 flex flex-wrap gap-2">
                  {city.neighborhoods.map((n, i) => (
                    <motion.span
                      key={n}
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm text-slate-300 transition-colors hover:border-glow/40 hover:text-white"
                    >
                      {n}
                    </motion.span>
                  ))}
                </div>

                <h4 className="mt-7 font-bold text-white">نقاط البيع ومراكز الصيانة</h4>
                <ul className="mt-3 space-y-2">
                  {city.points.map((p, i) => {
                    const meta = POINT_META[p.type];
                    const Icon = meta.icon;
                    return (
                      <li
                        key={p.name}
                        onMouseEnter={() => setHovered(i)}
                        onMouseLeave={() => setHovered(null)}
                        className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
                          hovered === i ? "border-glow/40 bg-glow/5" : "border-white/5 bg-white/[0.02]"
                        }`}
                      >
                        <span
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                          style={{ background: `${meta.color}22`, color: meta.color }}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-white">{p.name}</p>
                          <p className="text-xs text-slate-500">
                            {meta.label} · {p.area}
                            {p.phone ? ` · ${p.phone}` : ""}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/** خلفية الخريطة: شبكة شوارع تجريدية ونهر بأسلوب الخرائط الرقمية */
function MapCanvas() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id="map-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0 L0 0 0 20" fill="none" stroke="rgba(0,136,255,0.08)" strokeWidth="0.5" />
        </pattern>
        <radialGradient id="map-glow" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#0088FF" stopOpacity="0.18" />
          <stop offset="1" stopColor="#0088FF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill="url(#map-grid)" />
      <rect width="400" height="300" fill="url(#map-glow)" />
      {/* نهر */}
      <path
        d="M-10 210 C 60 190, 110 240, 180 215 S 300 160, 410 190"
        fill="none"
        stroke="rgba(0,229,255,0.12)"
        strokeWidth="14"
        strokeLinecap="round"
      />
      {/* طرق رئيسية */}
      <g fill="none" stroke="rgba(120,170,255,0.16)" strokeWidth="2">
        <path d="M0 80 L400 120" />
        <path d="M60 0 L140 300" />
        <path d="M260 0 L230 300" />
        <path d="M0 160 C 120 150, 260 170, 400 140" />
        <circle cx="208" cy="138" r="60" />
      </g>
      <g fill="none" stroke="rgba(120,170,255,0.07)" strokeWidth="1">
        <path d="M0 40 L400 60" />
        <path d="M0 250 L400 270" />
        <path d="M330 0 L350 300" />
        <path d="M20 0 L40 300" />
        <circle cx="208" cy="138" r="110" />
      </g>
    </svg>
  );
}
