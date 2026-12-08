/**
 * جميع بيانات الموقع في مكان واحد لسهولة التعديل.
 * ⚠️ الأسعار وأسماء الأحياء ونقاط البيع أدناه بيانات توضيحية —
 * عدّلها بالبيانات الفعلية للشركة قبل النشر.
 */

export const CONTACT = {
  phoneDisplay: "+963 984 681 202",
  phoneRaw: "963984681202",
  facebook: "https://www.facebook.com/mmetronet",
  address: "GP5V+7HM, Al Hasakah, Syria",
  addressAr: "المركز الرئيسي — الحسكة",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=GP5V%2B7HM%2C%20Al%20Hasakah%2C%20Syria",
} as const;

export const DEFAULT_WA_MESSAGE =
  "مرحباً ميترو نت 👋 أرغب بالاستفسار عن بطاقات الإنترنت والاشتراك.";

export function waLink(message: string = DEFAULT_WA_MESSAGE) {
  return `https://wa.me/${CONTACT.phoneRaw}?text=${encodeURIComponent(message)}`;
}

export function packageWaMessage(pkg: Package) {
  return `مرحباً ميترو نت 👋\nأرغب بطلب بطاقة: ${pkg.name}\nالسرعة: ${pkg.speed} Mbps — المدة: ${pkg.validity}\nيرجى تزويدي بتفاصيل الشحن والتفعيل.`;
}

export const NAV_LINKS = [
  { href: "#home", label: "الرئيسية" },
  { href: "#packages", label: "بطاقات الهوتسبوت" },
  { href: "#coverage", label: "التغطية" },
  { href: "#advisor", label: "حاسبة الباقات" },
  { href: "#contact", label: "تواصل معنا" },
] as const;

/* ------------------------------------------------------------------ */
/* الباقات                                                             */
/* ------------------------------------------------------------------ */

export type CategoryId = "daily" | "weekly" | "monthly";

export const CATEGORIES: { id: CategoryId; label: string; hint: string }[] = [
  { id: "daily", label: "الساعات واليومية", hint: "للاستخدام السريع والمؤقت" },
  { id: "weekly", label: "الباقات الأسبوعية", hint: "توازن مثالي بين السعر والمدة" },
  { id: "monthly", label: "الشهرية المفتوحة", hint: "للمنازل والعائلات والمحترفين" },
];

export type Package = {
  id: string;
  name: string;
  category: CategoryId;
  speed: number; // Mbps
  validity: string;
  devices: number; // عدد الأجهزة الموصى به
  price: string;
  popular?: boolean;
  gaming?: boolean;
  streaming?: boolean;
  features: string[];
};

