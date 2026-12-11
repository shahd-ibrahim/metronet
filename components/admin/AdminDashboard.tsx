"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MapPin,
  Megaphone,
  Percent,
  Plus,
  RotateCcw,
  SatelliteDish,
  Save,
  Search,
  Settings,
  Sliders,
  Sparkles,
  Table2,
  Trash2,
  Undo2,
  Upload,
  Wifi,
} from "lucide-react";
import { LogoMark } from "../Logo";
import { logout, saveData } from "@/app/admin/actions";
import {
  CATEGORIES,
  DEFAULT_DATA,
  NETWORK_STATUS_LABELS,
  POINT_TYPE_LABELS,
  withDefaults,
  type AnnouncementTone,
  type CategoryId,
  type City,
  type NetworkStatusLevel,
  type Package,
  type PointType,
  type SatellitePlan,
  type SiteData,
} from "@/lib/data";
import {
  Area,
  Field,
  IconBtn,
  ItemHeader,
  Lines,
  NumberInput,
  Panel,
  Text,
  Toggle,
  inputCls,
  move,
  newId,
  type Mutate,
} from "./AdminPrimitives";
import HotspotAdminTab from "./HotspotAdminTab";

type Tab = "overview" | "hotspot" | "packages" | "satellite" | "coverage" | "general" | "backup";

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
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [status, setStatus] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const dirty = useMemo(() => JSON.stringify(data) !== savedJson, [data, savedJson]);

  const mutate: Mutate = useCallback(
    (fn) =>
      setData((prev) => {
        const next = structuredClone(prev);
        fn(next);
        return next;
      }),
    [],
  );

  const save = useCallback(() => {
    if (!dirty || pending) return;
    startTransition(async () => {
      const res = await saveData(data);
      if (res.ok) {
        setSavedJson(JSON.stringify(data));
        setLastSavedAt(new Date().toLocaleTimeString("ar-SY", { hour: "2-digit", minute: "2-digit" }));
        setStatus({ type: "ok", text: "تم الحفظ ونشر التغييرات على الموقع فوراً" });
      } else {
        setStatus({ type: "error", text: res.error ?? "تعذّر الحفظ" });
      }
      window.setTimeout(() => setStatus(null), 5000);
    });
  }, [data, dirty, pending]);

  const discardChanges = () => {
    if (!confirm("تجاهل كل التغييرات غير المحفوظة والعودة لآخر نسخة محفوظة؟")) return;
    setData(JSON.parse(savedJson) as SiteData);
  };

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [dirty, save]);

  const activePkgCount = data.packages.filter((p) => !p.hidden).length;

  const navItems: {
    id: Tab;
    label: string;
    icon: typeof Settings;
    badge?: string;
    dot?: "green" | "gray";
  }[] = [
    { id: "overview", label: "نظرة عامة", icon: LayoutDashboard },
    {
      id: "hotspot",
      label: "الهوتسبوت والمايكروتك",
      icon: KeyRound,
      dot: data.hotspot.enabled ? "green" : "gray",
    },
    {
      id: "packages",
      label: "البطاقات والأسعار",
      icon: Wifi,
      badge: `${activePkgCount}/${data.packages.length}`,
    },
    {
      id: "satellite",
      label: "الإنترنت الفضائي",
      icon: SatelliteDish,
      dot: data.satellite.enabled ? "green" : "gray",
    },
    {
      id: "coverage",
      label: "التغطية ونقاط البيع",
      icon: MapPin,
      badge: String(data.cities.length),
    },
    { id: "general", label: "الإعدادات والمحتوى", icon: Settings },
    { id: "backup", label: "النسخ الاحتياطي", icon: Database },
  ];

  return (
    <div className="min-h-screen bg-ink text-slate-200">
      {/* الشريط العلوي */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-navy/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <LogoMark className="h-9 w-auto" />
            <div>
              <div className="flex items-center gap-2">
                <p className="font-bold text-white">لوحة إدارة ميترو نت</p>
                <span className="hidden rounded-full border border-glow/25 bg-glow/10 px-2 py-0.5 text-[11px] font-medium text-glow sm:inline">
                  إدارة متكاملة
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {storage === "redis" ? "التخزين: Upstash Redis" : "التخزين المحلي: data/site-data.json"}
                {lastSavedAt ? ` · آخر حفظ: ${lastSavedAt}` : ""}
              </p>
            </div>
          </div>

          <div className="mr-auto flex flex-wrap items-center gap-2">
            {status && (
              <span
                role="status"
                className={`rounded-xl px-3 py-2 text-xs font-medium sm:text-sm ${
                  status.type === "ok"
                    ? "border border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
                    : "border border-red-400/30 bg-red-500/15 text-red-200"
                }`}
              >
                {status.text}
              </span>
            )}
            {dirty && !status && (
              <span className="flex items-center gap-1.5 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-200">
                <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
                تغييرات غير محفوظة
              </span>
            )}
            {dirty && (
              <button
                type="button"
                onClick={discardChanges}
                className="btn-ghost px-3.5 py-2 text-xs sm:text-sm"
                title="تراجع عن التغييرات غير المحفوظة"
              >
                <Undo2 className="h-4 w-4" />
                تراجع
              </button>
            )}
            <a href="/" target="_blank" className="btn-ghost px-3.5 py-2 text-xs sm:text-sm">
              <ExternalLink className="h-4 w-4" />
              عرض الموقع
            </a>
            <button
              onClick={save}
              disabled={!dirty || pending}
              className="btn-primary px-4 py-2 text-xs disabled:opacity-40 sm:px-5 sm:text-sm"
              title="حفظ التغييرات (Ctrl+S)"
            >
              <Save className="h-4 w-4" />
              {pending ? "جارٍ الحفظ..." : "حفظ ونشر"}
            </button>
            <form action={logout}>
              <button
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 text-slate-400 transition-colors hover:border-white/25 hover:text-white"
                aria-label="تسجيل الخروج"
                title="تسجيل الخروج"
              >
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

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[245px_1fr]">
        {/* القائمة الجانبية */}
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <nav className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {navItems.map(({ id, label, icon: Icon, badge, dot }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex shrink-0 items-center justify-between gap-2.5 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                  tab === id
                    ? "bg-electric/20 text-white shadow-[0_8px_24px_-12px_rgba(0,136,255,0.7)] ring-1 ring-glow/35"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${tab === id ? "text-glow" : ""}`} />
                  {label}
                </span>
                {badge && (
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-slate-300" dir="ltr">
                    {badge}
                  </span>
                )}
                {dot && (
                  <span
                    className={`h-2 w-2 rounded-full ${dot === "green" ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-slate-600"}`}
                  />
                )}
              </button>
            ))}
          </nav>

          <div className="mt-4 hidden rounded-2xl border border-white/10 bg-navy/50 p-4 text-xs text-slate-400 lg:block">
            <p className="font-semibold text-slate-200">تلميح سريع</p>
            <p className="mt-1.5 leading-relaxed">
              اضغط <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-glow">Ctrl + S</kbd> في
              أي وقت لحفظ ونشر التعديلات فوراً.
            </p>
          </div>
        </aside>

        <div className="min-w-0">
          {tab === "overview" && <OverviewTab data={data} mutate={mutate} setTab={setTab} storage={storage} />}
          {tab === "hotspot" && <HotspotAdminTab data={data} mutate={mutate} />}
          {tab === "packages" && <PackagesTab data={data} mutate={mutate} />}
          {tab === "satellite" && <SatelliteTab data={data} mutate={mutate} />}
          {tab === "coverage" && <CoverageTab data={data} mutate={mutate} />}
          {tab === "general" && <GeneralTab data={data} mutate={mutate} />}
          {tab === "backup" && <BackupTab data={data} setData={setData} storage={storage} />}
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* 1) نظرة عامة — لوحة القيادة                                         */
/* ================================================================== */

