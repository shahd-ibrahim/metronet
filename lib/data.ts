/**
 * أنواع بيانات الموقع والقيم الافتراضية.
 * البيانات الفعلية تُدار من لوحة التحكم (/admin) وتُحفظ في المخزن (انظر lib/store.ts).
 * ⚠️ الأسعار وأسماء الأحياء ونقاط البيع الافتراضية أدناه توضيحية.
 */

/* ------------------------------------------------------------------ */
/* الأنواع                                                             */
/* ------------------------------------------------------------------ */

export type CategoryId = "daily" | "weekly" | "monthly";

export type Package = {
  id: string;
  name: string;
  category: CategoryId;
  speed: number; // Mbps
  validity: string;
  devices: number;
  price: string;
  popular?: boolean;
  gaming?: boolean;
  streaming?: boolean;
  features: string[];
};

export type SatellitePlan = {
  id: string;
  name: string;
  speed: number; // Mbps
  price: string; // الاشتراك الشهري
  installation: string; // رسوم التركيب
  popular?: boolean;
  features: string[];
};

export type PointType = "hq" | "sale" | "service";

export type ServicePoint = {
  type: PointType;
  name: string;
  area: string;
  /** موقع النقطة على الخريطة التوضيحية (نسبة مئوية 0–100) */
  x: number;
  y: number;
};

export type City = {
  id: string;
  name: string;
  tagline: string;
  hotspot: boolean;
  satellite: boolean;
  neighborhoods: string[];
  points: ServicePoint[];
};

export type SiteData = {
  contact: {
    phoneDisplay: string;
    phoneRaw: string;
    facebook: string;
    address: string;
    mapsUrl: string;
    whatsappMessage: string;
  };
  hero: {
    titleLine1: string;
    titleLine2: string;
    description: string;
  };
  packages: Package[];
  satellite: {
    enabled: boolean;
    title: string;
    description: string;
    areas: string[];
    plans: SatellitePlan[];
  };
  cities: City[];
};

/* ------------------------------------------------------------------ */
/* ثوابت الواجهة                                                       */
/* ------------------------------------------------------------------ */

export const NAV_LINKS = [
  { href: "#home", label: "الرئيسية" },
  { href: "#packages", label: "بطاقات الهوتسبوت" },
  { href: "#satellite", label: "الإنترنت الفضائي" },
  { href: "#coverage", label: "التغطية" },
  { href: "#advisor", label: "حاسبة الباقات" },
  { href: "#contact", label: "تواصل معنا" },
] as const;

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: "daily", label: "الساعات واليومية" },
  { id: "weekly", label: "الباقات الأسبوعية" },
  { id: "monthly", label: "الشهرية المفتوحة" },
];

export const POINT_TYPE_LABELS: Record<PointType, string> = {
  hq: "المركز الرئيسي",
  sale: "نقطة بيع بطاقات",
  service: "مركز صيانة ودعم",
};

/* ------------------------------------------------------------------ */
/* روابط واتساب                                                        */
/* ------------------------------------------------------------------ */

