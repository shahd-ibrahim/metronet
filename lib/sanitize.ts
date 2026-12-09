import type { CategoryId, City, Package, PointType, SatellitePlan, ServicePoint, SiteData } from "./data";

/** تنظيف البيانات القادمة من لوحة التحكم قبل حفظها (أنواع صحيحة وأطوال معقولة) */

const str = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = (v: unknown, min = 0, max = 100000) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : min;
};
const bool = (v: unknown) => v === true;
const arr = <T>(v: unknown, map: (x: unknown, i: number) => T, max = 100): T[] =>
  Array.isArray(v) ? v.slice(0, max).map(map) : [];
const lines = (v: unknown, max = 60) => arr(v, (x) => str(x, 120), max).filter(Boolean);
const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const id = (v: unknown, fallback: string) => str(v, 60).replace(/[^\w-]/g, "") || fallback;

const CATS: CategoryId[] = ["daily", "weekly", "monthly"];
const POINT_TYPES: PointType[] = ["hq", "sale", "service"];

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
  const s = obj(o.satellite);
  return {
    contact: {
      phoneDisplay: str(c.phoneDisplay, 40),
      phoneRaw: str(c.phoneRaw, 20).replace(/\D/g, ""),
      facebook: str(c.facebook, 200),
      address: str(c.address, 160),
      mapsUrl: str(c.mapsUrl, 500),
      whatsappMessage: str(c.whatsappMessage, 300),
    },
    hero: {
      titleLine1: str(h.titleLine1, 80),
      titleLine2: str(h.titleLine2, 80),
      description: str(h.description, 600),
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
