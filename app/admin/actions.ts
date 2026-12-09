"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { SESSION_COOKIE, checkPassword, createSessionToken, isAuthenticated } from "@/lib/auth";
import { saveSiteData } from "@/lib/store";
import { sanitizeSiteData } from "@/lib/sanitize";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) {
    // إبطاء محاولات التخمين
    await new Promise((r) => setTimeout(r, 800));
    return { error: "كلمة المرور غير صحيحة" };
  }
  const { token, maxAge } = createSessionToken();
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin");
}

export async function saveData(input: unknown): Promise<{ ok: boolean; error?: string; savedAt?: string }> {
  if (!(await isAuthenticated())) return { ok: false, error: "انتهت الجلسة، يرجى تسجيل الدخول مجدداً." };
  try {
    const data = sanitizeSiteData(input);
    await saveSiteData(data);
    revalidatePath("/");
    return { ok: true, savedAt: new Date().toISOString() };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "تعذّر الحفظ" };
  }
}
