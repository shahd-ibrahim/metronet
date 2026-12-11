"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AlertCircle,
  Check,
  Copy,
  Eye,
  EyeOff,
  Gift,
  KeyRound,
  Lock,
  LogOut,
  MapPin,
  Phone,
  Router,
  ShieldCheck,
  User,
  Wifi,
} from "lucide-react";
import SectionHeading from "./SectionHeading";
import { useSite } from "./SiteProvider";

type MikrotikParams = {
  linkLoginOnly?: string;
  linkOrig?: string;
  linkStatus?: string;
  linkLogout?: string;
  error?: string;
  username?: string;
  mac?: string;
  ip?: string;
};

/** ترجمة أشهر رسائل خطأ MikroTik Hotspot إلى العربية */
function translateMikrotikError(raw: string): string {
  const s = raw.toLowerCase();
  if (s.includes("invalid username or password") || s.includes("invalid password")) {
    return "كود البطاقة أو كلمة المرور غير صحيحة — يرجى التأكد والمحاولة مجدداً.";
  }
  if (s.includes("simultaneous session") || s.includes("no more sessions")) {
    return "هذه البطاقة مستخدمة حالياً على الحد الأقصى من الأجهزة المسموح بها.";
  }
  if (s.includes("uptime limit")) {
    return "انتهت مدة صلاحية هذه البطاقة. يمكنك الحصول على بطاقة جديدة من أقرب نقطة بيع.";
  }
  if (s.includes("traffic limit") || s.includes("bytes")) {
    return "انتهى رصيد البيانات المخصص لهذه البطاقة.";
  }
  if (s.includes("radius") && s.includes("not responding")) {
    return "سيرفر التحقق لا يستجيب حالياً — يرجى المحاولة بعد لحظات أو التواصل مع الدعم الفني.";
  }
  if (s.includes("already logged in")) {
    return "أنت متصل بالفعل بشبكة الإنترنت!";
  }
  return raw;
}

