"use client";

import { useState } from "react";
import { Download, KeyRound, ShieldCheck } from "lucide-react";
import { HOTSPOT_AUTH_LABELS, type HotspotAuthMode, type SiteData } from "@/lib/data";
import { Area, CopyCodeBox, Field, Panel, Text, Toggle, type Mutate } from "./AdminPrimitives";

function extractHost(url: string) {
  try {
    return new URL(url).hostname;
  } catch {
    return "metro.net";
  }
}

function extractPort(url: string) {
  try {
    const u = new URL(url);
    return u.port || (u.protocol === "https:" ? "443" : "80");
  } catch {
    return "80";
  }
}

export default function HotspotAdminTab({ data, mutate }: { data: SiteData; mutate: Mutate }) {
  const hs = data.hotspot;
  const [serverIp, setServerIp] = useState("192.168.88.10");

  const portalBase = (hs.portalDomain || "http://metro.net").replace(/\/+$/, "");
  const portalHost = extractHost(portalBase);
  const portalPort = extractPort(portalBase);

  const loginHtmlCode = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>جاري التحويل إلى بوابة ميترو نت...</title>
</head>
<body style="background:#040914;color:#e6eefc;font-family:sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;">
  <div>
    <p style="font-size:18px;font-weight:bold;">جاري فتح بوابة ميترو نت...</p>
    <form id="redirectForm" action="${portalBase}/" method="get">
      <input type="hidden" name="link-login-only" value="$(link-login-only)" />
      <input type="hidden" name="link-orig" value="$(link-orig)" />
      <input type="hidden" name="link-status" value="$(link-status)" />
      <input type="hidden" name="link-logout" value="$(link-logout)" />
      <input type="hidden" name="mac" value="$(mac)" />
      <input type="hidden" name="ip" value="$(ip)" />
      <input type="hidden" name="username" value="$(username)" />
      <input type="hidden" name="error" value="$(error)" />
      <noscript>
        <button type="submit" style="padding:12px 24px;border-radius:99px;border:0;background:#0088ff;color:#fff;font-weight:bold;">
          اضغط هنا للمتابعة إلى ميترو نت
        </button>
      </noscript>
    </form>
  </div>
  <script>
    (function () {
      var form = document.getElementById("redirectForm");
      form.action = "${portalBase}/#hotspot-login";
      form.submit();
    })();
  </script>
</body>
</html>`;

  const routerOsCommands = `# 1) السماح للمشتركين بفتح موقع ميترو نت قبل تسجيل الدخول (Walled Garden)
/ip hotspot walled-garden ip add action=accept dst-address=${serverIp} protocol=tcp dst-port=${portalPort} comment="MetroNet Local Portal"

# 2) استثناء سيرفر الموقع نفسه من صفحة الدخول
/ip hotspot ip-binding add address=${serverIp} type=bypassed comment="MetroNet Local Server"

# 3) إنشاء اسم داخلي سهل (${portalHost})
/ip dns set allow-remote-requests=yes
/ip dns static add name="${portalHost}" address=${serverIp} comment="MetroNet Local"

# 4) مهم للربط المباشر: تفعيل HTTP PAP في بروفايل الهوتسبوت
# (من WinBox: IP -> Hotspot -> Server Profiles -> Login -> فعّل HTTP PAP)
/ip hotspot profile set [find default=yes] login-by=http-pap,cookie`;

  const downloadLoginHtml = () => {
    const blob = new Blob([loginHtmlCode], { type: "text/html;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "login.html";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <Panel
        title="تفعيل وإعدادات بوابة MikroTik Hotspot"
        desc="تحكّم بظهور زر وقسم تسجيل دخول البطاقة داخل الموقع وربطه مباشرة بسيرفر المايكروتك."
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-glow/20 bg-glow/5 p-4">
          <Toggle
            checked={hs.enabled}
            onChange={(v) => mutate((d) => void (d.hotspot.enabled = v))}
            label="إظهار قسم وزر «دخول الهوتسبوت» في الموقع"
            hint="يُظهر القسم بعد الواجهة مباشرة + زر دخول البطاقة في القائمة العلوية والهيرو."
          />
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              hs.enabled ? "bg-emerald-500/15 text-emerald-300" : "bg-white/10 text-slate-400"
            }`}
          >
            {hs.enabled ? "البوابة مفعّلة" : "البوابة مخفية"}
          </span>
        </div>

        {/* طريقة المصادقة */}
        <div className="mb-6">
          <p className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-white">
            <KeyRound className="h-4 w-4 text-glow" />
            طريقة تسجيل دخول البطاقات على المايكروتك
          </p>
          <div className="grid gap-3 md:grid-cols-3">
            {(Object.keys(HOTSPOT_AUTH_LABELS) as HotspotAuthMode[]).map((mode) => {
              const selected = hs.authMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => mutate((d) => void (d.hotspot.authMode = mode))}
                  className={`rounded-xl border p-4 text-right transition-all ${
                    selected
                      ? "border-glow/60 bg-glow/10 shadow-[0_0_24px_-10px_rgba(0,229,255,0.5)]"
                      : "border-white/10 bg-white/[0.02] hover:border-white/25"
                  }`}
                >
                  <p className="text-sm font-bold text-white">{HOTSPOT_AUTH_LABELS[mode].title}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{HOTSPOT_AUTH_LABELS[mode].desc}</p>
                </button>
              );
            })}
          </div>
          <div className="mt-4">
            <Toggle
              checked={hs.allowModeSwitch}
              onChange={(v) => mutate((d) => void (d.hotspot.allowModeSwitch = v))}
              label="السماح للمشترك بالتبديل بين (كود البطاقة) و(اسم مستخدم وكلمة مرور)"
              hint="مفيد إذا كان لديك بطاقات بكود فقط واشتراكات منزلية باسم مستخدم وكلمة مرور في نفس الشبكة."
            />
          </div>
        </div>

        {/* روابط المايكروتك */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="رابط تسجيل الدخول على المايكروتك (Login URL)" hint="مثال: http://10.5.50.1/login أو http://hotspot.metro.net/login">
            <Text ltr value={hs.loginUrl} placeholder="http://10.5.50.1/login" onChange={(v) => mutate((d) => void (d.hotspot.loginUrl = v))} />
          </Field>
          <Field label="رابط فحص الرصيد والحالة (Status URL)" hint="مثال: http://10.5.50.1/status">
            <Text ltr value={hs.statusUrl} placeholder="http://10.5.50.1/status" onChange={(v) => mutate((d) => void (d.hotspot.statusUrl = v))} />
          </Field>
          <Field label="رابط تسجيل الخروج (Logout URL)" hint="مثال: http://10.5.50.1/logout">
            <Text ltr value={hs.logoutUrl} placeholder="http://10.5.50.1/logout" onChange={(v) => mutate((d) => void (d.hotspot.logoutUrl = v))} />
          </Field>
          <Field label="رابط التحويل بعد نجاح الدخول (اختياري)" hint="اتركه فارغاً ليتابع المشترك الصفحة التي طلبها تلقائياً.">
            <Text ltr value={hs.redirectUrl} placeholder="https://google.com" onChange={(v) => mutate((d) => void (d.hotspot.redirectUrl = v))} />
          </Field>
        </div>
      </Panel>

      {/* تخصيص النصوص والتجربة المجانية */}
      <Panel title="نصوص البوابة وزر التجربة المجانية" desc="خصّص العناوين والأزرار التي يراها المشترك في قسم تسجيل الدخول.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="عنوان القسم">
            <Text value={hs.title} onChange={(v) => mutate((d) => void (d.hotspot.title = v))} />
          </Field>
          <Field label="نص زر الدخول">
            <Text value={hs.submitLabel} onChange={(v) => mutate((d) => void (d.hotspot.submitLabel = v))} />
          </Field>
          <Field label="الوصف أسفل العنوان" wide>
            <Area rows={2} value={hs.subtitle} onChange={(v) => mutate((d) => void (d.hotspot.subtitle = v))} />
          </Field>
          <Field label="النص التوضيحي داخل خانة الكود">
            <Text value={hs.codePlaceholder} onChange={(v) => mutate((d) => void (d.hotspot.codePlaceholder = v))} />
          </Field>
          <Field label="ملاحظة أسفل النموذج">
            <Text value={hs.note} onChange={(v) => mutate((d) => void (d.hotspot.note = v))} />
          </Field>
        </div>

        <div className="mt-6 border-t border-white/10 pt-5">
          <Toggle
            checked={hs.trialEnabled}
            onChange={(v) => mutate((d) => void (d.hotspot.trialEnabled = v))}
            label="تفعيل زر «التجربة المجانية» (Hotspot Trial)"
            hint="يظهر زر أخضر أسفل نموذج الدخول للاتصال التجريبي المجاني إذا كان مفعّلاً في المايكروتك."
          />
          {hs.trialEnabled && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="نص زر التجربة المجانية">
                <Text value={hs.trialLabel} onChange={(v) => mutate((d) => void (d.hotspot.trialLabel = v))} />
              </Field>
              <Field label="رابط التجربة المجانية في المايكروتك">
                <Text ltr value={hs.trialUrl} onChange={(v) => mutate((d) => void (d.hotspot.trialUrl = v))} />
              </Field>
            </div>
          )}
        </div>
      </Panel>

      {/* مولّد ملفات وأوامر MikroTik الجاهزة */}
      <Panel
        title="مولّد الربط التلقائي مع MikroTik (جاهز للفني)"
        desc="أدخل الرابط الداخلي للموقع وعنوان IP السيرفر، وسيتم توليد ملف login.html وأوامر RouterOS جاهزة للاستخدام فوراً."
      >
        <div className="mb-5 grid gap-4 sm:grid-cols-2">
          <Field
            label="الرابط الداخلي لموقع ميترو نت"
            hint="مثال: http://metro.net أو http://192.168.88.10:3000"
          >
            <Text
              ltr
              value={hs.portalDomain}
              placeholder="http://metro.net"
              onChange={(v) => mutate((d) => void (d.hotspot.portalDomain = v))}
            />
          </Field>
          <Field
            label="عنوان IP السيرفر المحلي (لتوليد الأوامر)"
            hint="مثال: 192.168.88.10 — لا يؤثر على الموقع، فقط لتوليد أوامر Terminal أدناه"
          >
            <Text ltr value={serverIp} onChange={setServerIp} placeholder="192.168.88.10" />
          </Field>
        </div>

        <div className="space-y-4">
          <CopyCodeBox
            title="1) ملف hotspot/login.html — ارفعه في مجلد hotspot داخل WinBox Files للتحويل التلقائي لموقع ميترو نت"
            code={loginHtmlCode}
            extraAction={
              <button
                type="button"
                onClick={downloadLoginHtml}
                className="inline-flex items-center gap-1.5 rounded-lg bg-electric px-3 py-1 text-xs font-semibold text-white hover:brightness-110"
              >
                <Download className="h-3.5 w-3.5" />
                تحميل login.html
              </button>
            }
          />

          <CopyCodeBox
            title="2) أوامر MikroTik Terminal (Walled Garden + Static DNS + HTTP PAP)"
            code={routerOsCommands}
          />

          <div className="flex items-start gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4 text-xs leading-relaxed text-emerald-200">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <p className="font-semibold text-white">كيف يعمل الربط تلقائياً؟</p>
              <p className="mt-1 text-slate-300">
                عندما يشبك المشترك على الواي فاي ويفتح صفحة الهوتسبوت، يقوم ملف <code className="text-glow">login.html</code>{" "}
                بتحويله فوراً إلى موقع ميترو نت مع تمرير بيانات الجلسة (<code className="text-glow">link-login-only</code>،{" "}
                <code className="text-glow">ip</code>، <code className="text-glow">mac</code>، وأي رسالة خطأ <code className="text-glow">error</code>{" "}
                تُترجم تلقائياً للعربية!). تأكد فقط من تفعيل <code className="text-glow">HTTP PAP</code> في إعدادات بروفايل الهوتسبوت.
              </p>
            </div>
          </div>
        </div>
      </Panel>
    </>
  );
}
