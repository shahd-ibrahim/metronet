import type { Metadata } from "next";
import { adminConfigured, isAuthenticated } from "@/lib/auth";
import { getSiteData, storageMode } from "@/lib/store";
import LoginForm from "@/components/admin/LoginForm";
import AdminDashboard from "@/components/admin/AdminDashboard";
import { LogoMark } from "@/components/Logo";

export const metadata: Metadata = {
  title: "لوحة التحكم | ميترو نت",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!adminConfigured()) {
    return (
      <Shell>
        <h1 className="text-xl font-bold text-white">لوحة التحكم غير مفعّلة</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          أضف متغير البيئة <code className="rounded bg-white/10 px-1.5 text-glow">ADMIN_PASSWORD</code>{" "}
          (في ملف <code className="rounded bg-white/10 px-1.5">.env.local</code> محلياً، أو من إعدادات
          المشروع على Vercel → Environment Variables) ثم أعد تشغيل الموقع.
        </p>
      </Shell>
    );
  }

  if (!(await isAuthenticated())) {
    return (
      <Shell>
        <LoginForm />
      </Shell>
    );
  }

  const data = await getSiteData();
  return <AdminDashboard initialData={data} storage={storageMode()} onVercel={Boolean(process.env.VERCEL)} />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(ellipse_at_top,#0a1628_0%,#040914_60%)] p-5">
      <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-navy/80 p-8 shadow-2xl backdrop-blur">
        <div className="mb-6 flex flex-col items-center text-center">
          <LogoMark className="h-14 w-auto" />
          <p className="mt-3 text-sm font-medium text-slate-400">لوحة تحكم ميترو نت</p>
        </div>
        {children}
      </div>
    </main>
  );
}
