import NetworkBackground from "@/components/NetworkBackground";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Packages from "@/components/Packages";
import Coverage from "@/components/Coverage";
import Advisor from "@/components/Advisor";
import Features from "@/components/Features";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";

export default function Home() {
  return (
    <>
      <NetworkBackground />
      <Navbar />
      <main className="relative">
        <Hero />
        <Packages />
        <Coverage />
        <Advisor />
        <Features />
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
