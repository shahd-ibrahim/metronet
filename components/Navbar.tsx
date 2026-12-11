"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, KeyRound, Megaphone, Menu, Sparkles, X } from "lucide-react";
import Logo from "./Logo";
import { WhatsAppIcon } from "./BrandIcons";
import { useSite } from "./SiteProvider";
import { NAV_LINKS } from "@/lib/data";

const TONE_STYLES = {
  promo: "border-glow/30 bg-gradient-to-l from-electric/25 via-navy/95 to-glow/15 text-sky-100",
  info: "border-sky-400/25 bg-navy/95 text-slate-200",
  warning: "border-amber-400/35 bg-amber-950/90 text-amber-100",
} as const;

export default function Navbar() {
  const { wa, satellite, hotspot, sections, announcement } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#home");
  const [bannerClosed, setBannerClosed] = useState(false);

  const links = NAV_LINKS.filter((l) => {
    if (l.href === "#satellite") return satellite.enabled;
    if (l.href === "#hotspot-login") return hotspot.enabled;
    if (l.href === "#advisor") return sections.advisor;
    return true;
  });
  const orderLink = wa("مرحباً ميترو نت 👋 أرغب بطلب بطاقة إنترنت.");
  const showBanner = announcement.enabled && Boolean(announcement.text) && !bannerClosed;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sectionEls = NAV_LINKS.map((l) => document.querySelector(l.href)).filter(
      (el): el is Element => !!el,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(`#${e.target.id}`);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sectionEls.forEach((s) => observer.observe(s));

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const BannerIcon =
    announcement.tone === "warning" ? AlertTriangle : announcement.tone === "promo" ? Sparkles : Megaphone;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* شريط التنبيهات والعروض */}
      {showBanner && (
        <div className={`border-b px-4 py-2 text-xs backdrop-blur-md sm:text-sm ${TONE_STYLES[announcement.tone]}`}>
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 pr-2 pl-8 relative">
            <BannerIcon className="h-4 w-4 shrink-0 text-glow" />
            <p className="text-center font-medium leading-snug">{announcement.text}</p>
            {announcement.linkLabel && announcement.linkHref && (
              <a
                href={announcement.linkHref}
                className="shrink-0 rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold text-white transition-colors hover:bg-white/25"
              >
                {announcement.linkLabel}
              </a>
            )}
            <button
              type="button"
              onClick={() => setBannerClosed(true)}
              aria-label="إغلاق التنبيه"
              className="absolute left-0 top-1/2 -translate-y-1/2 rounded-lg p-1 opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* طبقة تعتيم خلف القائمة على الجوال */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-ink/85 backdrop-blur-sm xl:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <nav
        className={`relative mx-auto mt-3 flex max-w-7xl items-center justify-between rounded-2xl px-4 py-3 transition-all duration-500 md:px-6 ${
          scrolled || open
            ? "mx-3 border border-white/10 bg-navy/90 shadow-[0_10px_40px_-15px_rgba(0,136,255,0.35)] backdrop-blur-xl xl:mx-auto"
            : "border border-transparent"
        }`}
        aria-label="التنقل الرئيسي"
      >
        <a href="#home" aria-label="ميترو نت — الرئيسية" onClick={() => setOpen(false)}>
          <Logo />
        </a>

        <ul className="hidden items-center gap-1 xl:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className={`relative rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors ${
                  active === link.href ? "text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {active === link.href && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full border border-glow/20 bg-glow/10"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {hotspot.enabled && (
            <a
              href="#hotspot-login"
              className="btn-ghost hidden border-glow/30 bg-glow/10 px-4 py-2.5 text-sm text-white hover:bg-glow/20 md:inline-flex"
            >
              <KeyRound className="h-4 w-4 text-glow" />
              دخول البطاقة
            </a>
          )}
          <a
            href={orderLink}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary hidden px-5 py-2.5 text-sm sm:inline-flex"
          >
            <WhatsAppIcon className="h-4 w-4" />
            اطلب بطاقتك
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/5 text-white xl:hidden"
            aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="relative mx-3 mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-2xl border border-white/10 bg-navy p-3 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] xl:hidden"
          >
            <ul className="flex flex-col gap-1">
              {links.map((link, i) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.035 }}
                >
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-4 py-3.5 text-base font-medium transition-colors ${
                      active === link.href
                        ? "bg-glow/10 text-white"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {link.label}
                    {active === link.href && <span className="h-2 w-2 rounded-full bg-glow" />}
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {hotspot.enabled && (
                <a
                  href="#hotspot-login"
                  onClick={() => setOpen(false)}
                  className="btn-ghost w-full border-glow/30 bg-glow/10 py-3.5 text-white"
                >
                  <KeyRound className="h-4 w-4 text-glow" />
                  تسجيل دخول الهوتسبوت
                </a>
              )}
              <a
                href={orderLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary w-full py-3.5"
              >
                <WhatsAppIcon className="h-4 w-4" />
                اطلب بطاقتك الآن
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
