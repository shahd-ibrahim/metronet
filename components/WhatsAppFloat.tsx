"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { WhatsAppIcon } from "./BrandIcons";
import { useSite } from "./SiteProvider";

/** زر واتساب عائم مع فقاعة ترحيب تظهر تلقائياً */
export default function WhatsAppFloat() {
  const { contact, sections, wa } = useSite();
  const [visible, setVisible] = useState(false);
  const [bubble, setBubble] = useState(false);

  useEffect(() => {
    if (!sections.whatsappFloat) return;
    const t1 = window.setTimeout(() => setVisible(true), 800);
    const t2 = window.setTimeout(() => {
      if (window.innerWidth >= 640) setBubble(true);
    }, 4000);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [sections.whatsappFloat]);

  if (!sections.whatsappFloat) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="fixed bottom-5 left-5 z-40 flex flex-col items-start gap-3 md:bottom-8 md:left-8"
        >
          <AnimatePresence>
            {bubble && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.9 }}
                className="glass relative w-64 rounded-2xl rounded-bl-sm p-4 shadow-2xl"
              >
                <button
                  onClick={() => setBubble(false)}
                  className="absolute top-2 left-2 grid h-6 w-6 place-items-center rounded-full text-slate-400 hover:bg-white/10 hover:text-white"
                  aria-label="إغلاق"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
                <p className="text-sm font-semibold text-white">مرحباً بك في ميترو نت 👋</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  كيف يمكننا مساعدتك؟ فريقنا جاهز للرد عليك الآن عبر واتساب.
                </p>
                <a
                  href={wa()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
                >
                  ابدأ المحادثة ←
                </a>
              </motion.div>
            )}
          </AnimatePresence>

          <a
            href={wa()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`تواصل معنا عبر واتساب ${contact.phoneDisplay}`}
            className="group relative grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-[0_10px_40px_-5px_rgba(16,185,129,0.7)] transition-transform hover:scale-110"
          >
            <span className="absolute inset-0 rounded-full bg-emerald-500 animate-pulse-ring" />
            <span
              className="absolute inset-0 rounded-full bg-emerald-500 animate-pulse-ring"
              style={{ animationDelay: "1.1s" }}
            />
            <WhatsAppIcon className="relative h-8 w-8" />
            <span className="pointer-events-none absolute left-full mr-0 ml-3 hidden whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-ink opacity-0 shadow-lg transition-opacity group-hover:opacity-100 md:block">
              تحدث معنا الآن
            </span>
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
