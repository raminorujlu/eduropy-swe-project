import HeroSection from "@/components/landing/hero/hero";
// import { FeatureSection } from "@/components/landing/features/features";
import { BentoSection } from "@/components/landing/bento/bento";
// import { FAQSection } from "@/components/landing/faq/faq";
import { FooterSection } from "@/components/landing/footer/footer";
import { CTASection } from "@/components/landing/cta/cta";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Eduropy",
  description: "Dəqiqələr içində öz kursunu yarat və gəlir qazanmağa başla",
};

export default function Landing() {
  return (
    <main className="flex flex-col items-center justify-center divide-y divide-border min-h-screen w-full">
      <HeroSection />
      <BentoSection />
      {/*<FeatureSection />*/}
      {/*<FAQSection />*/}
      <CTASection />
      <FooterSection />
    </main>
  );
}
