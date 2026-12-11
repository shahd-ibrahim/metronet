import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { DEFAULT_DATA, withDefaults, type SiteData } from "./data";

/**
 * مخزن بيانات الموقع.
 * 1) إن وُجد Upstash Redis (يُربط مجاناً من Vercel → Storage → Upstash for Redis)
 *    تُقرأ البيانات وتُحفظ فيه — وهذا هو الوضع المطلوب على Vercel.
 * 2) وإلا يُستخدم الملف data/site-data.json (مناسب للتشغيل المحلي).
 * 3) وإن لم يوجد أي منهما تُعرض القيم الافتراضية.
 */

const KEY = "metronet:site-data";
const FILE = process.env.DATA_FILE || path.join(process.cwd(), "data", "site-data.json");

const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export function storageMode(): "redis" | "file" {
  return REDIS_URL && REDIS_TOKEN ? "redis" : "file";
}

async function redis(command: (string | number)[]) {
  const res = await fetch(REDIS_URL!, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  const json = (await res.json()) as { result?: unknown; error?: string };
  if (json.error) throw new Error(json.error);
  return json.result;
}

async function readFile(): Promise<Partial<SiteData> | null> {
  try {
    return JSON.parse(await fs.readFile(/*turbopackIgnore: true*/ FILE, "utf8"));
  } catch {
    return null;
  }
}

export async function getSiteData(): Promise<SiteData> {
  try {
    if (storageMode() === "redis") {
      const raw = await redis(["GET", KEY]);
      if (typeof raw === "string") return withDefaults(JSON.parse(raw));
      // لا توجد بيانات في Redis بعد: استخدم ملف المستودع إن وُجد
    }
    return withDefaults(await readFile());
  } catch (err) {
    console.error("[store] failed to read site data:", err);
    return DEFAULT_DATA;
  }
}

export async function saveSiteData(data: SiteData): Promise<void> {
  const json = JSON.stringify(data, null, 2);
  if (storageMode() === "redis") {
    await redis(["SET", KEY, json]);
    return;
  }
  if (process.env.VERCEL) {
    throw new Error(
      "لا يمكن الحفظ على Vercel بدون قاعدة بيانات. اربط Upstash Redis من لوحة Vercel (Storage) ثم أعد النشر.",
    );
  }
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, json, "utf8");
}
