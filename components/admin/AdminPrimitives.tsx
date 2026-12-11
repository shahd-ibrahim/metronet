"use client";

import { useEffect, useState } from "react";
import { Check, ChevronDown, Copy } from "lucide-react";
import type { SiteData } from "@/lib/data";

export type Mutate = (fn: (d: SiteData) => void) => void;

export const inputCls =
  "w-full rounded-xl border border-white/10 bg-ink/70 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-glow/60 focus:ring-2 focus:ring-glow/20";

export function Panel({
  title,
  desc,
  children,
  actions,
}: {
  title: string;
  desc?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <section className="mb-6 rounded-2xl border border-white/10 bg-navy/60 p-5 shadow-[0_12px_40px_-24px_rgba(0,0,0,0.8)] md:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">{title}</h2>
          {desc && <p className="mt-1 text-sm text-slate-400">{desc}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

export function Field({
  label,
  hint,
  children,
  wide,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-sm font-medium text-slate-300">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function Text({
  value,
  onChange,
  ltr,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  ltr?: boolean;
  placeholder?: string;
}) {
  return (
    <input
      className={inputCls}
      value={value}
      dir={ltr ? "ltr" : undefined}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function NumberInput({
  value,
  onChange,
  min = 0,
  max = 100000,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <input
      type="number"
      className={inputCls}
      dir="ltr"
      value={Number.isFinite(value) ? value : 0}
      min={min}
      max={max}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}

export function Area({ value, onChange, rows = 3 }: { value: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <textarea
      className={`${inputCls} resize-y leading-relaxed`}
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

/** قائمة نصوص: سطر لكل عنصر */
export function Lines({ value, onChange, rows = 4 }: { value: string[]; onChange: (v: string[]) => void; rows?: number }) {
  const [text, setText] = useState(value.join("\n"));
  useEffect(() => {
    const parsed = text
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (parsed.join("\n") !== value.join("\n")) setText(value.join("\n"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <textarea
      className={`${inputCls} resize-y leading-relaxed`}
      rows={rows}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(
          e.target.value
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean),
        );
      }}
    />
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-start gap-3 text-right text-sm text-slate-300"
    >
      <span
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-electric" : "bg-white/10"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
            checked ? "right-0.5" : "right-[1.375rem]"
          }`}
        />
      </span>
      <span>
        <span className="block font-medium text-slate-200">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-slate-500">{hint}</span>}
      </span>
    </button>
  );
}

export function IconBtn({
  onClick,
  label,
  children,
  danger,
  active,
  disabled,
}: {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
  danger?: boolean;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`grid h-9 w-9 place-items-center rounded-lg border transition-colors disabled:opacity-30 ${
        danger
          ? "border-white/10 text-red-300 hover:border-red-400/50 hover:bg-red-500/10"
          : active
            ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
            : "border-white/10 text-slate-400 hover:border-white/25 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

export function ItemHeader({
  title,
  meta,
  open,
  onToggle,
  badge,
  mutedBadge,
  children,
}: {
  title: string;
  meta: string;
  open: boolean;
  onToggle: () => void;
  badge?: string;
  mutedBadge?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 p-3">
      <button type="button" onClick={onToggle} className="flex min-w-0 flex-1 items-center gap-3 text-right">
        <ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`} />
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-2">
            <span className="truncate font-semibold text-white">{title}</span>
            {badge && <span className="shrink-0 rounded-full bg-glow/15 px-2 py-0.5 text-[11px] text-glow">{badge}</span>}
            {mutedBadge && (
              <span className="shrink-0 rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] text-amber-300">
                {mutedBadge}
              </span>
            )}
          </span>
          <span className="block truncate text-xs text-slate-500">{meta}</span>
        </span>
      </button>
      <div className="flex shrink-0 gap-1.5">{children}</div>
    </div>
  );
}

export function CopyCodeBox({
  title,
  code,
  extraAction,
}: {
  title: string;
  code: string;
  extraAction?: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore if insecure context blocks clipboard
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-ink/80">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
        <span className="text-xs font-semibold text-slate-300">{title}</span>
        <div className="flex items-center gap-2">
          {extraAction}
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-glow/40 hover:text-white"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "تم النسخ" : "نسخ الكود"}
          </button>
        </div>
      </div>
      <pre className="max-h-72 overflow-x-auto p-4 font-mono text-xs leading-relaxed text-sky-200" dir="ltr">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function move<T>(list: T[], from: number, to: number) {
  if (to < 0 || to >= list.length) return;
  const [item] = list.splice(from, 1);
  list.splice(to, 0, item);
}

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}`;
