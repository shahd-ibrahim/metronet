import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ميترو نت | نربطك بالعالم — إنترنت لامحدود وبطاقات WiFi Hotspot",
  description:
    "ميترو نت: إنترنت لامحدود وبطاقات WiFi Hotspot في الحسكة والرقة، وخدمة الإنترنت الفضائي في منطقة الرقة. سرعات مفتوحة، تفعيل فوري، ودعم فني مباشر على مدار الساعة.",
  keywords: ["ميترو نت", "Metro Net", "إنترنت الحسكة", "إنترنت الرقة", "بطاقات هوتسبوت", "WiFi Hotspot"],
  openGraph: {
    title: "ميترو نت | نربطك بالعالم",
    description: "إنترنت لامحدود وبطاقات WiFi Hotspot في الحسكة والرقة.",
    locale: "ar_SY",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#040914",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={plex.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
