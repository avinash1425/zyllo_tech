import Seo from "@/components/Seo";
import { HOME_TITLE } from "@/lib/site-config";
import GlobalDelivery from "@/sections/GlobalDelivery";
import Hero from "@/sections/Hero";
import About from "@/sections/About";
import ServiceTiles from "@/sections/ServiceTiles";
import WhyChooseUs from "@/sections/WhyChooseUs";
import BetterTogether from "@/sections/BetterTogether";
import Process from "@/sections/Process";
import EngagementModels from "@/sections/EngagementModels";
import HomeContactCTA from "@/sections/HomeContactCTA";
import Reveal from "@/components/Reveal";
import ServiceFaq from "@/sections/ServiceFaq";
import { HOME_FAQS } from "@/data/home-faqs";

// FAQPage structured data mirroring the FAQ rendered on this page.
const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    acceptedAnswer: { "@type": "Answer", text: faq.a },
  })),
};

export default function HomePage() {
  return (
    <>
      <Seo absoluteTitle={HOME_TITLE} path="/">
        <script type="application/ld+json">{JSON.stringify(FAQ_JSON_LD)}</script>
      </Seo>
      <Hero />
      <Reveal>
        <About />
      </Reveal>
      <Reveal>
        <ServiceTiles />
      </Reveal>
      <Reveal>
        <GlobalDelivery />
      </Reveal>
      <Reveal>
        <WhyChooseUs />
      </Reveal>
      <Reveal>
        <BetterTogether />
      </Reveal>
      <Reveal>
        <Process />
      </Reveal>
      <Reveal>
        <EngagementModels />
      </Reveal>
      <ServiceFaq serviceName="Zyllo Tech" faqs={HOME_FAQS} />
      <Reveal>
        <HomeContactCTA />
      </Reveal>
    </>
  );
}
