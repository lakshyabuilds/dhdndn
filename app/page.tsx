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

/**
 * Section spacing.
 *
 * Sections already carry `var(--section-y)` padding, which is the responsive
 * default. This map only handles the CMS overrides, and it sets the variable
 * rather than adding more padding — one rhythm, tunable per section.
 */
const SPACING: Record<string, string> = {
  tight: '[--section-y:2.5rem] sm:[--section-y:3.5rem] lg:[--section-y:4.5rem]',
  normal: '',
  loose: '[--section-y:4.5rem] sm:[--section-y:6.5rem] lg:[--section-y:8.5rem]',
};

export default function HomePage() {
  const data = getSiteData();
  const { settings } = data;
  /* Glow is a CMS choice. `off` hides every heading glow; `strong` turns the
     soft radial up. Implemented as a wrapper class so no component needs to
     know, and so the pseudo-element rule stays in one stylesheet. */
  const glowClass =
    settings.glowStrength === 'off'
      ? 'glow-off'
      : settings.glowStrength === 'strong'
        ? 'glow-strong-all'
        : '';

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
        <Portfolio
          section={sectionFor('work')}
          /* Featured-first is a CMS switch, not a fixed rule, so the editor
             can decide whether the grid opens on the strongest work. */
          items={
            settings.portfolioFeaturedFirst
              ? [...data.portfolio].sort(
                  (a, b) => Number(b.featured) - Number(a.featured) || a.displayOrder - b.displayOrder
                )
              : data.portfolio
          }
          categories={data.categories}
          columns={settings.portfolioColumns}
          cardWidth={settings.portfolioCardWidth}
        />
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
        <Founders
          section={sectionFor('founders')}
          founders={data.founders}
          focusX={settings.founderFocusX}
          focusY={settings.founderFocusY}
        />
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
        <Workflow
          section={sectionFor('workflow')}
          settings={settings}
          steps={data.workflow}
          ratio={settings.processVideoRatio}
        />
      ) : null,
    },
    {
      key: 'pricing',
      node: enabled('pricing') ? (
        <Pricing section={sectionFor('pricing')} plans={data.pricing} layout={settings.pricingLayout} />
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
        <Pipeline section={sectionFor('pipeline')} tools={data.pipeline} speed={settings.tickerSpeed} />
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
    <div className={glowClass}>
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
    </div>
  );
}
