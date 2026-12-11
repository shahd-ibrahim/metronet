"use client";

import { motion } from "framer-motion";
import { Clock, MapPin, Phone, Sparkles } from "lucide-react";
import Logo from "./Logo";
import { FacebookIcon, WhatsAppIcon } from "./BrandIcons";
import { useSite } from "./SiteProvider";
import { CATEGORIES, NAV_LINKS } from "@/lib/data";

export default function Footer() {
  const { contact, hotspot, satellite, sections, wa } = useSite();
  const year = new Date().getFullYear();
  const links = NAV_LINKS.filter((l) => {
    if (l.href === "#hotspot-login") return hotspot.enabled;
    if (l.href === "#satellite") return satellite.enabled;
    if (l.href === "#advisor") return sections.advisor;
    return true;
  });

  return (
    <footer id="contact" className="relative pt-16">
      {/* شريط الدعوة */}
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-[2rem] border border-glow/30 bg-gradient-to-l from-electric/30 via-navy to-ink p-8 md:p-12"
        >
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-glow/20 blur-3xl" />
          <div className="absolute inset-0 grid-bg opacity-40" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <span className="inline-flex items-center gap-2 text-sm font-medium text-glow">
                <Sparkles className="h-4 w-4" />
                نحن هنا لخدمتك
              </span>
              <h2 className="mt-3 text-2xl font-bold text-white md:text-4xl">
                جاهز للاتصال بسرعة المستقبل؟
              </h2>
              <p className="mt-2 text-slate-300">
                تواصل معنا الآن عبر واتساب واحصل على بطاقتك خلال دقائق.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={wa()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary px-7 py-4 text-base"
              >
                <WhatsAppIcon className="h-5 w-5" />
                راسلنا على واتساب
              </a>
              <a href={`tel:+${contact.phoneRaw}`} className="btn-ghost px-7 py-4 text-base">
                <Phone className="h-4 w-4" />
                اتصل بنا
              </a>
            </div>
          </div>
        </motion.div>
      </div>

      {/* الأعمدة */}
      <div className="mx-auto mt-16 grid max-w-7xl gap-10 px-5 md:grid-cols-2 md:px-8 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Logo showTagline />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-slate-400">
            مزوّد خدمات الإنترنت اللامحدود وبطاقات WiFi Hotspot في الحسكة والرقة، والإنترنت الفضائي في منطقة الرقة. نبني شبكة ذكية
            تربطك بالعالم بثبات وسرعة.
          </p>
          <div className="mt-6 flex gap-3">
            <a
              href={contact.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="صفحة ميترو نت على فيسبوك"
              className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-all hover:border-electric hover:bg-electric hover:text-white"
            >
              <FacebookIcon className="h-5 w-5" />
            </a>
            <a
              href={wa()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="تواصل عبر واتساب"
              className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-all hover:border-emerald-500 hover:bg-emerald-500 hover:text-white"
            >
              <WhatsAppIcon className="h-5 w-5" />
            </a>
          </div>
        </div>

        <FooterCol title="روابط سريعة">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="text-slate-400 transition-colors hover:text-glow">
                {l.label}
              </a>
            </li>
          ))}
        </FooterCol>

        <FooterCol title="خدماتنا">
          {hotspot.enabled && (
            <li>
              <a href="#hotspot-login" className="text-slate-400 transition-colors hover:text-glow">
                تسجيل دخول الهوتسبوت
              </a>
            </li>
          )}
          {CATEGORIES.map((c) => (
            <li key={c.id}>
              <a href="#packages" className="text-slate-400 transition-colors hover:text-glow">
                {c.label}
              </a>
            </li>
          ))}
          {satellite.enabled && (
            <li>
              <a href="#satellite" className="text-slate-400 transition-colors hover:text-glow">
                الإنترنت الفضائي
              </a>
            </li>
          )}
          {sections.advisor && (
            <li>
              <a href="#advisor" className="text-slate-400 transition-colors hover:text-glow">
                المستشار الذكي
              </a>
            </li>
          )}
        </FooterCol>

        <FooterCol title="تواصل معنا">
          <li className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-glow" />
            <a
              href={contact.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 transition-colors hover:text-glow"
              dir="ltr"
            >
              {contact.address}
            </a>
          </li>
          <li className="flex items-start gap-3">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-glow" />
            <a
              href={`tel:+${contact.phoneRaw}`}
              className="text-slate-400 transition-colors hover:text-glow"
              dir="ltr"
            >
              {contact.phoneDisplay}
            </a>
          </li>
          <li className="flex items-start gap-3">
            <FacebookIcon className="mt-0.5 h-4 w-4 shrink-0 text-glow" />
            <a
              href={contact.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 transition-colors hover:text-glow"
            >
              facebook.com/mmetronet
            </a>
          </li>
          <li className="flex items-start gap-3">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-glow" />
            <span className="text-slate-400">الدعم الفني متاح على مدار الساعة</span>
          </li>
        </FooterCol>
      </div>

      <div className="mx-auto mt-14 max-w-7xl border-t border-white/5 px-5 py-6 md:px-8">
        <div className="flex flex-col items-center justify-between gap-3 text-sm text-slate-500 md:flex-row">
          <p>© {year} ميترو نت — جميع الحقوق محفوظة.</p>
          <p>نربطك بالعالم ✦ الحسكة · الرقة</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-5 font-bold text-white">{title}</h3>
      <ul className="space-y-3 text-sm">{children}</ul>
    </div>
  );
}