const STATUS_STYLE = {
  online: { dot: "bg-emerald-400", badge: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300" },
  maintenance: { dot: "bg-amber-400", badge: "border-amber-400/30 bg-amber-400/10 text-amber-300" },
  busy: { dot: "bg-rose-400", badge: "border-rose-400/30 bg-rose-400/10 text-rose-300" },
} as const;

export default function HotspotLogin() {
  const { hotspot, contact, networkStatus } = useSite();
  const [mode, setMode] = useState<"voucher" | "credentials">(
    hotspot.authMode === "credentials" ? "credentials" : "voucher",
  );
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [formError, setFormError] = useState("");
  const [mk, setMk] = useState<MikrotikParams>({});

  // قراءة متغيرات MikroTik تلقائياً في حال تم تحويل المشترك من صفحة login.html
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const detected: MikrotikParams = {
      linkLoginOnly: q.get("link-login-only") || q.get("link-login") || undefined,
      linkOrig: q.get("link-orig") || q.get("dst") || undefined,
      linkStatus: q.get("link-status") || undefined,
      linkLogout: q.get("link-logout") || undefined,
      error: q.get("error") || undefined,
      username: q.get("username") || undefined,
      mac: q.get("mac") || undefined,
      ip: q.get("ip") || undefined,
    };
    setMk(detected);
    if (detected.username) setUsername(detected.username);
  }, []);

  if (!hotspot.enabled) return null;

  const effectiveLoginUrl = mk.linkLoginOnly || hotspot.loginUrl;
  const effectiveDst = mk.linkOrig || hotspot.redirectUrl;
  const effectiveStatusUrl = mk.linkStatus || hotspot.statusUrl;
  const effectiveLogoutUrl = mk.linkLogout || hotspot.logoutUrl;
  const isMikrotikSession = Boolean(mk.linkLoginOnly || mk.mac || mk.ip);

  const effectivePassword =
    mode === "credentials"
      ? password
      : hotspot.authMode === "voucher-same"
        ? username.trim()
        : "";

  const st = STATUS_STYLE[networkStatus.level] ?? STATUS_STYLE.online;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    setFormError("");
    if (!username.trim()) {
      e.preventDefault();
      setFormError(mode === "voucher" ? "يرجى إدخال كود البطاقة أولاً." : "يرجى إدخال اسم المستخدم أولاً.");
      return;
    }
    if (mode === "credentials" && !password) {
      e.preventDefault();
      setFormError("يرجى إدخال كلمة المرور.");
      return;
    }
    if (!effectiveLoginUrl) {
      e.preventDefault();
      setFormError("رابط سيرفر MikroTik غير مضبوط بعد — يرجى ضبطه من لوحة التحكم (/admin).");
    }
  };

  const copyPhone = async () => {
    try {
      await navigator.clipboard.writeText(contact.phoneDisplay);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // المتصفح لا يدعم النسخ عبر HTTP غير الآمن أحياناً
    }
  };

  return (
    <section id="hotspot-login" className="relative py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          icon={KeyRound}
          eyebrow="بوابة الاتصال المباشر — MikroTik Hotspot"
          title={
            <>
              {hotspot.title.split(" ").slice(0, -1).join(" ")}{" "}
              <span className="text-gradient">{hotspot.title.split(" ").slice(-1)}</span>
            </>
          }
          description={hotspot.subtitle}
        />

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          {/* نموذج تسجيل الدخول */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6 }}
            className="glass relative overflow-hidden rounded-3xl border-glow/25 p-6 shadow-[0_30px_90px_-35px_rgba(0,136,255,0.45)] md:p-8"
          >
            <div className="pointer-events-none absolute -top-28 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-electric/20 blur-3xl" />

            <div className="relative">
              {/* الشريط العلوي للنموذج */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-electric to-glow text-white shadow-[0_8px_24px_-6px_rgba(0,229,255,0.65)]">
                    <Wifi className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-white">تفعيل بطاقة الإنترنت</h3>
                    <p className="text-xs text-slate-400">
                      {isMikrotikSession ? "تم التعرف على جلستك في شبكة MikroTik تلقائياً" : "اتصال مباشر بسيرفر الهوتسبوت"}
                    </p>
                  </div>
                </div>

                {hotspot.allowModeSwitch && (
                  <div className="inline-flex rounded-xl border border-white/10 bg-ink/70 p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setMode("voucher");
                        setFormError("");
                      }}
                      className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                        mode === "voucher" ? "bg-electric text-white" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      كود البطاقة
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMode("credentials");
                        setFormError("");
                      }}
                      className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                        mode === "credentials" ? "bg-electric text-white" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      مستخدم وكلمة مرور
                    </button>
                  </div>
                )}
              </div>

              {/* رسائل خطأ المايكروتك أو النموذج */}
              {(mk.error || formError) && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                  <div>
                    <p className="font-semibold">{formError || translateMikrotikError(mk.error!)}</p>
                    {mk.error && !formError && (
                      <p className="mt-1 text-xs text-rose-300/75" dir="ltr">
                        MikroTik: {mk.error}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* معلومات الجهاز إذا تم التحويل من المايكروتك */}
              {(mk.ip || mk.mac) && (
                <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-glow/20 bg-glow/5 px-4 py-2.5 text-xs text-slate-300">
                  <Router className="h-4 w-4 text-glow" />
                  {mk.ip && (
                    <span>
                      IP: <code className="font-mono text-glow" dir="ltr">{mk.ip}</code>
                    </span>
                  )}
                  {mk.mac && (
                    <span>
                      MAC: <code className="font-mono text-glow" dir="ltr">{mk.mac}</code>
                    </span>
                  )}
                </div>
              )}

              {/* نموذج الإرسال المباشر إلى MikroTik */}
              <form
                name="login"
                action={effectiveLoginUrl || "#hotspot-login"}
                method="post"
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <input type="hidden" name="dst" value={effectiveDst} />
                <input type="hidden" name="popup" value="true" />

                {mode === "voucher" ? (
                  <div>
                    <label htmlFor="hs-voucher" className="mb-2 block text-sm font-medium text-slate-200">
                      كود البطاقة (Username / Voucher)
                    </label>
                    <div className="relative">
                      <KeyRound className="pointer-events-none absolute top-1/2 right-4 h-5 w-5 -translate-y-1/2 text-glow" />
                      <input
                        id="hs-voucher"
                        name="username"
                        type="text"
                        dir="ltr"
                        autoComplete="username"
                        autoCapitalize="off"
                        autoCorrect="off"
                        spellCheck={false}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder={hotspot.codePlaceholder}
                        className="w-full rounded-2xl border border-white/15 bg-ink/85 py-4 pr-12 pl-4 text-center font-mono text-lg tracking-wider text-white outline-none transition placeholder:font-sans placeholder:text-sm placeholder:tracking-normal placeholder:text-slate-500 focus:border-glow/70 focus:ring-4 focus:ring-glow/15"
                      />
                    </div>
                    <input type="hidden" name="password" value={effectivePassword} />
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="hs-user" className="mb-2 block text-sm font-medium text-slate-200">
                        اسم المستخدم
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="hs-user"
                          name="username"
                          type="text"
                          dir="ltr"
                          autoComplete="username"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          placeholder="Username"
                          className="w-full rounded-2xl border border-white/15 bg-ink/85 py-3.5 pr-10 pl-4 font-mono text-white outline-none transition placeholder:text-slate-500 focus:border-glow/70 focus:ring-4 focus:ring-glow/15"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="hs-pass" className="mb-2 block text-sm font-medium text-slate-200">
                        كلمة المرور
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="hs-pass"
                          name="password"
                          type={showPass ? "text" : "password"}
                          dir="ltr"
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full rounded-2xl border border-white/15 bg-ink/85 py-3.5 pr-10 pl-11 font-mono text-white outline-none transition placeholder:text-slate-500 focus:border-glow/70 focus:ring-4 focus:ring-glow/15"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass((v) => !v)}
                          aria-label={showPass ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                          className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400 hover:text-white"
                        >
                          {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <button type="submit" className="btn-primary w-full py-4 text-base">
                  <Wifi className="h-5 w-5" />
                  {hotspot.submitLabel}
                </button>
              </form>

              {/* أزرار سريعة: حالة الاتصال / التجربة المجانية / تسجيل الخروج */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                {effectiveStatusUrl && (
                  <a href={effectiveStatusUrl} className="btn-ghost flex-1 px-4 py-2.5 text-xs sm:text-sm">
                    <Activity className="h-4 w-4 text-glow" />
                    فحص الرصيد والحالة
                  </a>
                )}
                {hotspot.trialEnabled && hotspot.trialUrl && (
                  <a
                    href={hotspot.trialUrl}
                    className="btn-ghost flex-1 border-emerald-400/30 bg-emerald-400/10 px-4 py-2.5 text-xs text-emerald-200 hover:border-emerald-400/60 sm:text-sm"
                  >
                    <Gift className="h-4 w-4 text-emerald-300" />
                    {hotspot.trialLabel}
                  </a>
                )}
                {effectiveLogoutUrl && (
                  <a
                    href={effectiveLogoutUrl}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs text-slate-400 transition-colors hover:border-white/25 hover:text-white"
                    title="تسجيل الخروج من الجلسة الحالية"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    خروج
                  </a>
                )}
              </div>

              {hotspot.note && (
                <p className="mt-4 flex items-center gap-2 text-xs leading-relaxed text-slate-400">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-glow/80" />
                  {hotspot.note}
                </p>
              )}
            </div>
          </motion.div>

          {/* بطاقة المساعدة السريعة وحالة الشبكة (مفيدة جداً بدون إنترنت) */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex flex-col gap-5"
          >
            {/* حالة الشبكة */}
            <div className="glass rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-semibold text-white">حالة شبكة ميترو نت</span>
                <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${st.badge}`}>
                  <span className="relative flex h-2 w-2">
                    <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${st.dot}`} />
                    <span className={`relative inline-flex h-2 w-2 rounded-full ${st.dot}`} />
                  </span>
                  {networkStatus.label}
                </span>
              </div>

              <ol className="mt-5 space-y-3 text-sm text-slate-300">
                {[
                  "اتصل بشبكة WiFi ميترو نت من إعدادات جهازك.",
                  "أدخل كود البطاقة في الخانة المقابلة واضغط تفعيل.",
                  "تصفح الإنترنت فوراً بسرعة مفتوحة وبحجم لامحدود.",
                ].map((step, i) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-electric/20 text-xs font-bold text-glow">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* دعم سريع يعمل حتى بدون إنترنت */}
            <div className="glass flex flex-1 flex-col justify-between rounded-3xl border-white/10 p-6">
              <div>
                <p className="text-sm font-bold text-white">لا تملك بطاقة بعد أو تحتاج مساعدة؟</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  يمكنك الاتصال مباشرة بفريق الدعم (يعمل بدون إنترنت) أو استعراض أقرب نقطة بيع بطاقات في حيك.
                </p>

                <div className="mt-4 flex items-center gap-2 rounded-2xl border border-white/10 bg-ink/70 p-3">
                  <a
                    href={`tel:+${contact.phoneRaw}`}
                    className="flex flex-1 items-center gap-3 text-white transition-colors hover:text-glow"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-glow/15 text-glow">
                      <Phone className="h-4 w-4" />
                    </span>
                    <div>
                      <span className="block text-[11px] text-slate-400">اتصال مباشر بالدعم</span>
                      <span className="font-mono text-sm font-bold" dir="ltr">
                        {contact.phoneDisplay}
                      </span>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={copyPhone}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:border-glow/40 hover:text-white"
                    aria-label="نسخ رقم الهاتف"
                    title="نسخ رقم الهاتف"
                  >
                    {copiedPhone ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <a href="#coverage" className="btn-ghost px-3 py-2.5 text-xs">
                  <MapPin className="h-3.5 w-3.5 text-glow" />
                  نقاط بيع البطاقات
                </a>
                <a href="#packages" className="btn-ghost px-3 py-2.5 text-xs">
                  <Wifi className="h-3.5 w-3.5 text-glow" />
                  أسعار الباقات
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