function OverviewTab({
  data,
  mutate,
  setTab,
  storage,
}: {
  data: SiteData;
  mutate: Mutate;
  setTab: (t: Tab) => void;
  storage: "redis" | "file";
}) {
  const activePackages = data.packages.filter((p) => !p.hidden).length;
  const hiddenPackages = data.packages.length - activePackages;
  const totalPoints = data.cities.reduce((sum, c) => sum + c.points.length, 0);
  const totalNeighborhoods = data.cities.reduce((sum, c) => sum + c.neighborhoods.length, 0);

  return (
    <>
      {/* بطاقات الإحصائيات */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Wifi}
          label="بطاقات الهوتسبوت"
          value={String(activePackages)}
          sub={hiddenPackages > 0 ? `${hiddenPackages} بطاقة مخفية مؤقتاً` : "جميع البطاقات ظاهرة للعملاء"}
          accent="text-glow"
          onClick={() => setTab("packages")}
        />
        <StatCard
          icon={KeyRound}
          label="بوابة MikroTik Hotspot"
          value={data.hotspot.enabled ? "مفعّلة" : "معطّلة"}
          sub={data.hotspot.loginUrl || "لم يُضبط رابط السيرفر"}
          accent={data.hotspot.enabled ? "text-emerald-400" : "text-slate-400"}
          onClick={() => setTab("hotspot")}
          ltrSub
        />
        <StatCard
          icon={MapPin}
          label="التغطية ونقاط البيع"
          value={`${data.cities.length} مدن`}
          sub={`${totalNeighborhoods} حي · ${totalPoints} نقطة بيع ومركز`}
          accent="text-sky-400"
          onClick={() => setTab("coverage")}
        />
        <StatCard
          icon={SatelliteDish}
          label="الإنترنت الفضائي"
          value={data.satellite.enabled ? `${data.satellite.plans.length} باقات` : "مخفي"}
          sub={`${data.satellite.areas.length} منطقة مشمولة`}
          accent={data.satellite.enabled ? "text-cyan-300" : "text-slate-400"}
          onClick={() => setTab("satellite")}
        />
      </div>

      {/* التحكم الفوري بحالة الشبكة والتنبيهات */}
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel
          title="حالة الشبكة الحية"
          desc="تظهر للمشتركين في أعلى الموقع وداخل بوابة دخول الهوتسبوت (مفيدة أثناء الصيانة أو الضغط)."
        >
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: "online", label: "مستقرة", defaultText: "الشبكة مستقرة", cls: "border-emerald-400/50 bg-emerald-400/15 text-emerald-200" },
                { id: "maintenance", label: "صيانة", defaultText: "صيانة دورية جارية", cls: "border-amber-400/50 bg-amber-400/15 text-amber-200" },
                { id: "busy", label: "ضغط/تنبيه", defaultText: "ضغط مرتفع على الشبكة", cls: "border-rose-400/50 bg-rose-400/15 text-rose-200" },
              ] as const
            ).map((opt) => {
              const active = data.networkStatus.level === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    mutate((d) => {
                      d.networkStatus.level = opt.id;
                      d.networkStatus.label = opt.defaultText;
                    })
                  }
                  className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all ${
                    active ? opt.cls : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <div className="mt-4">
            <Field label="النص الظاهر للزبائن">
              <Text
                value={data.networkStatus.label}
                onChange={(v) => mutate((d) => void (d.networkStatus.label = v))}
              />
            </Field>
          </div>
        </Panel>

        <Panel
          title="شريط التنبيهات والعروض العاجل"
          desc="انشر عرضاً جديداً أو تنويه صيانة يظهر في أعلى الموقع لجميع الزوار."
        >
          <div className="mb-4">
            <Toggle
              checked={data.announcement.enabled}
              onChange={(v) => mutate((d) => void (d.announcement.enabled = v))}
              label="تفعيل الشريط العلوي الآن"
            />
          </div>
          <div className="space-y-3">
            <Field label="نص الإعلان / التنويه">
              <Text
                value={data.announcement.text}
                placeholder="مثال: عرض خاص على الباقات الشهرية أو تنويه صيانة..."
                onChange={(v) => mutate((d) => void (d.announcement.text = v))}
              />
            </Field>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "promo", label: "عرض خاص" },
                  { id: "info", label: "معلومة" },
                  { id: "warning", label: "تنويه صيانة" },
                ] as { id: AnnouncementTone; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => mutate((d) => void (d.announcement.tone = t.id))}
                  className={`rounded-full px-3.5 py-1 text-xs font-medium ${
                    data.announcement.tone === t.id
                      ? "bg-electric text-white"
                      : "bg-white/5 text-slate-400 hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </Panel>
      </div>

      {/* إظهار وإخفاء الأقسام + إجراءات سريعة */}
      <Panel
        title="التحكم السريع بأقسام الموقع"
        desc="فعّل أو أخفِ أي قسم بضغطة زر — مثالي للتشغيل الداخلي (مثل إخفاء زر واتساب العائم للشبكات الأوفلاين)."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Toggle
            checked={data.hotspot.enabled}
            onChange={(v) => mutate((d) => void (d.hotspot.enabled = v))}
            label="بوابة دخول الهوتسبوت"
            hint="القسم + أزرار الدخول السريع"
          />
          <Toggle
            checked={data.satellite.enabled}
            onChange={(v) => mutate((d) => void (d.satellite.enabled = v))}
            label="قسم الإنترنت الفضائي"
            hint="الباقات ومناطق التغطية"
          />
          <Toggle
            checked={data.sections.advisor}
            onChange={(v) => mutate((d) => void (d.sections.advisor = v))}
            label="حاسبة الباقات الذكية"
            hint="المستشار الذكي لاختيار البطاقة"
          />
          <Toggle
            checked={data.sections.features}
            onChange={(v) => mutate((d) => void (d.sections.features = v))}
            label="قسم المزايا وخطوات التفعيل"
            hint="لماذا ميترو نت؟"
          />
          <Toggle
            checked={data.sections.whatsappFloat}
            onChange={(v) => mutate((d) => void (d.sections.whatsappFloat = v))}
            label="زر واتساب العائم"
            hint="أوقفه إن كنت تشغّل الموقع أوفلاين فقط"
          />
        </div>

        <div className="mt-6 flex flex-wrap gap-2.5 border-t border-white/10 pt-5">
          <button type="button" onClick={() => setTab("hotspot")} className="btn-primary px-4 py-2 text-xs sm:text-sm">
            <KeyRound className="h-4 w-4" />
            ضبط ربط MikroTik وتوليد login.html
          </button>
          <button type="button" onClick={() => setTab("packages")} className="btn-ghost px-4 py-2 text-xs sm:text-sm">
            <Table2 className="h-4 w-4 text-glow" />
            تعديل الأسعار السريع
          </button>
          <button type="button" onClick={() => setTab("coverage")} className="btn-ghost px-4 py-2 text-xs sm:text-sm">
            <MapPin className="h-4 w-4 text-glow" />
            إدارة نقاط البيع
          </button>
          <button type="button" onClick={() => setTab("backup")} className="btn-ghost px-4 py-2 text-xs sm:text-sm">
            <Download className="h-4 w-4 text-glow" />
            أخذ نسخة احتياطية
          </button>
        </div>
      </Panel>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/5 bg-white/[0.02] px-5 py-3.5 text-xs text-slate-400">
        <span className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-glow" />
          وضع التخزين الحالي:{" "}
          <strong className="text-slate-200">
            {storage === "redis" ? "سحابي (Upstash Redis)" : "محلي أوفلاين (data/site-data.json)"}
          </strong>
        </span>
        <span>العملة المعروضة: <strong className="text-white">{data.pricing.currency}</strong></span>
      </div>
    </>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  accent,
  onClick,
  ltrSub,
}: {
  icon: typeof Wifi;
  label: string;
  value: string;
  sub: string;
  accent: string;
  onClick: () => void;
  ltrSub?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group rounded-2xl border border-white/10 bg-navy/60 p-5 text-right transition-all hover:border-glow/40 hover:bg-navy/90"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <span className={`grid h-9 w-9 place-items-center rounded-xl bg-white/5 ${accent}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold text-white">{value}</p>
      <p className="mt-1 truncate text-xs text-slate-500" dir={ltrSub ? "ltr" : undefined}>
        {sub}
      </p>
    </button>
  );
}

