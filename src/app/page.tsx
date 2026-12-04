import AboutSection from "@/components/home/AboutSection";
import AwardsSection from "@/components/home/AwardsSection";
import CallToActionSection from "@/components/home/CallToActionSection";
import DomainsSection from "@/components/home/DomainsSection";
import EvaluationOverviewSection from "@/components/home/EvaluationOverviewSection";
import HeroSection from "@/components/home/HeroSection";
import { getPptTemplateStatus } from "@/lib/resources";

export default function HomePage() {
  const pptTemplate = getPptTemplateStatus();

  return (
    <>
      <HeroSection pptTemplate={pptTemplate} />
      <AboutSection />
      <DomainsSection />
      <EvaluationOverviewSection />
      <AwardsSection />
      <CallToActionSection />
    </>
  );
}
