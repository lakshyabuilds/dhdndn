import { Hero } from '@/components/sections/hero';
import { WorkGallery } from '@/components/sections/work-gallery';
import { ResultMetrics } from '@/components/sections/result-metrics';
import { Problem } from '@/components/sections/problem';
import { Services } from '@/components/sections/services';
import { Audience } from '@/components/sections/audience';
import { Showreel } from '@/components/sections/showreel';
import { Process } from '@/components/sections/process-timeline';
import { WhyTechiralSection } from '@/components/sections/why-techiral';
import { PerceivedValueSection } from '@/components/sections/perceived-value';
import { TestimonialsSection } from '@/components/sections/testimonials';
import { PricingSection } from '@/components/sections/pricing';
import { FounderSection } from '@/components/sections/founder';
import { InquirySection } from '@/components/sections/inquiry';
import { Faq } from '@/components/sections/faq';
import { FinalCta } from '@/components/sections/final-cta';
import { getSiteData } from '@/lib/content';

/**
 * The conversion spine, in order:
 *
 *   hook → work → proof → problem → solve → claim → activation → product →
 *   "otherwise what" → testimonials → price → face → contact → objections →
 *   last call
 *
 * Each section removes itself when it has nothing real to say, so an
 * under-filled CMS produces a shorter honest page rather than a padded one.
 */
export default function HomePage() {
  const { settings, home, projects, services, pricing, process, testimonials, faq } =
    getSiteData();

  return (
    <>
      <Hero content={home.hero} settings={settings} />

      <WorkGallery content={home.work} projects={projects} />

      <ResultMetrics content={home.results} />

      <Problem content={home.problem} />

      <Services content={home.services} services={services} />

      <Audience content={home.audience} />

      <Showreel content={home.showreel} settings={settings} />

      <Process content={home.process} steps={process} />

      <WhyTechiralSection content={home.whyTechiral} />

      <PerceivedValueSection content={home.perceivedValue} />

      <TestimonialsSection content={home.testimonials} testimonials={testimonials} />

      <PricingSection content={home.pricing} tiers={pricing} />

      <FounderSection content={home.founder} settings={settings} />

      <InquirySection content={home.inquiry} settings={settings} />

      <Faq content={{ ...home.faq, items: faq }} />

      <FinalCta content={home.finalCta} />
    </>
  );
}
