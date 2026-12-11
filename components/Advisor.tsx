"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BrainCircuit,
  CalendarDays,
  CalendarRange,
  Check,
  Clock,
  Gamepad2,
  Globe,
  Laptop,
  RotateCcw,
  Smartphone,
  Sparkles,
  Tv,
  Users,
} from "lucide-react";
import SectionHeading from "./SectionHeading";
import { WhatsAppIcon } from "./BrandIcons";
import { useSite } from "./SiteProvider";
import { packageWaMessage, type CategoryId, type Package } from "@/lib/data";

type Usage = "browsing" | "gaming" | "streaming";

const DEVICE_OPTIONS = [
  { id: 1, label: "1 – 2", sub: "جهاز شخصي", icon: Smartphone, count: 2 },
  { id: 2, label: "3 – 5", sub: "استخدام منزلي", icon: Laptop, count: 5 },
  { id: 3, label: "6 – 10", sub: "عائلة كبيرة", icon: Users, count: 9 },
  { id: 4, label: "+10", sub: "محل أو مكتب", icon: Users, count: 14 },
];

const USAGE_OPTIONS: { id: Usage; label: string; sub: string; icon: typeof Globe; need: number }[] = [
  { id: "browsing", label: "تصفح وتواصل", sub: "مواقع، مراسلة، سوشيال", icon: Globe, need: 4 },
  { id: "streaming", label: "بث فيديو HD", sub: "يوتيوب، أفلام، بث مباشر", icon: Tv, need: 10 },
  { id: "gaming", label: "ألعاب أونلاين", sub: "استجابة سريعة وثبات", icon: Gamepad2, need: 14 },
];

const PERIOD_OPTIONS: { id: CategoryId; label: string; icon: typeof Clock }[] = [
  { id: "daily", label: "يومي", icon: Clock },
  { id: "weekly", label: "أسبوعي", icon: CalendarDays },
  { id: "monthly", label: "شهري", icon: CalendarRange },
];

type Result = { pkg: Package; required: number; match: number; reasons: string[] };

function recommend(packages: Package[], deviceId: number, usages: Usage[], period: CategoryId): Result | null {
  const devices = DEVICE_OPTIONS.find((d) => d.id === deviceId)!;
  const baseNeed = Math.max(...usages.map((u) => USAGE_OPTIONS.find((o) => o.id === u)!.need));
  // كل جهاز إضافي يضيف حملاً على الشبكة، والاستخدامات المتعددة تزيد الحمل المتزامن
  const required = Math.round(baseNeed + (devices.count - 1) * 1.8 + (usages.length - 1) * 3);

  const pool = packages.filter((p) => p.category === period).sort((a, b) => a.speed - b.speed);
  if (!pool.length) return null;
  const wantsGaming = usages.includes("gaming");
  const fit =
    pool.find((p) => p.speed >= required && p.devices >= Math.min(devices.count, 8) && (!wantsGaming || p.gaming)) ??
    pool.find((p) => p.speed >= required) ??
    pool[pool.length - 1];

  const match = Math.max(72, Math.min(99, Math.round(100 - Math.abs(fit.speed - required) * 1.2)));

  const reasons = [
    `سرعة ${fit.speed} Mbps تغطي احتياجك المقدّر بـ ${required} Mbps مع هامش أمان`,
    `مناسبة لعدد ${devices.label} أجهزة متصلة في نفس الوقت`,
  ];
  if (wantsGaming) reasons.push("زمن استجابة منخفض وأولوية في الذروة لتجربة ألعاب بلا تأخير");
  else if (usages.includes("streaming")) reasons.push("استقرار عالٍ لبث الفيديو بجودة HD دون تقطيع");
  else reasons.push("حجم مفتوح يمنحك تصفحاً سلساً دون قلق من نفاد الرصيد");

  return { pkg: fit, required, match, reasons };
}

