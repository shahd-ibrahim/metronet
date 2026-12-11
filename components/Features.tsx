"use client";

import { motion } from "framer-motion";
import { Cpu, CreditCard, Headset, KeyRound, MessageCircle, ShieldCheck, Signal, Wifi } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { useSite } from "./SiteProvider";

const PILLARS = [
  {
    icon: Cpu,
    title: "بنية تحتية ذكية",
    desc: "شبكة حديثة بأجهزة بث متطورة وإدارة ذكية لتوزيع الحمل، تضمن وصول الإشارة بقوة إلى كل نقطة.",
    metric: "إدارة شبكة لحظية",
  },
  {
    icon: ShieldCheck,
    title: "استقرار في أوقات الذروة",
    desc: "توزيع متوازن للسرعات يحافظ على جودة الاتصال حتى في ساعات المساء الأكثر ازدحاماً.",
    metric: "ثبات على مدار الساعة",
  },
  {
    icon: Headset,
    title: "دعم فني مباشر وسريع",
    desc: "فريق دعم محلي يستجيب لك عبر واتساب والهاتف، ويتابع أي مشكلة حتى حلّها بالكامل.",
    metric: "استجابة خلال دقائق",
  },
  {
    icon: CreditCard,
    title: "سهولة الشحن والتفعيل",
    desc: "اطلب بطاقتك بضغطة زر، استلم الكود فوراً، واتصل بالشبكة مباشرة دون أي تعقيدات.",
    metric: "تفعيل فوري بالكود",
  },
];

const STEPS = [
  { icon: MessageCircle, title: "اطلب عبر واتساب", desc: "اختر الباقة وأرسل طلبك" },
  { icon: KeyRound, title: "استلم كود البطاقة", desc: "يصلك الكود خلال لحظات" },
  { icon: Wifi, title: "اتصل وانطلق", desc: "أدخل الكود واستمتع بالسرعة" },
];

export default function Features() {
  const { sections } = useSite();
  if (!sections.features) return null;
  return (
    <section id="features" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          icon={Signal}
          eyebrow="لماذا ميترو نت؟"
          title={
            <>
              أربع ركائز تجعلنا <span className="text-gradient">الخيار الأذكى</span>
            </>
          }
          description="لا نقدّم مجرد اتصال بالإنترنت، بل تجربة شبكية متكاملة صُمّمت لتواكب إيقاع حياتك الرقمية."
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(({ icon: Icon, title, desc, metric }, i) => (
            <motion.article
              key={title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: i * 0.1 }}
              className="group glass glow-hover relative overflow-hidden rounded-3xl p-7 hover:-translate-y-1"
            >
              <span className="pointer-events-none absolute -left-6 -top-6 text-[7rem] font-bold leading-none text-white/[0.03]">
                {i + 1}
              </span>
              <div className="relative">
                <div className="relative grid h-14 w-14 place-items-center">
                  <span className="absolute inset-0 rotate-45 rounded-2xl bg-gradient-to-br from-electric/30 to-glow/10 transition-transform duration-500 group-hover:rotate-[135deg]" />
                  <span className="absolute inset-0 rotate-45 rounded-2xl border border-glow/30" />
                  <Icon className="relative h-6 w-6 text-glow" />
                </div>
                <h3 className="mt-6 text-lg font-bold text-white">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">{desc}</p>
                <div className="mt-6 flex items-center gap-2 border-t border-white/5 pt-4 text-xs font-medium text-glow">
                  <span className="h-1.5 w-1.5 rounded-full bg-glow shadow-[0_0_8px_#00E5FF]" />
                  {metric}
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* خطوات التفعيل */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
          className="glass mt-10 rounded-3xl p-6 md:p-8"
        >
          <h3 className="text-center text-lg font-bold text-white md:text-right">
            ثلاث خطوات فقط وتكون متصلاً
          </h3>
          <ol className="mt-6 grid gap-6 md:grid-cols-3 md:gap-4">
            {STEPS.map(({ icon: Icon, title, desc }, i) => (
              <li key={title} className="relative flex items-center gap-4">
                <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-electric to-glow text-white shadow-[0_10px_30px_-10px_rgba(0,136,255,0.9)]">
                  <Icon className="h-6 w-6" />
                  <span className="absolute -top-2 -left-2 grid h-6 w-6 place-items-center rounded-full border border-glow/40 bg-ink text-xs font-bold text-glow">
                    {i + 1}
                  </span>
                </span>
                <div>
                  <p className="font-semibold text-white">{title}</p>
                  <p className="text-sm text-slate-400">{desc}</p>
                </div>
                {i < STEPS.length - 1 && (
                  <span className="absolute top-1/2 left-0 hidden h-px w-12 -translate-y-1/2 bg-gradient-to-l from-glow/60 to-transparent md:block lg:w-20" />
                )}
              </li>
            ))}
          </ol>
        </motion.div>
      </div>
    </section>
  );
}
