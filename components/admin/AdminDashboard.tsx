"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  Database,
  Download,
  ExternalLink,
  LogOut,
  MapPin,
  Plus,
  RotateCcw,
  SatelliteDish,
  Save,
  Settings,
  Trash2,
  Upload,
  Wifi,
} from "lucide-react";
import { LogoMark } from "../Logo";
import { logout, saveData } from "@/app/admin/actions";
import {
  CATEGORIES,
  DEFAULT_DATA,
  POINT_TYPE_LABELS,
  withDefaults,
  type CategoryId,
  type City,
  type Package,
  type PointType,
  type SatellitePlan,
  type SiteData,
} from "@/lib/data";

type Tab = "general" | "packages" | "satellite" | "coverage" | "backup";

const TABS: { id: Tab; label: string; icon: typeof Settings }[] = [
  { id: "general", label: "الإعدادات العامة", icon: Settings },
  { id: "packages", label: "بطاقات الهوتسبوت", icon: Wifi },
  { id: "satellite", label: "الإنترنت الفضائي", icon: SatelliteDish },
  { id: "coverage", label: "التغطية والمدن", icon: MapPin },
  { id: "backup", label: "نسخ احتياطي", icon: Database },
];

type Mutate = (fn: (d: SiteData) => void) => void;

export default function AdminDashboard({
  initialData,
  storage,
  onVercel,
}: {
  initialData: SiteData;
  storage: "redis" | "file";
  onVercel: boolean;
}) {
  const [data, setData] = useState(initialData);
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(initialData));
  const [tab, setTab] = useState<Tab>("general");
  const [status, setStatus] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const dirty = useMemo(() => JSON.stringify(data) !== savedJson, [data, savedJson]);

  const mutate: Mutate = (fn) =>
    setData((prev) => {
      const next = structuredClone(prev);
      fn(next);
      return next;
    });

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const save = () =>
    startTransition(async () => {
      const res = await saveData(data);
      if (res.ok) {
        setSavedJson(JSON.stringify(data));
        setStatus({ type: "ok", text: "تم الحفظ ونشر التغييرات على الموقع" });
      } else {
        setStatus({ type: "error", text: res.error ?? "تعذّر الحفظ" });
      }
      window.setTimeout(() => setStatus(null), 5000);
    });

  return (
    <div className="min-h-screen bg-ink text-slate-200">
      {/* الشريط العلوي */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-navy/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <LogoMark className="h-9 w-auto" />
            <div>
              <p className="font-bold text-white">لوحة التحكم</p>
              <p className="text-xs text-slate-500">
                {storage === "redis" ? "التخزين: قاعدة بيانات Upstash Redis" : "التخزين: ملف data/site-data.json"}
              </p>
            </div>
          </div>
          <div className="mr-auto flex flex-wrap items-center gap-2">
            {status && (
              <span
                role="status"
                className={`rounded-lg px-3 py-2 text-sm ${
                  status.type === "ok" ? "bg-emerald-500/15 text-emerald-300" : "bg-red-500/15 text-red-300"
                }`}
              >
                {status.text}
              </span>
            )}
            {dirty && !status && <span className="text-sm text-amber-300">لديك تغييرات غير محفوظة</span>}
            <a href="/" target="_blank" className="btn-ghost px-4 py-2 text-sm">
              <ExternalLink className="h-4 w-4" />
              عرض الموقع
            </a>
            <button onClick={save} disabled={!dirty || pending} className="btn-primary px-5 py-2 text-sm disabled:opacity-40">
              <Save className="h-4 w-4" />
              {pending ? "جارٍ الحفظ..." : "حفظ التغييرات"}
            </button>
            <form action={logout}>
              <button className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 text-slate-400 hover:text-white" aria-label="تسجيل الخروج" title="تسجيل الخروج">
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </header>

      {storage === "file" && onVercel && (
        <div className="mx-auto mt-4 max-w-7xl px-4">
          <p className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm leading-relaxed text-amber-200">
            الحفظ غير متاح بعد على Vercel: من لوحة مشروعك على Vercel افتح <b>Storage</b> ← أنشئ قاعدة{" "}
            <b>Upstash for Redis</b> (مجانية) واربطها بالمشروع، ثم أعد النشر (Redeploy).
          </p>
        </div>
      )}

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[220px_1fr]">
        <nav className="flex gap-2 overflow-x-auto lg:sticky lg:top-24 lg:h-fit lg:flex-col lg:overflow-visible">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                tab === id ? "bg-electric/20 text-white ring-1 ring-glow/30" : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </nav>

        <div className="min-w-0">
          {tab === "general" && <GeneralTab data={data} mutate={mutate} />}
          {tab === "packages" && <PackagesTab data={data} mutate={mutate} />}
          {tab === "satellite" && <SatelliteTab data={data} mutate={mutate} />}
          {tab === "coverage" && <CoverageTab data={data} mutate={mutate} />}
          {tab === "backup" && <BackupTab data={data} setData={setData} />}
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* عناصر النماذج                                                       */
/* ================================================================== */

const inputCls =
  "w-full rounded-xl border border-white/10 bg-ink/70 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-glow/60 focus:ring-2 focus:ring-glow/20";

function Panel({ title, desc, children, actions }: { title: string; desc?: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section className="mb-6 rounded-2xl border border-white/10 bg-navy/60 p-5 md:p-6">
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

function Field({ label, hint, children, wide }: { label: string; hint?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-sm font-medium text-slate-300">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

function Text({ value, onChange, ltr, placeholder }: { value: string; onChange: (v: string) => void; ltr?: boolean; placeholder?: string }) {
  return <input className={inputCls} value={value} dir={ltr ? "ltr" : undefined} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}

function NumberInput({ value, onChange, min = 0, max = 100000 }: { value: number; onChange: (v: number) => void; min?: number; max?: number }) {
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

function Area({ value, onChange, rows = 3 }: { value: string; onChange: (v: string) => void; rows?: number }) {
  return <textarea className={`${inputCls} resize-y leading-relaxed`} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />;
}

/** قائمة نصوص: سطر لكل عنصر */
function Lines({ value, onChange, rows = 4 }: { value: string[]; onChange: (v: string[]) => void; rows?: number }) {
  const [text, setText] = useState(value.join("\n"));
  // مزامنة النص عند تغيّر القيمة من الخارج (استعادة نسخة مثلاً)
  useEffect(() => {
    const parsed = text.split("\n").map((l) => l.trim()).filter(Boolean);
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
        onChange(e.target.value.split("\n").map((l) => l.trim()).filter(Boolean));
      }}
    />
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2.5 text-sm text-slate-300"
    >
      <span className={`relative h-6 w-11 rounded-full transition-colors ${checked ? "bg-electric" : "bg-white/10"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "right-0.5" : "right-[1.375rem]"}`} />
      </span>
      {label}
    </button>
  );
}

function IconBtn({ onClick, label, children, danger, disabled }: { onClick: () => void; label: string; children: React.ReactNode; danger?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`grid h-9 w-9 place-items-center rounded-lg border border-white/10 transition-colors disabled:opacity-30 ${
        danger ? "text-red-300 hover:border-red-400/50 hover:bg-red-500/10" : "text-slate-400 hover:border-white/25 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function move<T>(list: T[], from: number, to: number) {
  if (to < 0 || to >= list.length) return;
  const [item] = list.splice(from, 1);
  list.splice(to, 0, item);
}

const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}`;

/* ================================================================== */
/* الإعدادات العامة                                                    */
/* ================================================================== */

function GeneralTab({ data, mutate }: { data: SiteData; mutate: Mutate }) {
  const c = data.contact;
  const h = data.hero;
  return (
    <>
      <Panel title="معلومات التواصل" desc="تظهر في التذييل وأزرار واتساب في جميع أنحاء الموقع.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="رقم الهاتف (للعرض)">
            <Text ltr value={c.phoneDisplay} onChange={(v) => mutate((d) => void (d.contact.phoneDisplay = v))} />
          </Field>
          <Field label="رقم واتساب (أرقام فقط مع رمز الدولة)" hint="مثال: 963984681202">
            <Text ltr value={c.phoneRaw} onChange={(v) => mutate((d) => void (d.contact.phoneRaw = v.replace(/\D/g, "")))} />
          </Field>
          <Field label="رابط صفحة فيسبوك">
            <Text ltr value={c.facebook} onChange={(v) => mutate((d) => void (d.contact.facebook = v))} />
          </Field>
          <Field label="العنوان">
            <Text ltr value={c.address} onChange={(v) => mutate((d) => void (d.contact.address = v))} />
          </Field>
          <Field label="رابط الموقع على خرائط Google" wide>
            <Text ltr value={c.mapsUrl} onChange={(v) => mutate((d) => void (d.contact.mapsUrl = v))} />
          </Field>
          <Field label="رسالة واتساب الافتراضية" wide>
            <Area value={c.whatsappMessage} rows={2} onChange={(v) => mutate((d) => void (d.contact.whatsappMessage = v))} />
          </Field>
        </div>
      </Panel>

      <Panel title="القسم الافتتاحي" desc="العنوان الرئيسي والوصف في أعلى الصفحة.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="السطر الأول من العنوان">
            <Text value={h.titleLine1} onChange={(v) => mutate((d) => void (d.hero.titleLine1 = v))} />
          </Field>
          <Field label="السطر الثاني (ملوّن)">
            <Text value={h.titleLine2} onChange={(v) => mutate((d) => void (d.hero.titleLine2 = v))} />
          </Field>
          <Field label="الوصف" wide>
            <Area value={h.description} rows={4} onChange={(v) => mutate((d) => void (d.hero.description = v))} />
          </Field>
        </div>
      </Panel>
    </>
  );
}

/* ================================================================== */
/* بطاقات الهوتسبوت                                                    */
/* ================================================================== */

function PackagesTab({ data, mutate }: { data: SiteData; mutate: Mutate }) {
  const [filter, setFilter] = useState<CategoryId | "all">("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const add = () => {
    const pkg: Package = {
      id: newId("pkg"),
      name: "بطاقة جديدة",
      category: filter === "all" ? "daily" : filter,
      speed: 10,
      validity: "24 ساعة",
      devices: 2,
      price: "",
      features: ["حجم مفتوح", "تفعيل فوري بالكود"],
    };
    mutate((d) => void d.packages.push(pkg));
    setOpenId(pkg.id);
  };

  return (
    <Panel
      title="بطاقات وباقات WiFi Hotspot"
      desc="أضف وعدّل واحذف البطاقات، ورتّبها كما ستظهر في الموقع."
      actions={
        <button onClick={add} className="btn-primary px-4 py-2 text-sm">
          <Plus className="h-4 w-4" /> إضافة بطاقة
        </button>
      }
    >
      <div className="mb-4 flex flex-wrap gap-2">
        {[{ id: "all" as const, label: "الكل" }, ...CATEGORIES].map((c) => (
          <button
            key={c.id}
            onClick={() => setFilter(c.id)}
            className={`rounded-full px-4 py-1.5 text-sm ${filter === c.id ? "bg-electric text-white" : "bg-white/5 text-slate-400 hover:text-white"}`}
          >
            {c.label} ({c.id === "all" ? data.packages.length : data.packages.filter((p) => p.category === c.id).length})
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {data.packages.map((p, i) =>
          filter !== "all" && p.category !== filter ? null : (
            <PackageEditor
              key={p.id}
              pkg={p}
              open={openId === p.id}
              onToggle={() => setOpenId(openId === p.id ? null : p.id)}
              isFirst={i === 0}
              isLast={i === data.packages.length - 1}
              update={(fn) => mutate((d) => fn(d.packages[i]))}
              onMove={(dir) => mutate((d) => move(d.packages, i, i + dir))}
              onDuplicate={() => mutate((d) => void d.packages.splice(i + 1, 0, { ...structuredClone(p), id: newId("pkg"), name: `${p.name} (نسخة)` }))}
              onDelete={() => confirm(`حذف "${p.name}"؟`) && mutate((d) => void d.packages.splice(i, 1))}
            />
          ),
        )}
        {data.packages.length === 0 && <p className="py-8 text-center text-slate-500">لا توجد بطاقات بعد.</p>}
      </div>
    </Panel>
  );
}

function ItemHeader({
  title,
  meta,
  open,
  onToggle,
  badge,
  children,
}: {
  title: string;
  meta: string;
  open: boolean;
  onToggle: () => void;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 p-3">
      <button type="button" onClick={onToggle} className="flex min-w-0 flex-1 items-center gap-3 text-right">
        <ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`} />
        <span className="min-w-0">
          <span className="flex items-center gap-2">
            <span className="truncate font-semibold text-white">{title}</span>
            {badge && <span className="shrink-0 rounded-full bg-glow/15 px-2 py-0.5 text-[11px] text-glow">{badge}</span>}
          </span>
          <span className="block truncate text-xs text-slate-500">{meta}</span>
        </span>
      </button>
      <div className="flex shrink-0 gap-1.5">{children}</div>
    </div>
  );
}

function PackageEditor({
  pkg,
  open,
  onToggle,
  isFirst,
  isLast,
  update,
  onMove,
  onDuplicate,
  onDelete,
}: {
  pkg: Package;
  open: boolean;
  onToggle: () => void;
  isFirst: boolean;
  isLast: boolean;
  update: (fn: (p: Package) => void) => void;
  onMove: (dir: -1 | 1) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const cat = CATEGORIES.find((c) => c.id === pkg.category)?.label;
  return (
    <div className={`rounded-xl border ${open ? "border-glow/30 bg-ink/40" : "border-white/10 bg-white/[0.02]"}`}>
      <ItemHeader
        title={pkg.name}
        meta={`${cat} · ${pkg.speed} Mbps · ${pkg.validity} · ${pkg.price || "بدون سعر"} ل.س`}
        open={open}
        onToggle={onToggle}
        badge={pkg.popular ? "الأكثر طلباً" : undefined}
      >
        <IconBtn label="تحريك لأعلى" onClick={() => onMove(-1)} disabled={isFirst}><ArrowUp className="h-4 w-4" /></IconBtn>
        <IconBtn label="تحريك لأسفل" onClick={() => onMove(1)} disabled={isLast}><ArrowDown className="h-4 w-4" /></IconBtn>
        <IconBtn label="نسخ" onClick={onDuplicate}><Copy className="h-4 w-4" /></IconBtn>
        <IconBtn label="حذف" onClick={onDelete} danger><Trash2 className="h-4 w-4" /></IconBtn>
      </ItemHeader>
      {open && (
        <div className="grid gap-4 border-t border-white/10 p-4 sm:grid-cols-2">
          <Field label="اسم البطاقة">
            <Text value={pkg.name} onChange={(v) => update((p) => void (p.name = v))} />
          </Field>
          <Field label="الفئة">
            <select className={inputCls} value={pkg.category} onChange={(e) => update((p) => void (p.category = e.target.value as CategoryId))}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </Field>
          <Field label="السرعة (Mbps)">
            <NumberInput value={pkg.speed} min={1} onChange={(v) => update((p) => void (p.speed = v))} />
          </Field>
          <Field label="مدة الصلاحية" hint="مثال: 24 ساعة، 7 أيام، 30 يوماً">
            <Text value={pkg.validity} onChange={(v) => update((p) => void (p.validity = v))} />
          </Field>
          <Field label="عدد الأجهزة الموصى به">
            <NumberInput value={pkg.devices} min={1} onChange={(v) => update((p) => void (p.devices = v))} />
          </Field>
          <Field label="السعر (ل.س)" hint="مثال: 10,000">
            <Text ltr value={pkg.price} onChange={(v) => update((p) => void (p.price = v))} />
          </Field>
          <Field label="المزايا (سطر لكل ميزة)" wide>
            <Lines value={pkg.features} onChange={(v) => update((p) => void (p.features = v))} />
          </Field>
          <div className="flex flex-wrap gap-6 sm:col-span-2">
            <Toggle label="الأكثر طلباً" checked={!!pkg.popular} onChange={(v) => update((p) => void (p.popular = v))} />
            <Toggle label="مناسبة للألعاب" checked={!!pkg.gaming} onChange={(v) => update((p) => void (p.gaming = v))} />
            <Toggle label="مناسبة للبث HD" checked={!!pkg.streaming} onChange={(v) => update((p) => void (p.streaming = v))} />
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/* الإنترنت الفضائي                                                    */
/* ================================================================== */

function SatelliteTab({ data, mutate }: { data: SiteData; mutate: Mutate }) {
  const s = data.satellite;
  const [openId, setOpenId] = useState<string | null>(null);

  const add = () => {
    const plan: SatellitePlan = {
      id: newId("sat"),
      name: "باقة جديدة",
      speed: 25,
      price: "",
      installation: "تركيب مجاني",
      features: ["حجم مفتوح طوال الشهر"],
    };
    mutate((d) => void d.satellite.plans.push(plan));
    setOpenId(plan.id);
  };

  return (
    <>
      <Panel title="قسم الإنترنت الفضائي" desc="يظهر في الصفحة الرئيسية وقائمة التنقل عند تفعيله.">
        <div className="mb-5">
          <Toggle label="إظهار قسم الإنترنت الفضائي في الموقع" checked={s.enabled} onChange={(v) => mutate((d) => void (d.satellite.enabled = v))} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="عنوان القسم" wide>
            <Text value={s.title} onChange={(v) => mutate((d) => void (d.satellite.title = v))} />
          </Field>
          <Field label="الوصف" wide>
            <Area value={s.description} rows={3} onChange={(v) => mutate((d) => void (d.satellite.description = v))} />
          </Field>
          <Field label="المناطق المشمولة (سطر لكل منطقة)" wide>
            <Lines value={s.areas} rows={5} onChange={(v) => mutate((d) => void (d.satellite.areas = v))} />
          </Field>
        </div>
      </Panel>

      <Panel
        title="باقات الإنترنت الفضائي"
        actions={
          <button onClick={add} className="btn-primary px-4 py-2 text-sm">
            <Plus className="h-4 w-4" /> إضافة باقة
          </button>
        }
      >
        <div className="space-y-3">
          {s.plans.map((p, i) => {
            const open = openId === p.id;
            const update = (fn: (x: SatellitePlan) => void) => mutate((d) => fn(d.satellite.plans[i]));
            return (
              <div key={p.id} className={`rounded-xl border ${open ? "border-glow/30 bg-ink/40" : "border-white/10 bg-white/[0.02]"}`}>
                <ItemHeader
                  title={p.name}
                  meta={`${p.speed} Mbps · ${p.price || "بدون سعر"} ل.س شهرياً · ${p.installation}`}
                  open={open}
                  onToggle={() => setOpenId(open ? null : p.id)}
                  badge={p.popular ? "الأكثر طلباً" : undefined}
                >
                  <IconBtn label="تحريك لأعلى" onClick={() => mutate((d) => move(d.satellite.plans, i, i - 1))} disabled={i === 0}><ArrowUp className="h-4 w-4" /></IconBtn>
                  <IconBtn label="تحريك لأسفل" onClick={() => mutate((d) => move(d.satellite.plans, i, i + 1))} disabled={i === s.plans.length - 1}><ArrowDown className="h-4 w-4" /></IconBtn>
                  <IconBtn label="حذف" danger onClick={() => confirm(`حذف "${p.name}"؟`) && mutate((d) => void d.satellite.plans.splice(i, 1))}><Trash2 className="h-4 w-4" /></IconBtn>
                </ItemHeader>
                {open && (
                  <div className="grid gap-4 border-t border-white/10 p-4 sm:grid-cols-2">
                    <Field label="اسم الباقة">
                      <Text value={p.name} onChange={(v) => update((x) => void (x.name = v))} />
                    </Field>
                    <Field label="السرعة (Mbps)">
                      <NumberInput value={p.speed} min={1} onChange={(v) => update((x) => void (x.speed = v))} />
                    </Field>
                    <Field label="السعر الشهري (ل.س)">
                      <Text ltr value={p.price} onChange={(v) => update((x) => void (x.price = v))} />
                    </Field>
                    <Field label="التركيب" hint="مثال: تركيب مجاني، 200,000 ل.س">
                      <Text value={p.installation} onChange={(v) => update((x) => void (x.installation = v))} />
                    </Field>
                    <Field label="المزايا (سطر لكل ميزة)" wide>
                      <Lines value={p.features} onChange={(v) => update((x) => void (x.features = v))} />
                    </Field>
                    <Toggle label="الأكثر طلباً" checked={!!p.popular} onChange={(v) => update((x) => void (x.popular = v))} />
                  </div>
                )}
              </div>
            );
          })}
          {s.plans.length === 0 && <p className="py-8 text-center text-slate-500">لا توجد باقات بعد.</p>}
        </div>
      </Panel>
    </>
  );
}

/* ================================================================== */
/* التغطية والمدن                                                      */
/* ================================================================== */

const POINT_COLORS: Record<PointType, string> = { hq: "#00E5FF", sale: "#0088FF", service: "#34d399" };

function CoverageTab({ data, mutate }: { data: SiteData; mutate: Mutate }) {
  const [cityIdx, setCityIdx] = useState(0);
  const [pointIdx, setPointIdx] = useState<number | null>(null);
  const city: City | undefined = data.cities[cityIdx];
  const update = (fn: (c: City) => void) => mutate((d) => fn(d.cities[cityIdx]));

  const addCity = () => {
    mutate((d) =>
      void d.cities.push({ id: newId("city"), name: "مدينة جديدة", tagline: "", hotspot: true, satellite: false, neighborhoods: [], points: [] }),
    );
    setCityIdx(data.cities.length);
    setPointIdx(null);
  };

  const placePoint = (e: React.MouseEvent<HTMLDivElement>) => {
    if (pointIdx === null) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    update((c) => {
      c.points[pointIdx].x = Math.min(97, Math.max(3, x));
      c.points[pointIdx].y = Math.min(95, Math.max(5, y));
    });
  };

  return (
    <>
      <Panel
        title="المدن المخدّمة"
        actions={
          <button onClick={addCity} className="btn-primary px-4 py-2 text-sm">
            <Plus className="h-4 w-4" /> إضافة مدينة
          </button>
        }
      >
        <div className="flex flex-wrap gap-2">
          {data.cities.map((c, i) => (
            <button
              key={c.id}
              onClick={() => {
                setCityIdx(i);
                setPointIdx(null);
              }}
              className={`rounded-xl px-5 py-2.5 text-sm font-medium ${i === cityIdx ? "bg-electric text-white" : "bg-white/5 text-slate-400 hover:text-white"}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </Panel>

      {city && (
        <>
          <Panel
            title={`بيانات مدينة ${city.name}`}
            actions={
              <IconBtn
                label="حذف المدينة"
                danger
                onClick={() => {
                  if (!confirm(`حذف مدينة "${city.name}" وكل نقاطها؟`)) return;
                  mutate((d) => void d.cities.splice(cityIdx, 1));
                  setCityIdx(0);
                  setPointIdx(null);
                }}
              >
                <Trash2 className="h-4 w-4" />
              </IconBtn>
            }
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="اسم المدينة">
                <Text value={city.name} onChange={(v) => update((c) => void (c.name = v))} />
              </Field>
              <Field label="وصف مختصر">
                <Text value={city.tagline} onChange={(v) => update((c) => void (c.tagline = v))} />
              </Field>
              <div className="flex flex-wrap gap-6 sm:col-span-2">
                <Toggle label="خدمة WiFi Hotspot متاحة" checked={city.hotspot} onChange={(v) => update((c) => void (c.hotspot = v))} />
                <Toggle label="خدمة الإنترنت الفضائي متاحة" checked={city.satellite} onChange={(v) => update((c) => void (c.satellite = v))} />
              </div>
              <Field label="الأحياء المخدّمة (سطر لكل حي)" wide>
                <Lines key={city.id} value={city.neighborhoods} rows={6} onChange={(v) => update((c) => void (c.neighborhoods = v))} />
              </Field>
            </div>
          </Panel>

          <Panel
            title="نقاط البيع ومراكز الصيانة"
            desc="اختر نقطة ثم انقر على الخريطة لتحديد موقعها التقريبي."
            actions={
              <button
                onClick={() => {
                  update((c) => void c.points.push({ type: "sale", name: "نقطة بيع جديدة", area: "", x: 50, y: 50 }));
                  setPointIdx(city.points.length);
                }}
                className="btn-primary px-4 py-2 text-sm"
              >
                <Plus className="h-4 w-4" /> إضافة نقطة
              </button>
            }
          >
            <div className="grid gap-5 xl:grid-cols-[1fr_1.1fr]">
              <div
                onClick={placePoint}
                className={`relative aspect-[4/3] overflow-hidden rounded-xl border border-white/10 bg-ink grid-bg ${pointIdx !== null ? "cursor-crosshair" : ""}`}
              >
                {city.points.map((p, i) => (
                  <span
                    key={i}
                    className={`absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 text-[10px] font-bold text-ink transition-transform ${
                      i === pointIdx ? "h-8 w-8 scale-110 border-white" : "h-6 w-6 border-ink"
                    }`}
                    style={{ left: `${p.x}%`, top: `${p.y}%`, background: POINT_COLORS[p.type] }}
                  >
                    {i + 1}
                  </span>
                ))}
                {pointIdx === null && (
                  <span className="absolute inset-x-0 bottom-3 text-center text-xs text-slate-500">اختر نقطة من القائمة لتحريكها</span>
                )}
              </div>

              <div className="space-y-2">
                {city.points.map((p, i) => (
                  <div
                    key={i}
                    className={`rounded-xl border p-3 ${i === pointIdx ? "border-glow/40 bg-glow/5" : "border-white/10 bg-white/[0.02]"}`}
                    onClick={() => setPointIdx(i)}
                  >
                    <div className="grid gap-2 sm:grid-cols-[auto_1fr_1fr_auto]">
                      <select
                        className={`${inputCls} sm:w-40`}
                        value={p.type}
                        onChange={(e) => update((c) => void (c.points[i].type = e.target.value as PointType))}
                      >
                        {(Object.keys(POINT_TYPE_LABELS) as PointType[]).map((t) => (
                          <option key={t} value={t}>{POINT_TYPE_LABELS[t]}</option>
                        ))}
                      </select>
                      <input className={inputCls} placeholder="الاسم" value={p.name} onChange={(e) => update((c) => void (c.points[i].name = e.target.value))} />
                      <input className={inputCls} placeholder="الحي / العنوان" value={p.area} onChange={(e) => update((c) => void (c.points[i].area = e.target.value))} />
                      <IconBtn
                        label="حذف النقطة"
                        danger
                        onClick={() => {
                          update((c) => void c.points.splice(i, 1));
                          setPointIdx(null);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </IconBtn>
                    </div>
                  </div>
                ))}
                {city.points.length === 0 && <p className="py-6 text-center text-sm text-slate-500">لا توجد نقاط بعد.</p>}
              </div>
            </div>
          </Panel>
        </>
      )}
    </>
  );
}

/* ================================================================== */
/* النسخ الاحتياطي                                                     */
/* ================================================================== */

function BackupTab({ data, setData }: { data: SiteData; setData: (d: SiteData) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `metronet-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importJson = async (file: File) => {
    try {
      setData(withDefaults(JSON.parse(await file.text())));
      setMsg("تم تحميل النسخة. راجعها ثم اضغط «حفظ التغييرات» لنشرها.");
    } catch {
      setMsg("الملف غير صالح.");
    }
  };

  return (
    <Panel title="النسخ الاحتياطي والاستعادة" desc="احفظ نسخة من كل بيانات الموقع أو استعدها من ملف.">
      <div className="flex flex-wrap gap-3">
        <button onClick={exportJson} className="btn-ghost px-5 py-2.5 text-sm">
          <Download className="h-4 w-4" /> تنزيل نسخة احتياطية
        </button>
        <button onClick={() => fileRef.current?.click()} className="btn-ghost px-5 py-2.5 text-sm">
          <Upload className="h-4 w-4" /> استعادة من ملف
        </button>
        <button
          onClick={() => {
            if (!confirm("استبدال كل البيانات بالقيم الافتراضية؟ (لن يُحفظ شيء قبل الضغط على حفظ)")) return;
            setData(structuredClone(DEFAULT_DATA));
            setMsg("تم تحميل القيم الافتراضية. اضغط «حفظ التغييرات» لاعتمادها.");
          }}
          className="btn-ghost px-5 py-2.5 text-sm text-red-300"
        >
          <RotateCcw className="h-4 w-4" /> القيم الافتراضية
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) importJson(f);
            e.target.value = "";
          }}
        />
      </div>
      {msg && (
        <p className="mt-4 flex items-center gap-2 text-sm text-emerald-300">
          <Check className="h-4 w-4" /> {msg}
        </p>
      )}
    </Panel>
  );
}