export default function Advisor() {
  const [deviceId, setDeviceId] = useState(2);
  const [usages, setUsages] = useState<Usage[]>(["browsing", "streaming"]);
  const [period, setPeriod] = useState<CategoryId>("weekly");
  const [state, setState] = useState<"idle" | "thinking" | "done">("idle");

  const { packages, pricing, sections, wa } = useSite();
  const activePackages = useMemo(() => packages.filter((p) => !p.hidden), [packages]);
  const result = useMemo(
    () => recommend(activePackages, deviceId, usages, period),
    [activePackages, deviceId, usages, period],
  );

  if (!sections.advisor) return null;

  const toggleUsage = (u: Usage) => {
    setUsages((prev) => {
      const next = prev.includes(u) ? prev.filter((x) => x !== u) : [...prev, u];
      return next.length ? next : prev;
    });
    setState("idle");
  };

  const analyze = () => {
    setState("thinking");
    window.setTimeout(() => setState("done"), 1600);
  };

  return (
    <section id="advisor" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          icon={BrainCircuit}
          eyebrow="المستشار الذكي للباقات"
          title={
            <>
              دع <span className="text-gradient">الذكاء الاصطناعي</span> يختار بطاقتك
            </>
          }
          description="أجب عن ثلاثة أسئلة سريعة، وسيحلل المستشار الذكي احتياجك ليقترح عليك بطاقة الهوتسبوت الأنسب من ميترو نت."
        />

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          {/* الأسئلة */}
          <div className="glass rounded-3xl p-6 md:p-8">
            <Question n={1} title="كم جهازاً سيتصل بالإنترنت؟">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {DEVICE_OPTIONS.map((d) => (
                  <OptionCard
                    key={d.id}
                    selected={deviceId === d.id}
                    onClick={() => {
                      setDeviceId(d.id);
                      setState("idle");
                    }}
                    icon={d.icon}
                    label={d.label}
                    sub={d.sub}
                    ltrLabel
                  />
                ))}
              </div>
            </Question>

            <Question n={2} title="ما نوع استخدامك؟" hint="يمكنك اختيار أكثر من خيار">
              <div className="grid gap-3 sm:grid-cols-3">
                {USAGE_OPTIONS.map((u) => (
                  <OptionCard
                    key={u.id}
                    selected={usages.includes(u.id)}
                    onClick={() => toggleUsage(u.id)}
                    icon={u.icon}
                    label={u.label}
                    sub={u.sub}
                    multi
                  />
                ))}
              </div>
            </Question>

            <Question n={3} title="ما المدة التي تفضّلها؟" last>
              <div className="grid grid-cols-3 gap-3">
                {PERIOD_OPTIONS.map((p) => (
                  <OptionCard
                    key={p.id}
                    selected={period === p.id}
                    onClick={() => {
                      setPeriod(p.id);
                      setState("idle");
                    }}
                    icon={p.icon}
                    label={p.label}
                    compact
                  />
                ))}
              </div>
            </Question>

            <button
              onClick={analyze}
              disabled={state === "thinking"}
              className="btn-primary mt-8 w-full py-4 text-base disabled:opacity-70"
            >
              <Sparkles className="h-5 w-5" />
              {state === "thinking" ? "جارٍ التحليل..." : "حلّل احتياجي واقترح البطاقة"}
            </button>
          </div>

          {/* النتيجة */}
          <div className="relative flex min-h-[460px] flex-col overflow-hidden rounded-3xl border border-glow/20 bg-gradient-to-b from-navy-2/80 to-ink/80 p-6 backdrop-blur-md md:p-8">
            <div className="pointer-events-none absolute -top-20 left-1/2 h-60 w-60 -translate-x-1/2 rounded-full bg-electric/25 blur-3xl" />

            <AnimatePresence mode="wait">
              {state === "idle" && (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="relative flex flex-1 flex-col items-center justify-center text-center"
                >
                  <div className="relative grid h-28 w-28 place-items-center">
                    <span className="absolute inset-0 rounded-full border border-glow/30 animate-pulse-ring" />
                    <span className="grid h-20 w-20 place-items-center rounded-full bg-glow/10 text-glow">
                      <BrainCircuit className="h-10 w-10" />
                    </span>
                  </div>
                  <h3 className="mt-6 text-xl font-bold text-white">المستشار جاهز للتحليل</h3>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-400">
                    حدّد خياراتك ثم اضغط زر التحليل لتحصل على توصية مخصصة لك خلال ثوانٍ.
                  </p>
                </motion.div>
              )}

              {state === "thinking" && (
                <motion.div
                  key="thinking"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="relative flex flex-1 flex-col items-center justify-center"
                >
                  <NeuralPulse />
                  <div className="mt-8 w-full max-w-xs space-y-3">
                    {["تحليل عدد الأجهزة والحمل المتزامن", "تقدير السرعة المطلوبة للاستخدام", "مطابقة أفضل بطاقة من ميترو نت"].map(
                      (t, i) => (
                        <motion.div
                          key={t}
                          initial={{ opacity: 0, x: 12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.45 }}
                          className="flex items-center gap-2 text-sm text-slate-300"
                        >
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: i * 0.45 + 0.3 }}
                            className="grid h-5 w-5 place-items-center rounded-full bg-glow/15 text-glow"
                          >
                            <Check className="h-3 w-3" strokeWidth={3} />
                          </motion.span>
                          {t}
                        </motion.div>
                      ),
                    )}
                  </div>
                </motion.div>
              )}

              {state === "done" && !result && (
                <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative m-auto text-center text-slate-400">
                  لا توجد بطاقات متاحة لهذه المدة حالياً — تواصل معنا عبر واتساب.
                </motion.p>
              )}
              {state === "done" && result && (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  className="relative flex flex-1 flex-col"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-glow/10 px-3 py-1 text-xs font-semibold text-glow">
                      <Sparkles className="h-3.5 w-3.5" />
                      التوصية الأنسب لك
                    </span>
                    <button
                      onClick={() => setState("idle")}
                      className="grid h-8 w-8 place-items-center rounded-full text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
                      aria-label="إعادة التحليل"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-5 flex items-center gap-5">
                    <MatchRing value={result.match} />
                    <div>
                      <h3 className="text-2xl font-bold text-white">{result.pkg.name}</h3>
                      <p className="mt-1 text-sm text-slate-400">صلاحية {result.pkg.validity}</p>
                      <p className="mt-2 text-3xl font-bold text-white" dir="rtl">
                        <span dir="ltr">
                          {result.pkg.speed} <span className="text-base text-glow">Mbps</span>
                        </span>
                      </p>
                    </div>
                  </div>

                  <ul className="mt-6 space-y-3">
                    {result.reasons.map((r, i) => (
                      <motion.li
                        key={r}
                        initial={{ opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + i * 0.12 }}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300"
                      >
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-glow/15 text-glow">
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                        {r}
                      </motion.li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-8">
                    <div className="mb-4 flex items-baseline gap-1.5">
                      <span className="text-sm text-slate-400">السعر:</span>
                      <span className="text-2xl font-bold text-white">{result.pkg.price}</span>
                      <span className="text-sm text-slate-400">{pricing.currency}</span>
                    </div>
                    <a
                      href={wa(packageWaMessage(result.pkg))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary w-full py-3.5"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      اطلب هذه البطاقة الآن
                    </a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function Question({
  n,
  title,
  hint,
  last,
  children,
}: {
  n: number;
  title: string;
  hint?: string;
  last?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={last ? "" : "mb-8 border-b border-white/5 pb-8"}>
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-electric to-glow text-sm font-bold text-white">
          {n}
        </span>
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        {hint && <span className="text-xs text-slate-500">({hint})</span>}
      </div>
      {children}
    </div>
  );
}

function OptionCard({
  selected,
  onClick,
  icon: Icon,
  label,
  sub,
  multi,
  compact,
  ltrLabel,
}: {
  selected: boolean;
  onClick: () => void;
  icon: typeof Globe;
  label: string;
  sub?: string;
  multi?: boolean;
  compact?: boolean;
  ltrLabel?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`relative flex rounded-2xl border text-right transition-all duration-300 ${
        compact ? "items-center justify-center gap-2 px-3 py-3.5" : "flex-col items-start gap-2 p-4"
      } ${
        selected
          ? "border-glow/50 bg-glow/10 shadow-[0_0_30px_-12px_rgba(0,229,255,0.8)]"
          : "border-white/8 bg-white/[0.02] hover:border-white/20"
      }`}
    >
      {multi && (
        <span
          className={`absolute top-3 left-3 grid h-5 w-5 place-items-center rounded-md border transition-colors ${
            selected ? "border-glow bg-glow text-ink" : "border-white/20"
          }`}
        >
          {selected && <Check className="h-3 w-3" strokeWidth={3} />}
        </span>
      )}
      <Icon className={`h-5 w-5 ${selected ? "text-glow" : "text-slate-400"}`} />
      <span className={`font-semibold ${selected ? "text-white" : "text-slate-200"}`} dir={ltrLabel ? "ltr" : undefined}>
        {label}
      </span>
      {sub && !compact && <span className="text-xs text-slate-500">{sub}</span>}
    </button>
  );
}

function MatchRing({ value }: { value: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-24 w-24 shrink-0">
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id="match-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#00E5FF" />
            <stop offset="1" stopColor="#0088FF" />
          </linearGradient>
        </defs>
        <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
        <motion.circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke="url(#match-grad)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (value / 100) * c }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold text-white" dir="ltr">
          {value}%
        </span>
        <span className="text-[10px] text-slate-400">تطابق</span>
      </div>
    </div>
  );
}

function NeuralPulse() {
  const nodes = [
    [20, 30], [20, 60], [20, 90],
    [60, 20], [60, 50], [60, 80], [60, 100],
    [100, 40], [100, 75],
  ];
  const links: [number, number][] = [
    [0, 3], [0, 4], [1, 4], [1, 5], [2, 5], [2, 6], [1, 3],
    [3, 7], [4, 7], [4, 8], [5, 8], [6, 8], [5, 7],
  ];
  return (
    <svg viewBox="0 0 120 120" className="h-40 w-40">
      {links.map(([a, b], i) => (
        <motion.line
          key={i}
          x1={nodes[a][0]}
          y1={nodes[a][1]}
          x2={nodes[b][0]}
          y2={nodes[b][1]}
          stroke="#00E5FF"
          strokeWidth="0.8"
          initial={{ opacity: 0.1 }}
          animate={{ opacity: [0.1, 0.9, 0.1] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: (i % 5) * 0.18 }}
        />
      ))}
      {nodes.map(([x, y], i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={y}
          r="4"
          fill="#0088FF"
          animate={{ scale: [1, 1.4, 1], fill: ["#0088FF", "#00E5FF", "#0088FF"] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.12 }}
          style={{ transformOrigin: `${x}px ${y}px` }}
        />
      ))}
    </svg>
  );
}
