import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Hero } from '@/components/sections/hero';
import { Portfolio } from '@/components/sections/portfolio';
import { Results } from '@/components/sections/results';
import { CaseStudySection } from '@/components/sections/case-study';
import { Founders } from '@/components/sections/founders';
import { Services } from '@/components/sections/services';
import { Workflow } from '@/components/sections/workflow';
import { Pricing } from '@/components/sections/pricing';
import { Industries } from '@/components/sections/industries';
import { Pipeline } from '@/components/sections/pipeline';
import { Testimonials } from '@/components/sections/testimonials';
import { Faqs } from '@/components/sections/faq';
import { Contact } from '@/components/sections/contact';
import { getSiteData } from '@/lib/content';

/**
 * The page.
 *
 * Section order comes from content/sections/*.json (`order`), not from the
 * order of the code below. That is what makes "reorder sections" a real CMS
 * setting rather than an aspiration — the map is fixed, the order is data.
 *
 * Every entry self-removes when its content is missing or when the editor has
 * disabled it, so a half-filled CMS produces a shorter honest page.
 */

const SPACING: Record<string, string> = {
  tight: 'py-10 sm:py-14',
  normal: 'py-16 sm:py-24',
  loose: 'py-20 sm:py-32',
};

export default function HomePage() {
  const data = getSiteData();
  const { settings } = data;

  const sectionFor = (key: string) => data.sections.find((section) => section.key === key);
  const enabled = (key: string) => {
    const section = sectionFor(key);
    return section ? section.enabled : true;
  };

  const blocks: { key: string; node: React.ReactNode }[] = [
    {
      key: 'hero',
      node: <Hero settings={settings} />,
    },
    {
      key: 'work',
      node: enabled('work') ? (
        <Portfolio section={sectionFor('work')} items={data.portfolio} categories={data.categories} />
      ) : null,
    },
    {
      key: 'results',
      node: enabled('results') ? (
        <Results section={sectionFor('results')} settings={settings} stats={data.resultsStats} />
      ) : null,
    },
    {
      key: 'case-study',
      node: enabled('case-study') ? <CaseStudySection study={data.caseStudies[0]} /> : null,
    },
    {
      key: 'founders',
      node: enabled('founders') ? (
        <Founders section={sectionFor('founders')} founders={data.founders} />
      ) : null,
    },
    {
      key: 'services',
      node: enabled('services') ? (
        <Services
          section={sectionFor('services')}
          services={data.services}
          additional={data.additionalServices}
        />
      ) : null,
    },
    {
      key: 'workflow',
      node: enabled('workflow') ? (
        <Workflow section={sectionFor('workflow')} settings={settings} steps={data.workflow} />
      ) : null,
    },
    {
      key: 'pricing',
      node: enabled('pricing') ? (
        <Pricing section={sectionFor('pricing')} plans={data.pricing} />
      ) : null,
    },
    {
      key: 'industries',
      node: enabled('industries') ? (
        <Industries section={sectionFor('industries')} industries={data.industries} />
      ) : null,
    },
    {
      key: 'pipeline',
      node: enabled('pipeline') ? (
        <Pipeline section={sectionFor('pipeline')} tools={data.pipeline} />
      ) : null,
    },
    {
      key: 'testimonials',
      node: enabled('testimonials') ? (
        <Testimonials section={sectionFor('testimonials')} testimonials={data.testimonials} />
      ) : null,
    },
    {
      key: 'faq',
      node: enabled('faq') ? <Faqs section={sectionFor('faq')} faqs={data.faqs} /> : null,
    },
    {
      key: 'contact',
      node: enabled('contact') ? <Contact section={sectionFor('contact')} settings={settings} /> : null,
    },
  ];

  /* Order by the CMS value. Unknown keys keep their code order and sit after
     the known ones, so a new section file appears without needing a code edit. */
  const ordered = [...blocks]
    .map((block, index) => {
      const section = sectionFor(block.key);
      return { ...block, order: section?.order ?? 1000 + index };
    })
    .sort((a, b) => a.order - b.order);

  return (
    <>
      <Header settings={settings} />

      <main>
        {ordered.map((block) => {
          const section = sectionFor(block.key);
          const spacing = SPACING[section?.spacing ?? 'normal'] ?? SPACING.normal;
          const isFullBleed = block.key === 'hero';
          if (!block.node) return null;
          if (isFullBleed) return <div key={block.key}>{block.node}</div>;
          return (
            <div key={block.key} className={spacing}>
              {block.node}
            </div>
          );
        })}
      </main>

      {enabled('footer') ? <Footer settings={settings} /> : null}
    </>
  );
}
