"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

type Props = {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  icon?: LucideIcon;
};

export default function SectionHeading({ eyebrow, title, description, icon: Icon }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="mx-auto mb-12 max-w-2xl text-center md:mb-16"
    >
      <span className="inline-flex items-center gap-2 rounded-full border border-glow/20 bg-glow/5 px-4 py-1.5 text-sm font-medium text-glow">
        {Icon && <Icon className="h-4 w-4" />}
        {eyebrow}
      </span>
      <h2 className="mt-5 text-3xl font-bold leading-tight text-white md:text-4xl lg:text-[2.75rem]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-slate-400 md:text-lg">{description}</p>
      )}
    </motion.div>
  );
}
