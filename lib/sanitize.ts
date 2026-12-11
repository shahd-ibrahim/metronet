import {
  DEFAULT_DATA,
  type AnnouncementTone,
  type CategoryId,
  type City,
  type HeroStat,
  type HotspotAuthMode,
  type NetworkStatusLevel,
  type Package,
  type PointType,
  type SatellitePlan,
  type ServicePoint,
  type SiteData,
} from "./data";

/** تنظيف البيانات القادمة من لوحة التحكم قبل حفظها (أنواع صحيحة وأطوال معقولة) */

const str = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = (v: unknown, min = 0, max = 100000) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : min;
};
const bool = (v: unknown, fallback = false) => (typeof v === "boolean" ? v : fallback);
const arr = <T>(v: unknown, map: (x: unknown, i: number) => T, max = 100): T[] =>
  Array.isArray(v) ? v.slice(0, max).map(map) : [];
const lines = (v: unknown, max = 60) => arr(v, (x) => str(x, 120), max).filter(Boolean);
const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const id = (v: unknown, fallback: string) => str(v, 60).replace(/[^\w-]/g, "") || fallback;

/** التحقق من أن الرابط آمن (http/https أو رابط داخلي # أو /) */
function safeUrl(v: unknown, max = 400) {
  const s = str(v, max);
  if (!s) return "";
  if (/^(https?:\/\/|\/|#)/i.test(s)) return s;
  return "";
}

const CATS: CategoryId[] = ["daily", "weekly", "monthly"];
const POINT_TYPES: PointType[] = ["hq", "sale", "service"];
const AUTH_MODES: HotspotAuthMode[] = ["voucher-empty", "voucher-same", "credentials"];
const STATUS_LEVELS: NetworkStatusLevel[] = ["online", "maintenance", "busy"];
const TONES: AnnouncementTone[] = ["promo", "info", "warning"];

function heroStat(v: unknown, i: number): HeroStat {
  const o = obj(v);
  const fb = DEFAULT_DATA.hero.stats[i] ?? { value: 0, suffix: "", label: "", sub: "" };
  return {
    value: num(o.value ?? fb.value, 0, 99999),
    suffix: str(o.suffix ?? fb.suffix, 16),
    label: str(o.label ?? fb.label, 60),
    sub: str(o.sub ?? fb.sub, 60),
  };
}

function pkg(v: unknown, i: number): Package {
  const o = obj(v);
  return {
    id: id(o.id, `pkg-${i}`),
    name: str(o.name, 80) || "بطاقة بدون اسم",
    category: CATS.includes(o.category as CategoryId) ? (o.category as CategoryId) : "daily",
    speed: num(o.speed, 1, 10000),
    validity: str(o.validity, 40),
    devices: num(o.devices, 1, 500),
    price: str(o.price, 40),
    popular: bool(o.popular),
    gaming: bool(o.gaming),
    streaming: bool(o.streaming),
    hidden: bool(o.hidden),
    features: lines(o.features, 8),
  };
}

function plan(v: unknown, i: number): SatellitePlan {
  const o = obj(v);
  return {
    id: id(o.id, `sat-${i}`),
    name: str(o.name, 80) || "باقة بدون اسم",
    speed: num(o.speed, 1, 10000),
    price: str(o.price, 40),
    installation: str(o.installation, 60),
    popular: bool(o.popular),
    features: lines(o.features, 8),
  };
}

function point(v: unknown): ServicePoint {
  const o = obj(v);
  return {
    type: POINT_TYPES.includes(o.type as PointType) ? (o.type as PointType) : "sale",
    name: str(o.name, 80),
    area: str(o.area, 80),
    phone: str(o.phone, 40) || undefined,
    x: num(o.x, 3, 97),
    y: num(o.y, 5, 95),
  };
}

function city(v: unknown, i: number): City {
  const o = obj(v);
  return {
    id: id(o.id, `city-${i}`),
    name: str(o.name, 40) || "مدينة",
    tagline: str(o.tagline, 160),
    hotspot: bool(o.hotspot),
    satellite: bool(o.satellite),
    neighborhoods: lines(o.neighborhoods, 80),
    points: arr(o.points, point, 30),
  };
}

export function sanitizeSiteData(input: unknown): SiteData {
  const o = obj(input);
  const c = obj(o.contact);
  const h = obj(o.hero);
  const hs = obj(o.hotspot);
  const ann = obj(o.announcement);
  const ns = obj(o.networkStatus);
  const sec = obj(o.sections);
  const pr = obj(o.pricing);
  const s = obj(o.satellite);

  const rawStats = Array.isArray(h.stats) && h.stats.length > 0 ? arr(h.stats, heroStat, 4) : DEFAULT_DATA.hero.stats;

  return {
    contact: {
      phoneDisplay: str(c.phoneDisplay, 40),
      phoneRaw: str(c.phoneRaw, 20).replace(/\D/g, ""),
      facebook: safeUrl(c.facebook, 200),
      address: str(c.address, 160),
      mapsUrl: safeUrl(c.mapsUrl, 500),
      whatsappMessage: str(c.whatsappMessage, 300),
    },
    hero: {
      titleLine1: str(h.titleLine1, 80),
      titleLine2: str(h.titleLine2, 80),
      description: str(h.description, 600),
      stats: rawStats,
    },
    hotspot: {
      enabled: bool(hs.enabled, DEFAULT_DATA.hotspot.enabled),
      title: str(hs.title, 100) || DEFAULT_DATA.hotspot.title,
      subtitle: str(hs.subtitle, 300),
      authMode: AUTH_MODES.includes(hs.authMode as HotspotAuthMode)
        ? (hs.authMode as HotspotAuthMode)
        : DEFAULT_DATA.hotspot.authMode,
      allowModeSwitch: bool(hs.allowModeSwitch, DEFAULT_DATA.hotspot.allowModeSwitch),
      loginUrl: safeUrl(hs.loginUrl, 300),
      statusUrl: safeUrl(hs.statusUrl, 300),
      logoutUrl: safeUrl(hs.logoutUrl, 300),
      redirectUrl: safeUrl(hs.redirectUrl, 300),
      portalDomain: safeUrl(hs.portalDomain, 200) || DEFAULT_DATA.hotspot.portalDomain,
      submitLabel: str(hs.submitLabel, 60) || DEFAULT_DATA.hotspot.submitLabel,
      codePlaceholder: str(hs.codePlaceholder, 80) || DEFAULT_DATA.hotspot.codePlaceholder,
      note: str(hs.note, 240),
      trialEnabled: bool(hs.trialEnabled, false),
      trialLabel: str(hs.trialLabel, 60) || DEFAULT_DATA.hotspot.trialLabel,
      trialUrl: safeUrl(hs.trialUrl, 300),
    },
    announcement: {
      enabled: bool(ann.enabled, false),
      tone: TONES.includes(ann.tone as AnnouncementTone) ? (ann.tone as AnnouncementTone) : "promo",
      text: str(ann.text, 240),
      linkLabel: str(ann.linkLabel, 40),
      linkHref: safeUrl(ann.linkHref, 240),
    },
    networkStatus: {
      level: STATUS_LEVELS.includes(ns.level as NetworkStatusLevel)
        ? (ns.level as NetworkStatusLevel)
        : "online",
      label: str(ns.label, 60) || DEFAULT_DATA.networkStatus.label,
      speedSample: str(ns.speedSample, 16) || DEFAULT_DATA.networkStatus.speedSample,
      pingSample: str(ns.pingSample, 16) || DEFAULT_DATA.networkStatus.pingSample,
    },
    sections: {
      advisor: bool(sec.advisor, true),
      features: bool(sec.features, true),
      whatsappFloat: bool(sec.whatsappFloat, true),
    },
    pricing: {
      currency: str(pr.currency, 16) || DEFAULT_DATA.pricing.currency,
      hotspotNote: str(pr.hotspotNote, 240),
      satelliteNote: str(pr.satelliteNote, 240),
    },
    packages: arr(o.packages, pkg, 60),
    satellite: {
      enabled: bool(s.enabled),
      title: str(s.title, 100),
      description: str(s.description, 600),
      areas: lines(s.areas, 40),
      plans: arr(s.plans, plan, 12),
    },
    cities: arr(o.cities, city, 10),
  };
}
