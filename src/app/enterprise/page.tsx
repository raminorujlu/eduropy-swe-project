import FeaturesSection from "@/components/features-six";
import HeroSection from "@/components/hero-section-one";
import { FooterSection } from "@/components/landing/footer/footer";
import Pricing from "@/components/pricing-section-one";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Eduropy Enterprise",
  description:
    "Eduropy enables organizations to generate corporate training course with AI",
};

export default function EnterprisePage() {
  return (
    <main className="w-full min-h-screen flex flex-col relative">
      <HeroSection />
      <FeaturesSection />
      <Pricing />
      <FooterSection />
    </main>
  );
}
