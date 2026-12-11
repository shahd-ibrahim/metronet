"use client";

import { motion } from "framer-motion";
import { Check, Globe2, MapPin, SatelliteDish, ShieldCheck, Tractor, Wrench, Zap } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { WhatsAppIcon } from "./BrandIcons";
import { useSite } from "./SiteProvider";
import { satelliteWaMessage, type SatellitePlan } from "@/lib/data";

const HIGHLIGHTS = [
  { icon: Globe2, title: "تغطية بلا حدود", desc: "يصل إلى الريف والمزارع والمناطق البعيدة" },
  { icon: Wrench, title: "تركيب احترافي", desc: "فريقنا يركّب الطبق ويضبط الإشارة بالكامل" },
  { icon: ShieldCheck, title: "اتصال مستقل", desc: "لا يعتمد على الكابلات أو الأبراج المحلية" },
  { icon: Tractor, title: "للأعمال والمنشآت", desc: "مثالي للمزارع والمحلات والشركات" },
];

export default function Satellite() {
  const { satellite, pricing, wa } = useSite();
  if (!satellite.enabled) return null;

  return (
    <section id="satellite" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          icon={SatelliteDish}
          eyebrow="خدمة جديدة — منطقة الرقة"
          title={<span className="text-gradient">{satellite.title}</span>}
          description={satellite.description}
        />

        <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          {/* الرسم التوضيحي */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8 }}
            className="glass relative overflow-hidden rounded-3xl p-6"
          >
            <SatelliteVisual />
            <div className="mt-6 grid grid-cols-2 gap-3">
              {HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="rounded-2xl border border-white/5 bg-white/[0.02] p-3">
                  <Icon className="h-5 w-5 text-glow" />
                  <p className="mt-2 text-sm font-semibold text-white">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{desc}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <div>
            {satellite.areas.length > 0 && (
              <div className="mb-6">
                <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-300">
                  <MapPin className="h-4 w-4 text-glow" />
                  المناطق المشمولة بالخدمة
                </p>
                <div className="flex flex-wrap gap-2">
                  {satellite.areas.map((a) => (
                    <span
                      key={a}
                      className="rounded-full border border-glow/20 bg-glow/5 px-3 py-1.5 text-sm text-slate-200"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {satellite.plans.map((plan, i) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  index={i}
                  currency={pricing.currency}
                  href={wa(satelliteWaMessage(plan))}
                />
              ))}
            </div>

            {pricing.satelliteNote && (
              <p className="mt-6 text-sm text-slate-500">{pricing.satelliteNote}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function PlanCard({
  plan,
  index,
  currency,
  href,
}: {
  plan: SatellitePlan;
  index: number;
  currency: string;
  href: string;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className={`glass glow-hover relative flex flex-col rounded-3xl p-5 hover:-translate-y-1 ${
        plan.popular ? "border-glow/40 shadow-[0_30px_80px_-30px_rgba(0,136,255,0.6)]" : ""
      }`}
    >
      {plan.popular && (
        <span className="absolute -top-3 right-5 rounded-full bg-gradient-to-l from-electric to-glow px-3 py-1 text-xs font-bold text-white">
          الأكثر طلباً
        </span>
      )}
      <h3 className="text-lg font-bold text-white">{plan.name}</h3>
      <div className="mt-3 flex items-end gap-1.5" dir="ltr">
        <span className="text-4xl font-bold leading-none text-white">{plan.speed}</span>
        <span className="mb-1 text-sm font-semibold text-glow">Mbps</span>
      </div>
      <p className="mt-2 inline-flex items-center gap-1 text-xs text-emerald-300">
        <Zap className="h-3 w-3" />
        {plan.installation}
      </p>
      <ul className="mt-4 space-y-2">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-xs text-slate-300">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-glow" strokeWidth={3} />
            {f}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-5">
        <div className="mb-3 flex items-baseline gap-1">
          <span className="text-2xl font-bold text-white">{plan.price}</span>
          <span className="text-xs text-slate-400">{currency} / شهرياً</span>
        </div>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`${plan.popular ? "btn-primary" : "btn-ghost"} w-full py-3 text-sm`}
        >
          <WhatsAppIcon className="h-4 w-4" />
          اطلب التركيب
        </a>
      </div>
    </motion.article>
  );
}

/** قمر صناعي يدور فوق الأرض ويرسل إشارة إلى طبق استقبال */
function SatelliteVisual() {
  return (
    <svg viewBox="0 0 400 220" className="h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id="earth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0088FF" stopOpacity="0.45" />
          <stop offset="1" stopColor="#0A1628" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#00E5FF" stopOpacity="0.55" />
          <stop offset="1" stopColor="#00E5FF" stopOpacity="0.05" />
        </linearGradient>
      </defs>

      {/* نجوم */}
      {[[30, 30], [90, 60], [150, 20], [260, 40], [340, 25], [370, 80], [60, 100], [310, 110]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.2" fill="#9cc8ff" opacity="0.6">
          <animate attributeName="opacity" values="0.2;0.9;0.2" dur={`${2 + (i % 3)}s`} repeatCount="indefinite" />
        </circle>
      ))}

      {/* الأرض */}
      <ellipse cx="200" cy="330" rx="300" ry="150" fill="url(#earth)" stroke="rgba(0,229,255,0.35)" />
      <path d="M-20 205 Q200 150 420 205" fill="none" stroke="rgba(0,229,255,0.15)" strokeDasharray="4 6" />

      {/* مدار القمر */}
      <path d="M20 120 Q200 -10 380 120" fill="none" stroke="rgba(0,136,255,0.25)" strokeDasharray="3 6" />

      {/* شعاع الإشارة */}
      <polygon points="200,62 160,196 240,196" fill="url(#beam)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2.4s" repeatCount="indefinite" />
      </polygon>
      {[0, 0.8, 1.6].map((d) => (
        <path key={d} d="M178 130 Q200 120 222 130" fill="none" stroke="#00E5FF" strokeWidth="2" strokeLinecap="round" opacity="0">
          <animateTransform attributeName="transform" type="translate" values="0,-50;0,50" dur="2.4s" begin={`${d}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;1;0" dur="2.4s" begin={`${d}s`} repeatCount="indefinite" />
        </path>
      ))}

      {/* القمر الصناعي */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,0;0,-6;0,0" dur="5s" repeatCount="indefinite" />
        <rect x="150" y="48" width="34" height="18" rx="2" fill="#0A1628" stroke="#0088FF" strokeWidth="1.5" />
        <line x1="150" y1="57" x2="184" y2="57" stroke="#0088FF" strokeWidth="0.8" />
        <line x1="167" y1="48" x2="167" y2="66" stroke="#0088FF" strokeWidth="0.8" />
        <rect x="216" y="48" width="34" height="18" rx="2" fill="#0A1628" stroke="#0088FF" strokeWidth="1.5" />
        <line x1="216" y1="57" x2="250" y2="57" stroke="#0088FF" strokeWidth="0.8" />
        <line x1="233" y1="48" x2="233" y2="66" stroke="#0088FF" strokeWidth="0.8" />
        <line x1="184" y1="57" x2="216" y2="57" stroke="#9cc8ff" strokeWidth="2" />
        <rect x="190" y="44" width="20" height="26" rx="4" fill="#0f1f38" stroke="#00E5FF" strokeWidth="1.5" />
        <circle cx="200" cy="74" r="3" fill="#00E5FF" />
      </g>

      {/* طبق الاستقبال */}
      <g transform="translate(200 196)">
        <path d="M-22 -6 Q0 14 22 -6" fill="#0f1f38" stroke="#00E5FF" strokeWidth="2" />
        <line x1="0" y1="2" x2="0" y2="-16" stroke="#00E5FF" strokeWidth="1.5" />
        <circle cx="0" cy="-17" r="2.5" fill="#00E5FF" />
        <line x1="0" y1="4" x2="0" y2="18" stroke="#6b7a90" strokeWidth="3" />
      </g>
    </svg>
  );
}
