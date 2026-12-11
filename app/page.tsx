import NetworkBackground from "@/components/NetworkBackground";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import HotspotLogin from "@/components/HotspotLogin";
import Packages from "@/components/Packages";
import Satellite from "@/components/Satellite";
import Coverage from "@/components/Coverage";
import Advisor from "@/components/Advisor";
import Features from "@/components/Features";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { SiteProvider } from "@/components/SiteProvider";
import { getSiteData } from "@/lib/store";

// الصفحة ثابتة (سريعة جداً) وتُعاد بناؤها تلقائياً عند الحفظ من لوحة التحكم عبر revalidatePath("/")
export default async function Home() {
  const data = await getSiteData();

  return (
    <SiteProvider data={data}>
      <NetworkBackground />
      <Navbar />
      <main className="relative">
        <Hero />
        <HotspotLogin />
        <Packages />
        <Satellite />
        <Coverage />
        <Advisor />
        <Features />
      </main>
      <Footer />
      <WhatsAppFloat />
    </SiteProvider>
  );
}