export function waLink(phoneRaw: string, message: string) {
  return `https://wa.me/${phoneRaw.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export function packageWaMessage(pkg: Package) {
  return `مرحباً ميترو نت 👋\nأرغب بطلب بطاقة: ${pkg.name}\nالسرعة: ${pkg.speed} Mbps — المدة: ${pkg.validity}\nيرجى تزويدي بتفاصيل الشحن والتفعيل.`;
}

export function satelliteWaMessage(plan: SatellitePlan) {
  return `مرحباً ميترو نت 👋\nأرغب بالاشتراك في خدمة الإنترنت الفضائي: ${plan.name}\nالسرعة: ${plan.speed} Mbps\nيرجى تزويدي بتفاصيل التركيب والاشتراك.`;
}

/* ------------------------------------------------------------------ */
/* القيم الافتراضية                                                    */
/* ------------------------------------------------------------------ */

export const DEFAULT_DATA: SiteData = {
  contact: {
    phoneDisplay: "+963 984 681 202",
    phoneRaw: "963984681202",
    facebook: "https://www.facebook.com/mmetronet",
    address: "GP5V+7HM, Al Hasakah, Syria",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=GP5V%2B7HM%2C%20Al%20Hasakah%2C%20Syria",
    whatsappMessage: "مرحباً ميترو نت 👋 أرغب بالاستفسار عن خدمات الإنترنت والاشتراك.",
  },
  hero: {
    titleLine1: "ميترو نت.. نربطك بالعالم",
    titleLine2: "بسرعة المستقبل",
    description:
      "إنترنت لامحدود عبر شبكات WiFi Hotspot فائقة الاستقرار في الحسكة والرقة، وخدمة الإنترنت الفضائي في منطقة الرقة وريفها. تفعيل فوري، سرعات مفتوحة للتصفح والألعاب والبث، ودعم فني يرافقك على مدار الساعة.",
  },
  packages: [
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
  ],
  satellite: {
    enabled: true,
    title: "الإنترنت الفضائي في منطقة الرقة",
    description:
      "اتصال مباشر عبر الأقمار الصناعية يصل إلى حيث لا تصل الكابلات: المدينة والريف والمزارع والمنشآت البعيدة. نتولى التركيب والضبط والصيانة بالكامل، لتحصل على إنترنت سريع ومستقر أينما كنت.",
    areas: ["مدينة الرقة", "ريف الرقة الشمالي", "ريف الرقة الغربي", "الطبقة", "المنصورة", "عين عيسى"],
    plans: [
      {
        id: "sat-home",
        name: "الباقة المنزلية",
        speed: 25,
        price: "350,000",
        installation: "تركيب مجاني",
        features: ["حجم مفتوح طوال الشهر", "مناسبة للمنازل والعائلات", "تركيب وضبط الطبق مجاناً"],
      },
      {
        id: "sat-business",
        name: "باقة الأعمال",
        speed: 50,
        price: "600,000",
        installation: "تركيب مجاني",
        popular: true,
        features: ["سرعة عالية ثابتة", "للمحلات والمكاتب والمزارع", "أولوية في الدعم الفني"],
      },
      {
        id: "sat-pro",
        name: "الباقة الاحترافية",
        speed: 100,
        price: "1,000,000",
        installation: "حسب الموقع",
        features: ["أعلى سرعة متاحة", "للشركات والمنشآت الكبيرة", "صيانة دورية ودعم مخصص"],
      },
    ],
  },
  cities: [
    {
      id: "hasakah",
      name: "الحسكة",
      tagline: "المركز الرئيسي وأوسع تغطية لشبكة الهوتسبوت",
      hotspot: true,
      satellite: false,
      neighborhoods: [
        "العزيزية", "الصالحية", "النشوة", "المفتي", "الناصرة", "تل حجر",
        "الكلاسة", "المساكن", "خشمان", "الليلية", "مشيرفة", "غويران",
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
      tagline: "هوتسبوت في الأحياء الرئيسية وإنترنت فضائي للمدينة والريف",
      hotspot: true,
      satellite: true,
      neighborhoods: [
        "المشلب", "الرميلة", "الثكنة", "الدرعية", "المنصور",
        "الأندلس", "الفردوس", "النهضة", "شارع تل أبيض", "شارع 23 شباط",
      ],
      points: [
        { type: "sale", name: "نقطة بيع المنصور", area: "شارع المنصور", x: 50, y: 40 },
        { type: "sale", name: "نقطة بيع الثكنة", area: "حي الثكنة", x: 30, y: 58 },
        { type: "sale", name: "نقطة بيع المشلب", area: "حي المشلب", x: 74, y: 34 },
        { type: "service", name: "مركز الصيانة والإنترنت الفضائي", area: "حي النهضة", x: 62, y: 70 },
      ],
    },
  ],
};

/** يدمج البيانات المحفوظة مع الافتراضية لضمان وجود كل الحقول بعد أي تحديث للموقع */
export function withDefaults(stored: Partial<SiteData> | null | undefined): SiteData {
  if (!stored || typeof stored !== "object") return DEFAULT_DATA;
  return {
    contact: { ...DEFAULT_DATA.contact, ...(stored.contact ?? {}) },
    hero: { ...DEFAULT_DATA.hero, ...(stored.hero ?? {}) },
    packages: Array.isArray(stored.packages) ? stored.packages : DEFAULT_DATA.packages,
    satellite: { ...DEFAULT_DATA.satellite, ...(stored.satellite ?? {}) },
    cities: Array.isArray(stored.cities) ? stored.cities : DEFAULT_DATA.cities,
  };
}
