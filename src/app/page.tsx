import { Web3CashNav } from "@/components/Web3CashNav";
import { Web3CashHero } from "@/components/Web3CashHero";
import { HowItWorks } from "@/components/HowItWorks";
import { LiveQuestFeed } from "@/components/LiveQuestFeed";
import { StatsSection } from "@/components/StatsSection";
import { ForProjectsSection } from "@/components/ForProjectsSection";
import { PricingSection } from "@/components/PricingSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { FAQSection } from "@/components/FAQSection";
import { FooterSection } from "@/components/FooterSection";

export default function Home() {
  return (
    <main className="relative bg-[#050507] min-h-screen">
      <Web3CashNav />
      <Web3CashHero />
      <HowItWorks />
      <LiveQuestFeed />
      <StatsSection />
      <ForProjectsSection />
      <PricingSection />
      <TestimonialsSection />
      <FAQSection />
      <FooterSection />
    </main>
  );
}