/* ================================================================== */
/* 2) بطاقات الهوتسبوت والأسعار                                        */
/* ================================================================== */

function parseNumericPrice(price: string): number | null {
  const cleaned = price.replace(/,/g, "").trim();
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function formatNumericPrice(n: number): string {
  return Math.max(0, Math.round(n)).toLocaleString("en-US");
}

function PackagesTab({ data, mutate }: { data: SiteData; mutate: Mutate }) {
  const [view, setView] = useState<"cards" | "quick-prices">("cards");
  const [filter, setFilter] = useState<CategoryId | "all" | "hidden">("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [pct, setPct] = useState(10);
  const [roundStep, setRoundStep] = useState(500);

  const add = () => {
    const pkg: Package = {
      id: newId("pkg"),
      name: "بطاقة جديدة",
      category: filter === "daily" || filter === "weekly" || filter === "monthly" ? filter : "daily",
      speed: 10,
      validity: "24 ساعة",
      devices: 2,
      price: "10,000",
      features: ["حجم مفتوح", "تفعيل فوري بالكود"],
    };
    mutate((d) => void d.packages.push(pkg));
    setView("cards");
    setOpenId(pkg.id);
  };

  const applyPercentage = (sign: 1 | -1) => {
    const delta = Math.abs(pct) * sign;
    if (!delta) return;
    if (!confirm(`تعديل أسعار جميع البطاقات الرقمية بنسبة ${delta > 0 ? `+${delta}%` : `${delta}%`}؟`)) return;
    mutate((d) => {
      for (const p of d.packages) {
        const val = parseNumericPrice(p.price);
        if (val === null) continue;
        let next = val * (1 + delta / 100);
        if (roundStep > 1) next = Math.round(next / roundStep) * roundStep;
        p.price = formatNumericPrice(next);
      }
    });
  };

  const filteredIndexes = data.packages
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => {
      if (filter === "hidden") return Boolean(p.hidden);
      if (filter !== "all" && p.category !== filter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.price.toLowerCase().includes(q) ||
          p.validity.toLowerCase().includes(q)
        );
      }
      return true;
    });

  return (
    <>
      <Panel
        title="بطاقات وباقات WiFi Hotspot"
        desc="أضف وعدّل وأخفِ البطاقات، أو استخدم جدول الأسعار السريع لتحديث كل الأسعار دفعة واحدة."
        actions={
          <div className="flex flex-wrap gap-2">
            <div className="inline-flex rounded-xl border border-white/10 bg-ink/70 p-1 text-xs">
              <button
                type="button"
                onClick={() => setView("cards")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium ${
                  view === "cards" ? "bg-electric text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                <Sliders className="h-3.5 w-3.5" />
                البطاقات
              </button>
              <button
                type="button"
                onClick={() => setView("quick-prices")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium ${
                  view === "quick-prices" ? "bg-electric text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                تعديل الأسعار السريع
              </button>
            </div>
            <button onClick={add} className="btn-primary px-4 py-2 text-sm">
              <Plus className="h-4 w-4" /> إضافة بطاقة
            </button>
          </div>
        }
      >
        {view === "quick-prices" ? (
          <div className="space-y-5">
            {/* تعديل جماعي بالنسبة المئوية */}
            <div className="flex flex-wrap items-end gap-3 rounded-xl border border-glow/20 bg-glow/5 p-4">
              <div className="min-w-[140px]">
                <label className="mb-1 block text-xs font-medium text-slate-300">النسبة المئوية (%)</label>
                <NumberInput value={pct} min={1} max={200} onChange={setPct} />
              </div>
              <div className="min-w-[160px]">
                <label className="mb-1 block text-xs font-medium text-slate-300">التقريب لأقرب</label>
                <select className={inputCls} value={roundStep} onChange={(e) => setRoundStep(Number(e.target.value))}>
                  <option value={1}>بدون تقريب</option>
                  <option value={500}>500</option>
                  <option value={1000}>1,000</option>
                  <option value={5000}>5,000</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => applyPercentage(1)}
                className="btn-primary px-4 py-2.5 text-xs sm:text-sm"
              >
                <Percent className="h-4 w-4" />
                رفع الكل +{pct}%
              </button>
              <button
                type="button"
                onClick={() => applyPercentage(-1)}
                className="btn-ghost px-4 py-2.5 text-xs sm:text-sm"
              >
                <Percent className="h-4 w-4" />
                تخفيض الكل -{pct}%
              </button>
            </div>

            {/* جدول التعديل المباشر */}
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-right text-sm">
                <thead className="border-b border-white/10 bg-white/[0.03] text-xs text-slate-400">
                  <tr>
                    <th className="px-3 py-3">اسم البطاقة</th>
                    <th className="px-3 py-3">الفئة</th>
                    <th className="px-3 py-3">السرعة (Mbps)</th>
                    <th className="px-3 py-3">الصلاحية</th>
                    <th className="px-3 py-3">السعر ({data.pricing.currency})</th>
                    <th className="px-3 py-3 text-center">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.packages.map((p, i) => (
                    <tr key={p.id} className={p.hidden ? "bg-amber-400/[0.03] opacity-70" : ""}>
                      <td className="px-3 py-2.5 font-medium text-white">{p.name}</td>
                      <td className="px-3 py-2.5 text-xs text-slate-400">
                        {CATEGORIES.find((c) => c.id === p.category)?.label}
                      </td>
                      <td className="w-28 px-3 py-2">
                        <NumberInput
                          value={p.speed}
                          min={1}
                          onChange={(v) => mutate((d) => void (d.packages[i].speed = v))}
                        />
                      </td>
                      <td className="w-36 px-3 py-2">
                        <Text
                          value={p.validity}
                          onChange={(v) => mutate((d) => void (d.packages[i].validity = v))}
                        />
                      </td>
                      <td className="w-40 px-3 py-2">
                        <Text
                          ltr
                          value={p.price}
                          onChange={(v) => mutate((d) => void (d.packages[i].price = v))}
                        />
                      </td>
                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => mutate((d) => void (d.packages[i].hidden = !d.packages[i].hidden))}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                            p.hidden
                              ? "bg-amber-400/15 text-amber-300"
                              : "bg-emerald-500/15 text-emerald-300"
                          }`}
                        >
                          {p.hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          {p.hidden ? "مخفية" : "ظاهرة"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <>
            {/* البحث والفلاتر */}
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  className={`${inputCls} pr-9`}
                  placeholder="ابحث باسم البطاقة أو السعر أو المدة..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all" as const, label: "الكل", count: data.packages.length },
                  ...CATEGORIES.map((c) => ({
                    id: c.id,
                    label: c.label,
                    count: data.packages.filter((p) => p.category === c.id).length,
                  })),
                  {
                    id: "hidden" as const,
                    label: "المخفية",
                    count: data.packages.filter((p) => p.hidden).length,
                  },
                ].map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setFilter(c.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium sm:text-sm ${
                      filter === c.id ? "bg-electric text-white" : "bg-white/5 text-slate-400 hover:text-white"
                    }`}
                  >
                    {c.label} ({c.count})
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredIndexes.map(({ p, i }) => (
                <PackageEditor
                  key={p.id}
                  pkg={p}
                  currency={data.pricing.currency}
                  open={openId === p.id}
                  onToggle={() => setOpenId(openId === p.id ? null : p.id)}
                  isFirst={i === 0}
                  isLast={i === data.packages.length - 1}
                  update={(fn) => mutate((d) => fn(d.packages[i]))}
                  onMove={(dir) => mutate((d) => move(d.packages, i, i + dir))}
                  onDuplicate={() =>
                    mutate((d) =>
                      void d.packages.splice(i + 1, 0, {
                        ...structuredClone(p),
                        id: newId("pkg"),
                        name: `${p.name} (نسخة)`,
                      }),
                    )
                  }
                  onDelete={() => confirm(`حذف "${p.name}"؟`) && mutate((d) => void d.packages.splice(i, 1))}
                />
              ))}
              {filteredIndexes.length === 0 && (
                <p className="py-8 text-center text-sm text-slate-500">لا توجد بطاقات مطابقة للبحث أو الفلتر.</p>
              )}
            </div>
          </>
        )}
      </Panel>

      <Panel title="إعدادات العملة وملاحظة الأسعار" desc="تُطبّق العملة تلقائياً على جميع البطاقات والباقات وحاسبة الباقات.">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="العملة" hint="مثال: ل.س أو $ أو ل.ت">
            <Text value={data.pricing.currency} onChange={(v) => mutate((d) => void (d.pricing.currency = v))} />
          </Field>
          <Field label="ملاحظة أسفل بطاقات الهوتسبوت" wide>
            <Text value={data.pricing.hotspotNote} onChange={(v) => mutate((d) => void (d.pricing.hotspotNote = v))} />
          </Field>
        </div>
      </Panel>
    </>
  );
}

function PackageEditor({
  pkg,
  currency,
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
  currency: string;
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
    <div
      className={`rounded-xl border transition-colors ${
        open
          ? "border-glow/30 bg-ink/40"
          : pkg.hidden
            ? "border-amber-400/20 bg-amber-400/[0.03] opacity-80"
            : "border-white/10 bg-white/[0.02]"
      }`}
    >
      <ItemHeader
        title={pkg.name}
        meta={`${cat} · ${pkg.speed} Mbps · ${pkg.validity} · ${pkg.price || "بدون سعر"} ${currency}`}
        open={open}
        onToggle={onToggle}
        badge={pkg.popular ? "الأكثر طلباً" : undefined}
        mutedBadge={pkg.hidden ? "مخفية" : undefined}
      >
        <IconBtn
          label={pkg.hidden ? "إظهار البطاقة" : "إخفاء البطاقة مؤقتاً"}
          active={Boolean(pkg.hidden)}
          onClick={() => update((p) => void (p.hidden = !p.hidden))}
        >
          {pkg.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </IconBtn>
        <IconBtn label="تحريك لأعلى" onClick={() => onMove(-1)} disabled={isFirst}>
          <ArrowUp className="h-4 w-4" />
        </IconBtn>
        <IconBtn label="تحريك لأسفل" onClick={() => onMove(1)} disabled={isLast}>
          <ArrowDown className="h-4 w-4" />
        </IconBtn>
        <IconBtn label="نسخ" onClick={onDuplicate}>
          <Copy className="h-4 w-4" />
        </IconBtn>
        <IconBtn label="حذف" onClick={onDelete} danger>
          <Trash2 className="h-4 w-4" />
        </IconBtn>
      </ItemHeader>
      {open && (
        <div className="grid gap-4 border-t border-white/10 p-4 sm:grid-cols-2">
          <Field label="اسم البطاقة">
            <Text value={pkg.name} onChange={(v) => update((p) => void (p.name = v))} />
          </Field>
          <Field label="الفئة">
            <select
              className={inputCls}
              value={pkg.category}
              onChange={(e) => update((p) => void (p.category = e.target.value as CategoryId))}
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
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
          <Field label={`السعر (${currency})`} hint="مثال: 10,000">
            <Text ltr value={pkg.price} onChange={(v) => update((p) => void (p.price = v))} />
          </Field>
          <Field label="المزايا (سطر لكل ميزة)" wide>
            <Lines value={pkg.features} onChange={(v) => update((p) => void (p.features = v))} />
          </Field>
          <div className="flex flex-wrap gap-6 sm:col-span-2">
            <Toggle label="الأكثر طلباً" checked={!!pkg.popular} onChange={(v) => update((p) => void (p.popular = v))} />
            <Toggle label="مناسبة للألعاب" checked={!!pkg.gaming} onChange={(v) => update((p) => void (p.gaming = v))} />
            <Toggle label="مناسبة للبث HD" checked={!!pkg.streaming} onChange={(v) => update((p) => void (p.streaming = v))} />
            <Toggle label="إخفاء مؤقت من الموقع" checked={!!pkg.hidden} onChange={(v) => update((p) => void (p.hidden = v))} />
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/* 3) الإنترنت الفضائي                                                 */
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
          <Toggle
            label="إظهار قسم الإنترنت الفضائي في الموقع"
            checked={s.enabled}
            onChange={(v) => mutate((d) => void (d.satellite.enabled = v))}
          />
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
          <Field label="ملاحظة أسفل باقات الفضائي" wide>
            <Text
              value={data.pricing.satelliteNote}
              onChange={(v) => mutate((d) => void (d.pricing.satelliteNote = v))}
            />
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
              <div
                key={p.id}
                className={`rounded-xl border ${open ? "border-glow/30 bg-ink/40" : "border-white/10 bg-white/[0.02]"}`}
              >
                <ItemHeader
                  title={p.name}
                  meta={`${p.speed} Mbps · ${p.price || "بدون سعر"} ${data.pricing.currency} شهرياً · ${p.installation}`}
                  open={open}
                  onToggle={() => setOpenId(open ? null : p.id)}
                  badge={p.popular ? "الأكثر طلباً" : undefined}
                >
                  <IconBtn
                    label="تحريك لأعلى"
                    onClick={() => mutate((d) => move(d.satellite.plans, i, i - 1))}
                    disabled={i === 0}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </IconBtn>
                  <IconBtn
                    label="تحريك لأسفل"
                    onClick={() => mutate((d) => move(d.satellite.plans, i, i + 1))}
                    disabled={i === s.plans.length - 1}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </IconBtn>
                  <IconBtn
                    label="نسخ"
                    onClick={() =>
                      mutate((d) =>
                        void d.satellite.plans.splice(i + 1, 0, {
                          ...structuredClone(p),
                          id: newId("sat"),
                          name: `${p.name} (نسخة)`,
                        }),
                      )
                    }
                  >
                    <Copy className="h-4 w-4" />
                  </IconBtn>
                  <IconBtn
                    label="حذف"
                    danger
                    onClick={() => confirm(`حذف "${p.name}"؟`) && mutate((d) => void d.satellite.plans.splice(i, 1))}
                  >
                    <Trash2 className="h-4 w-4" />
                  </IconBtn>
                </ItemHeader>
                {open && (
                  <div className="grid gap-4 border-t border-white/10 p-4 sm:grid-cols-2">
                    <Field label="اسم الباقة">
                      <Text value={p.name} onChange={(v) => update((x) => void (x.name = v))} />
                    </Field>
                    <Field label="السرعة (Mbps)">
                      <NumberInput value={p.speed} min={1} onChange={(v) => update((x) => void (x.speed = v))} />
                    </Field>
                    <Field label={`السعر الشهري (${data.pricing.currency})`}>
                      <Text ltr value={p.price} onChange={(v) => update((x) => void (x.price = v))} />
                    </Field>
                    <Field label="التركيب" hint="مثال: تركيب مجاني، 200,000 ل.س">
                      <Text value={p.installation} onChange={(v) => update((x) => void (x.installation = v))} />
                    </Field>
                    <Field label="المزايا (سطر لكل ميزة)" wide>
                      <Lines value={p.features} onChange={(v) => update((x) => void (x.features = v))} />
                    </Field>
                    <Toggle
                      label="الأكثر طلباً"
                      checked={!!p.popular}
                      onChange={(v) => update((x) => void (x.popular = v))}
                    />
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
/* 4) التغطية والمدن ونقاط البيع                                       */
/* ================================================================== */

const POINT_COLORS: Record<PointType, string> = { hq: "#00E5FF", sale: "#0088FF", service: "#34d399" };

function CoverageTab({ data, mutate }: { data: SiteData; mutate: Mutate }) {
  const [cityIdx, setCityIdx] = useState(0);
  const [pointIdx, setPointIdx] = useState<number | null>(null);
  const city: City | undefined = data.cities[cityIdx];
  const update = (fn: (c: City) => void) => mutate((d) => fn(d.cities[cityIdx]));

  const addCity = () => {
    mutate((d) =>
      void d.cities.push({
        id: newId("city"),
        name: "مدينة جديدة",
        tagline: "",
        hotspot: true,
        satellite: false,
        neighborhoods: [],
        points: [],
      }),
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

  const selectedPoint = city && pointIdx !== null ? city.points[pointIdx] : null;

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
              className={`rounded-xl px-5 py-2.5 text-sm font-medium ${
                i === cityIdx ? "bg-electric text-white" : "bg-white/5 text-slate-400 hover:text-white"
              }`}
            >
              {c.name} ({c.points.length} نقاط)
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
                <Toggle
                  label="خدمة WiFi Hotspot متاحة"
                  checked={city.hotspot}
                  onChange={(v) => update((c) => void (c.hotspot = v))}
                />
                <Toggle
                  label="خدمة الإنترنت الفضائي متاحة"
                  checked={city.satellite}
                  onChange={(v) => update((c) => void (c.satellite = v))}
                />
              </div>
              <Field label="الأحياء المخدّمة (سطر لكل حي)" wide>
                <Lines
                  key={city.id}
                  value={city.neighborhoods}
                  rows={6}
                  onChange={(v) => update((c) => void (c.neighborhoods = v))}
                />
              </Field>
            </div>
          </Panel>

          <Panel
            title="نقاط البيع ومراكز الصيانة"
            desc="اختر نقطة من القائمة ثم انقر على الخريطة لتحديد موقعها التقريبي، ويمكنك إضافة رقم هاتف أو أوقات دوام لكل نقطة."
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
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <div className="flex flex-wrap gap-4">
                {(Object.keys(POINT_TYPE_LABELS) as PointType[]).map((t) => (
                  <span key={t} className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: POINT_COLORS[t] }} />
                    {POINT_TYPE_LABELS[t]}
                  </span>
                ))}
              </div>
              {selectedPoint && (
                <span className="rounded-lg bg-glow/10 px-2.5 py-1 text-glow">
                  النقطة المحددة: <b>{selectedPoint.name}</b> ({selectedPoint.x}%, {selectedPoint.y}%)
                </span>
              )}
            </div>

            <div className="grid gap-5 xl:grid-cols-[0.95fr_1.15fr]">
              <div
                onClick={placePoint}
                className={`relative aspect-[4/3] overflow-hidden rounded-xl border border-white/10 bg-ink grid-bg ${
                  pointIdx !== null ? "cursor-crosshair" : ""
                }`}
              >
                {city.points.map((p, i) => (
                  <span
                    key={i}
                    className={`absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 text-[10px] font-bold text-ink transition-transform ${
                      i === pointIdx ? "h-8 w-8 scale-110 border-white shadow-lg" : "h-6 w-6 border-ink"
                    }`}
                    style={{ left: `${p.x}%`, top: `${p.y}%`, background: POINT_COLORS[p.type] }}
                  >
                    {i + 1}
                  </span>
                ))}
                {pointIdx === null && (
                  <span className="absolute inset-x-0 bottom-3 text-center text-xs text-slate-500">
                    اختر نقطة من القائمة لتحريكها على الخريطة
                  </span>
                )}
              </div>

              <div className="space-y-2.5">
                {city.points.map((p, i) => (
                  <div
                    key={i}
                    className={`rounded-xl border p-3 transition-colors ${
                      i === pointIdx ? "border-glow/40 bg-glow/5" : "border-white/10 bg-white/[0.02]"
                    }`}
                    onClick={() => setPointIdx(i)}
                  >
                    <div className="grid gap-2 sm:grid-cols-[auto_1fr_1fr_auto]">
                      <select
                        className={`${inputCls} sm:w-40`}
                        value={p.type}
                        onChange={(e) => update((c) => void (c.points[i].type = e.target.value as PointType))}
                      >
                        {(Object.keys(POINT_TYPE_LABELS) as PointType[]).map((t) => (
                          <option key={t} value={t}>
                            {POINT_TYPE_LABELS[t]}
                          </option>
                        ))}
                      </select>
                      <input
                        className={inputCls}
                        placeholder="الاسم"
                        value={p.name}
                        onChange={(e) => update((c) => void (c.points[i].name = e.target.value))}
                      />
                      <input
                        className={inputCls}
                        placeholder="الحي / العنوان"
                        value={p.area}
                        onChange={(e) => update((c) => void (c.points[i].area = e.target.value))}
                      />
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
                    <div className="mt-2">
                      <input
                        className={`${inputCls} text-xs`}
                        placeholder="هاتف النقطة أو أوقات الدوام (اختياري — مثال: 0984xxxxxx · 9ص - 10م)"
                        value={p.phone ?? ""}
                        onChange={(e) => update((c) => void (c.points[i].phone = e.target.value || undefined))}
                      />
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
/* 5) الإعدادات العامة والمحتوى                                        */
/* ================================================================== */

function GeneralTab({ data, mutate }: { data: SiteData; mutate: Mutate }) {
  const c = data.contact;
  const h = data.hero;
  const ann = data.announcement;
  const ns = data.networkStatus;

  const tonePreview =
    ann.tone === "warning"
      ? "border-amber-400/35 bg-amber-950/90 text-amber-100"
      : ann.tone === "promo"
        ? "border-glow/30 bg-gradient-to-l from-electric/25 via-navy to-glow/15 text-sky-100"
        : "border-sky-400/25 bg-navy text-slate-200";

  return (
    <>
      <Panel title="معلومات التواصل" desc="تظهر في التذييل وبوابة الهوتسبوت وأزرار واتساب في جميع أنحاء الموقع.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="رقم الهاتف (للعرض والاتصال المباشر)">
            <Text ltr value={c.phoneDisplay} onChange={(v) => mutate((d) => void (d.contact.phoneDisplay = v))} />
          </Field>
          <Field label="رقم واتساب (أرقام فقط مع رمز الدولة)" hint="مثال: 963984681202">
            <Text
              ltr
              value={c.phoneRaw}
              onChange={(v) => mutate((d) => void (d.contact.phoneRaw = v.replace(/\D/g, "")))}
            />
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
            <Area
              value={c.whatsappMessage}
              rows={2}
              onChange={(v) => mutate((d) => void (d.contact.whatsappMessage = v))}
            />
          </Field>
        </div>
      </Panel>

      <Panel title="القسم الافتتاحي والإحصائيات" desc="العنوان الرئيسي، الوصف، وبطاقات الإحصائيات الثلاث أسفل الهيرو.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="السطر الأول من العنوان">
            <Text value={h.titleLine1} onChange={(v) => mutate((d) => void (d.hero.titleLine1 = v))} />
          </Field>
          <Field label="السطر الثاني (ملوّن)">
            <Text value={h.titleLine2} onChange={(v) => mutate((d) => void (d.hero.titleLine2 = v))} />
          </Field>
          <Field label="الوصف" wide>
            <Area value={h.description} rows={3} onChange={(v) => mutate((d) => void (d.hero.description = v))} />
          </Field>
        </div>

        <div className="mt-5 border-t border-white/10 pt-5">
          <p className="mb-3 text-sm font-semibold text-white">إحصائيات الواجهة الرئيسية (3 بطاقات)</p>
          <div className="grid gap-3 md:grid-cols-3">
            {h.stats.map((st, idx) => (
              <div key={idx} className="space-y-2.5 rounded-xl border border-white/10 bg-ink/50 p-3.5">
                <div className="grid grid-cols-2 gap-2">
                  <Field label="الرقم">
                    <NumberInput
                      value={st.value}
                      min={0}
                      onChange={(v) => mutate((d) => void (d.hero.stats[idx].value = v))}
                    />
                  </Field>
                  <Field label="اللاحقة">
                    <Text
                      ltr
                      placeholder="/7 أو +"
                      value={st.suffix}
                      onChange={(v) => mutate((d) => void (d.hero.stats[idx].suffix = v))}
                    />
                  </Field>
                </div>
                <Field label="العنوان">
                  <Text value={st.label} onChange={(v) => mutate((d) => void (d.hero.stats[idx].label = v))} />
                </Field>
                <Field label="نص فرعي">
                  <Text value={st.sub} onChange={(v) => mutate((d) => void (d.hero.stats[idx].sub = v))} />
                </Field>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-4 border-t border-white/10 pt-5 sm:grid-cols-3">
          <Field label="حالة الشبكة">
            <select
              className={inputCls}
              value={ns.level}
              onChange={(e) => mutate((d) => void (d.networkStatus.level = e.target.value as NetworkStatusLevel))}
            >
              {(Object.keys(NETWORK_STATUS_LABELS) as NetworkStatusLevel[]).map((k) => (
                <option key={k} value={k}>
                  {NETWORK_STATUS_LABELS[k]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="مؤشر السرعة الظاهر (Mbps)" hint="مثال: 48.6">
            <Text ltr value={ns.speedSample} onChange={(v) => mutate((d) => void (d.networkStatus.speedSample = v))} />
          </Field>
          <Field label="مؤشر الاستجابة Ping (ms)" hint="مثال: 12">
            <Text ltr value={ns.pingSample} onChange={(v) => mutate((d) => void (d.networkStatus.pingSample = v))} />
          </Field>
        </div>
      </Panel>

      <Panel title="شريط الإعلانات والتنبيهات العلوي" desc="شريط أنيق يظهر أعلى القائمة الرئيسية للعروض الخاصة أو تنويهات الصيانة.">
        <div className="mb-4">
          <Toggle
            checked={ann.enabled}
            onChange={(v) => mutate((d) => void (d.announcement.enabled = v))}
            label="إظهار شريط الإعلانات في أعلى الموقع"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="نص التنبيه" wide>
            <Text value={ann.text} onChange={(v) => mutate((d) => void (d.announcement.text = v))} />
          </Field>
          <Field label="نوع التنبيه">
            <select
              className={inputCls}
              value={ann.tone}
              onChange={(e) => mutate((d) => void (d.announcement.tone = e.target.value as AnnouncementTone))}
            >
              <option value="promo">عرض خاص (أزرق متوهج)</option>
              <option value="info">معلومة عامة (كحلي)</option>
              <option value="warning">تنويه صيانة / تحذير (أصفر)</option>
            </select>
          </Field>
          <Field label="نص الزر (اختياري)" hint="مثال: تصفح الباقات">
            <Text value={ann.linkLabel} onChange={(v) => mutate((d) => void (d.announcement.linkLabel = v))} />
          </Field>
          <Field label="رابط الزر (اختياري)" hint="مثال: #packages أو #hotspot-login" wide>
            <Text ltr value={ann.linkHref} onChange={(v) => mutate((d) => void (d.announcement.linkHref = v))} />
          </Field>
        </div>

        {/* معاينة حية للشريط */}
        {ann.text && (
          <div className="mt-4">
            <p className="mb-1.5 text-xs text-slate-500">معاينة مباشرة للشريط:</p>
            <div className={`flex flex-wrap items-center justify-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs ${tonePreview}`}>
              {ann.tone === "warning" ? (
                <AlertTriangle className="h-4 w-4 text-amber-300" />
              ) : ann.tone === "promo" ? (
                <Sparkles className="h-4 w-4 text-glow" />
              ) : (
                <Megaphone className="h-4 w-4 text-sky-300" />
              )}
              <span>{ann.text}</span>
              {ann.linkLabel && (
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-semibold text-white">{ann.linkLabel}</span>
              )}
            </div>
          </div>
        )}
      </Panel>
    </>
  );
}

/* ================================================================== */
/* 6) النسخ الاحتياطي والنظام                                          */
/* ================================================================== */

function BackupTab({
  data,
  setData,
  storage,
}: {
  data: SiteData;
  setData: (d: SiteData) => void;
  storage: "redis" | "file";
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const [copiedJson, setCopiedJson] = useState(false);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `metronet-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      setMsg("تعذّر النسخ للحافظة — استخدم زر «تصدير ملف JSON» بدلاً من ذلك.");
    }
  };

  const importJson = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      setData(withDefaults(parsed));
      setMsg("تم استيراد النسخة الاحتياطية بنجاح — اضغط «حفظ ونشر» في الأعلى لاعتمادها.");
    } catch {
      setMsg("الملف غير صالح: تأكد أنه ملف JSON صحيح تم تصديره من هذه اللوحة.");
    }
  };

  const resetDefaults = () => {
    if (!confirm("استعادة كافة الإعدادات والباقات الافتراضية؟ (لن يُعتمد التغيير إلا بعد الضغط على حفظ ونشر)")) return;
    setData(structuredClone(DEFAULT_DATA));
    setMsg("تمت استعادة القيم الافتراضية — اضغط «حفظ ونشر» لاعتمادها.");
  };

  return (
    <>
      <Panel
        title="النسخ الاحتياطي ونقل الإعدادات"
        desc="احتفظ بنسخة من الأسعار والباقات ونقاط البيع وإعدادات المايكروتك قبل أي تحديث كبير أو عند النقل لسيرفر آخر."
      >
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={exportJson} className="btn-primary px-5 py-2.5 text-sm">
            <Download className="h-4 w-4" />
            تصدير ملف JSON
          </button>
          <button type="button" onClick={copyJson} className="btn-ghost px-5 py-2.5 text-sm">
            {copiedJson ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            {copiedJson ? "تم نسخ JSON" : "نسخ البيانات للحافظة"}
          </button>
          <button type="button" onClick={() => fileRef.current?.click()} className="btn-ghost px-5 py-2.5 text-sm">
            <Upload className="h-4 w-4" />
            استيراد ملف JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importJson(f);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={resetDefaults}
            className="btn-ghost border-red-400/30 px-5 py-2.5 text-sm text-red-300 hover:border-red-400/60"
          >
            <RotateCcw className="h-4 w-4" />
            استعادة الافتراضي
          </button>
        </div>

        {msg && (
          <p className="mt-4 rounded-xl border border-glow/25 bg-glow/10 px-4 py-3 text-sm text-glow">{msg}</p>
        )}
      </Panel>

      <Panel title="معلومات النظام والتخزين">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-ink/50 p-4">
            <dt className="text-xs text-slate-400">نوع المخزن الحالي</dt>
            <dd className="mt-1 font-semibold text-white">
              {storage === "redis" ? "Upstash Redis (سحابي)" : "ملف محلي (data/site-data.json)"}
            </dd>
          </div>
          <div className="rounded-xl border border-white/10 bg-ink/50 p-4">
            <dt className="text-xs text-slate-400">حجم بيانات الموقع الحالية</dt>
            <dd className="mt-1 font-mono font-semibold text-glow" dir="ltr">
              {(new Blob([JSON.stringify(data)]).size / 1024).toFixed(1)} KB
            </dd>
          </div>
        </dl>
      </Panel>
    </>
  );
}