export const PACKAGES: Package[] = [
  // الساعات واليومية
  {
    id: "hour-3",
    name: "بطاقة 3 ساعات",
    category: "daily",
    speed: 8,
    validity: "3 ساعات",
    devices: 1,
    price: "5,000",
    features: ["حجم مفتوح طوال المدة", "تفعيل فوري بالكود", "مثالية للتصفح والمراسلة"],
  },
  {
    id: "day-basic",
    name: "بطاقة يوم كامل",
    category: "daily",
    speed: 10,
    validity: "24 ساعة",
    devices: 2,
    price: "10,000",
    popular: true,
    streaming: true,
    features: ["حجم مفتوح بلا حدود", "بث فيديو بجودة جيدة", "تفعيل فوري بالكود"],
  },
  {
    id: "day-plus",
    name: "يوم بلس",
    category: "daily",
    speed: 20,
    validity: "24 ساعة",
    devices: 3,
    price: "15,000",
    gaming: true,
    streaming: true,
    features: ["سرعة مضاعفة", "استقرار للألعاب والبث HD", "أولوية في أوقات الذروة"],
  },

  // الأسبوعية
  {
    id: "week-basic",
    name: "أسبوعي أساسي",
    category: "weekly",
    speed: 10,
    validity: "7 أيام",
    devices: 2,
    price: "45,000",
    features: ["حجم مفتوح طوال الأسبوع", "تصفح وتواصل اجتماعي سلس", "تفعيل فوري بالكود"],
  },
  {
    id: "week-fast",
    name: "أسبوعي سريع",
    category: "weekly",
    speed: 20,
    validity: "7 أيام",
    devices: 4,
    price: "70,000",
    popular: true,
    streaming: true,
    features: ["بث فيديو HD بدون تقطيع", "مناسبة لعدة أجهزة", "دعم فني مباشر"],
  },
  {
    id: "week-gamer",
    name: "أسبوعي للألعاب",
    category: "weekly",
    speed: 30,
    validity: "7 أيام",
    devices: 5,
    price: "95,000",
    gaming: true,
    streaming: true,
    features: ["زمن استجابة منخفض (Ping)", "أولوية في أوقات الذروة", "استقرار للألعاب أونلاين"],
  },

  // الشهرية
  {
    id: "month-home",
    name: "شهري منزلي",
    category: "monthly",
    speed: 15,
    validity: "30 يوماً",
    devices: 4,
    price: "150,000",
    streaming: true,
    features: ["حجم مفتوح طوال الشهر", "مثالية للاستخدام المنزلي", "دعم فني على مدار الساعة"],
  },
  {
    id: "month-family",
    name: "شهري عائلي",
    category: "monthly",
    speed: 30,
    validity: "30 يوماً",
    devices: 8,
    price: "250,000",
    popular: true,
    gaming: true,
    streaming: true,
    features: ["تكفي العائلة بأكملها", "بث HD متعدد بنفس الوقت", "أولوية في أوقات الذروة"],
  },
  {
    id: "month-pro",
    name: "شهري احترافي",
    category: "monthly",
    speed: 50,
    validity: "30 يوماً",
    devices: 15,
    price: "400,000",
    gaming: true,
    streaming: true,
    features: ["أعلى سرعة متاحة", "للمحلات والمكاتب وصنّاع المحتوى", "أولوية قصوى ودعم مخصص"],
  },
];

/* ------------------------------------------------------------------ */
/* التغطية                                                             */
/* ------------------------------------------------------------------ */

export type PointType = "hq" | "sale" | "service";

export type ServicePoint = {
  type: PointType;
  name: string;
  area: string;
  /** موقع النقطة على الخريطة التوضيحية (نسبة مئوية) */
  x: number;
  y: number;
};

export type City = {
  id: "hasakah" | "raqqa";
  name: string;
  tagline: string;
  neighborhoods: string[];
  points: ServicePoint[];
};

export const CITIES: City[] = [
  {
    id: "hasakah",
    name: "الحسكة",
    tagline: "المركز الرئيسي وأوسع تغطية للشبكة",
    neighborhoods: [
      "العزيزية",
      "الصالحية",
      "النشوة",
      "المفتي",
      "الناصرة",
      "تل حجر",
      "الكلاسة",
      "المساكن",
      "خشمان",
      "الليلية",
      "مشيرفة",
      "غويران",
    ],
    points: [
      { type: "hq", name: "المركز الرئيسي لميترو نت", area: "GP5V+7HM", x: 52, y: 46 },
      { type: "sale", name: "نقطة بيع العزيزية", area: "حي العزيزية", x: 30, y: 30 },
      { type: "sale", name: "نقطة بيع الصالحية", area: "حي الصالحية", x: 72, y: 28 },
      { type: "sale", name: "نقطة بيع النشوة", area: "حي النشوة", x: 28, y: 68 },
      { type: "service", name: "مركز الصيانة والدعم", area: "حي المفتي", x: 68, y: 70 },
    ],
  },
  {
    id: "raqqa",
    name: "الرقة",
    tagline: "شبكة متنامية تغطي الأحياء الرئيسية",
    neighborhoods: [
      "المشلب",
      "الرميلة",
      "الثكنة",
      "الدرعية",
      "المنصور",
      "الأندلس",
      "الفردوس",
      "النهضة",
      "شارع تل أبيض",
      "شارع 23 شباط",
    ],
    points: [
      { type: "sale", name: "نقطة بيع المنصور", area: "شارع المنصور", x: 50, y: 40 },
      { type: "sale", name: "نقطة بيع الثكنة", area: "حي الثكنة", x: 30, y: 58 },
      { type: "sale", name: "نقطة بيع المشلب", area: "حي المشلب", x: 74, y: 34 },
      { type: "service", name: "مركز الصيانة والدعم", area: "حي النهضة", x: 62, y: 70 },
    ],
  },
];
