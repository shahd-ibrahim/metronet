"use client";

import { useActionState } from "react";
import { Lock, LogIn } from "lucide-react";
import { login, type LoginState } from "@/app/admin/actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-300">كلمة المرور</span>
        <div className="relative">
          <Lock className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="password"
            name="password"
            required
            autoFocus
            autoComplete="current-password"
            className="w-full rounded-xl border border-white/10 bg-ink/60 py-3 pr-10 pl-3 text-white outline-none transition focus:border-glow/60 focus:ring-2 focus:ring-glow/20"
          />
        </div>
      </label>
      {state.error && (
        <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-primary w-full py-3 disabled:opacity-60">
        <LogIn className="h-4 w-4" />
        {pending ? "جارٍ الدخول..." : "تسجيل الدخول"}
      </button>
    </form>
  );
}
