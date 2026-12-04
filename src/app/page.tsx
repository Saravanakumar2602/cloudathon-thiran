import AboutSection from "@/components/home/AboutSection";
import AwardsSection from "@/components/home/AwardsSection";
import CallToActionSection from "@/components/home/CallToActionSection";
import DomainsSection from "@/components/home/DomainsSection";
import EvaluationOverviewSection from "@/components/home/EvaluationOverviewSection";
import HeroSection from "@/components/home/HeroSection";
import HighlightsSection from "@/components/home/HighlightsSection";
import PptTemplateSection from "@/components/home/PptTemplateSection";
import { getPptTemplateStatus } from "@/lib/resources";

export default function HomePage() {
  const pptTemplate = getPptTemplateStatus();

  return (
    <>
      <HeroSection pptTemplate={pptTemplate} />
      <PptTemplateSection template={pptTemplate} />
      <AboutSection />
      <DomainsSection />
      <HighlightsSection />
      <EvaluationOverviewSection />
      <AwardsSection />
      <CallToActionSection />
    </>
  );
}
