import AboutSection from "@/components/home/AboutSection";
import AwardsSection from "@/components/home/AwardsSection";
import CallToActionSection from "@/components/home/CallToActionSection";
import DomainsSection from "@/components/home/DomainsSection";
import EvaluationOverviewSection from "@/components/home/EvaluationOverviewSection";
import HeroSection from "@/components/home/HeroSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <DomainsSection />
      <EvaluationOverviewSection />
      <AwardsSection />
      <CallToActionSection />
    </>
  );
}
