import type { Metadata } from 'next';

import { RevealObserver } from '@/components/ui/reveal-observer';
import { StructuredData } from '@/components/seo/structured-data';
import { Hero } from '@/components/sections/hero';
import { Showreel } from '@/components/sections/showreel';
import { WorkGallery } from '@/components/sections/work-gallery';
import { ResultMetrics } from '@/components/sections/result-metrics';
import { ProblemSection } from '@/components/sections/problem';
import { Audience } from '@/components/sections/audience';
import { Services } from '@/components/sections/services';
import { BeforeAfter } from '@/components/sections/before-after';
import { Process } from '@/components/sections/process';
import { WhyTechiral } from '@/components/sections/why-techiral';
import { Pricing } from '@/components/sections/pricing';
import { PerceivedValue } from '@/components/sections/perceived-value';
import { Founder } from '@/components/sections/founder';
import { Testimonials } from '@/components/sections/testimonials';
import { Faq } from '@/components/sections/faq';
import { Inquiry } from '@/components/sections/inquiry';
import { FinalCta } from '@/components/sections/final-cta';
import { buildInquiryOptions } from '@/lib/inquiry';
import { getSiteData } from '@/lib/content';
import { planSections } from '@/lib/sections';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

/**
 * Homepage.
 *
 * The order comes from content/home.json. Which sections actually render is
 * resolved first (planSections), so the numbered index marks the visitor sees
 * always run continuously from 01 even when a section is hidden or empty.
 */
export default function HomePage() {
  const site = getSiteData();
  const { home, settings } = site;

  const inquiryOptions = buildInquiryOptions(site.services, site.pricing, site.projects);
  const plan = planSections(site);

  const map: Record<string, (index: string) => React.ReactNode> = {
    hero: () => <Hero content={home.hero} settings={settings} />,
    showreel: (index) => (
      <Showreel index={index} content={home.showreel} settings={settings} />
    ),
    work: (index) => <WorkGallery index={index} content={home.work} projects={site.projects} />,
    results: (index) => (
      <ResultMetrics index={index} content={home.results} projects={site.projects} />
    ),
    problem: (index) => <ProblemSection index={index} content={home.problem} />,
    audience: () => <Audience content={home.audience} />,
    services: (index) => (
      <Services index={index} content={home.services} services={site.services} />
    ),
    beforeAfter: (index) => (
      <BeforeAfter index={index} content={home.beforeAfter} items={home.beforeAfter.items} />
    ),
    process: (index) => <Process index={index} content={home.process} steps={site.process} />,
    whyTechiral: (index) => <WhyTechiral index={index} content={home.whyTechiral} />,
    pricing: (index) => <Pricing index={index} content={home.pricing} packages={site.pricing} />,
    perceivedValue: (index) => <PerceivedValue index={index} content={home.perceivedValue} />,
    founder: (index) => <Founder index={index} content={home.founder} settings={settings} />,
    testimonials: (index) => (
      <Testimonials index={index} content={home.testimonials} testimonials={site.testimonials} />
    ),
    inquiry: (index) => (
      <Inquiry index={index} content={home.inquiry} settings={settings} options={inquiryOptions} />
    ),
    faq: (index) => <Faq index={index} content={home.faq} items={site.faq} />,
    finalCta: () => <FinalCta content={home.finalCta} settings={settings} />,
  };

  return (
    <>
      <StructuredData />
      <RevealObserver />
      <main id="main">
        {plan.map(({ key, index }) => (
          <div key={key}>{map[key]?.(index) ?? null}</div>
        ))}
      </main>
    </>
  );
}
