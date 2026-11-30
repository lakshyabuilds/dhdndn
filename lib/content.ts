/**
 * Content loader.
 *
 * Reads the JSON that Pages CMS writes to `content/` at BUILD time and
 * normalises it into the types in lib/types.ts.
 *
 * Rules that everything below obeys:
 *  - Never throw. A missing file, an empty folder or a bad field degrades to
 *    empty rather than breaking the build.
 *  - Never invent content. Unknown strings stay empty; the UI has an explicit
 *    empty state for every collection.
 *  - Read synchronously inside Server Components, so the static export contains
 *    real HTML and fetches nothing at runtime.
 */

import fs from 'node:fs';
import path from 'node:path';

import type {
  Audience,
  ProcessSection,
  ServicesSection,
  BeforeAfter,
  CampaignResult,
  Faq,
  FaqItem,
  FinalCta,
  Founder,
  Hero,
  HomeContent,
  Inquiry,
  Metric,
  NavLink,
  PerceivedValue,
  Pricing,
  PricingTier,
  Problem,
  ProcessStep,
  Project,
  Results,
  Service,
  Showreel,
  SiteSettings,
  SocialLink,
  StripTile,
  Testimonial,
  Testimonials,
  WhyTechiral,
  Work,
} from './types';

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, 'content');

/* ------------------------------------------------------------------ helpers */

type Dict = Record<string, unknown>;

const isDict = (value: unknown): value is Dict =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const dict = (value: unknown): Dict => (isDict(value) ? value : {});

const str = (value: unknown, fallback = ''): string => {
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return String(value);
  return fallback;
};

const clean = (value: unknown, fallback = ''): string => str(value, fallback).trim();

const strArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.map((entry) => clean(entry)).filter(Boolean) : [];

const num = (value: unknown, fallback: number): number => {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const bool = (value: unknown, fallback: boolean): boolean =>
  typeof value === 'boolean' ? value : fallback;

const byOrder = <T extends { displayOrder: number; slug: string }>(a: T, b: T) =>
  a.displayOrder - b.displayOrder || a.slug.localeCompare(b.slug);

function readJson<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf8').trim();
    if (!raw) return fallback;
    return (JSON.parse(raw) ?? fallback) as T;
  } catch (error) {
    console.warn(`[content] Could not read ${path.relative(ROOT, filePath)}:`, error);
    return fallback;
  }
}

/** Read every *.json in a folder, sorted deterministically. */
function readCollection(folder: string): Dict[] {
  const dir = path.join(CONTENT_DIR, folder);
  try {
    if (!fs.existsSync(dir)) return [];
    return fs
      .readdirSync(dir)
      .filter((file) => file.endsWith('.json') && !file.startsWith('.'))
      .sort((a, b) => a.localeCompare(b))
      .map((file): Dict | null => {
        const data = readJson<unknown>(path.join(dir, file), {});
        if (!isDict(data)) {
          console.warn(`[content] ${folder}/${file} is not a JSON object — skipped.`);
          return null;
        }
        return { ...data, __slug: file.replace(/\.json$/, '') };
      })
      .filter((entry): entry is Dict => entry !== null);
  } catch (error) {
    console.warn(`[content] Could not read folder ${folder}:`, error);
    return [];
  }
}

/* ----------------------------------------------------------------- settings */

function normaliseSocialLinks(value: unknown): SocialLink[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      const item = dict(entry);
      const label = clean(item.label);
      const href = clean(item.href) || clean(item.url);
      return label && href ? { label, href, icon: clean(item.icon) } : null;
    })
    .filter((entry): entry is SocialLink => entry !== null);
}

function normaliseNavLinks(value: unknown): NavLink[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      const item = dict(entry);
      const label = clean(item.label);
      const href = clean(item.href);
      return label && href ? { label, href } : null;
    })
    .filter((entry): entry is NavLink => entry !== null);
}

function normaliseSettings(raw: Dict): SiteSettings {
  const brandName = clean(raw.brandName, 'Techiral') || 'Techiral';
  return {
    brandName,
    logo: clean(raw.logo),
    logoMobile: clean(raw.logoMobile),
    logoAlt: clean(raw.logoAlt) || brandName,
    favicon: clean(raw.favicon),
    siteUrl: clean(raw.siteUrl).replace(/\/$/, ''),
    seoTitle: clean(raw.seoTitle) || `${brandName} — AI Commercial Production Studio`,
    seoDescription: clean(raw.seoDescription),
    ogImage: clean(raw.ogImage),
    tagline: clean(raw.tagline),

    heroHeadline: clean(raw.heroHeadline),
    heroSupportingText: clean(raw.heroSupportingText),
    heroButtonText: clean(raw.heroButtonText, 'Start a Project') || 'Start a Project',
    heroButtonDestination: clean(raw.heroButtonDestination, '#inquiry') || '#inquiry',
    heroBackgroundPoster: clean(raw.heroBackgroundPoster),
    heroBackgroundPosterMobile: clean(raw.heroBackgroundPosterMobile),
    heroVideoUrl: clean(raw.heroVideoUrl),

    founderName: clean(raw.founderName),
    founderRole: clean(raw.founderRole),
    founderPhotograph: clean(raw.founderPhotograph),
    founderBio: clean(raw.founderBio),

    email: clean(raw.email) || clean(raw.emailAddress),
    phone: clean(raw.phone),
    whatsapp: clean(raw.whatsapp) || clean(raw.whatsappNumber),
    location: clean(raw.location),
    responseTime: clean(raw.responseTime),

    socialLinks: normaliseSocialLinks(raw.socialLinks),
    otherSocialLinks: normaliseSocialLinks(raw.otherSocialLinks),
    navLinks: normaliseNavLinks(raw.navLinks),
    footerNote: clean(raw.footerNote),

    showreelUrl: clean(raw.showreelUrl),
    showreelThumbnail: clean(raw.showreelThumbnail),
  };
}

/* --------------------------------------------------------------------- home */

function normaliseMetrics(value: unknown): Metric[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      const item = dict(entry);
      const metricValue = clean(item.value);
      const label = clean(item.label);
      if (!metricValue || !label) return null;
      const tone = clean(item.tone) === 'accent' ? 'accent' : 'quiet';
      return { value: metricValue, label, tone } as Metric;
    })
    .filter((entry): entry is Metric => entry !== null);
}

function normaliseStrip(value: unknown): StripTile[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      const item = dict(entry);
      return {
        image: clean(item.image),
        label: clean(item.label),
        href: clean(item.href) || '#work',
      };
    })
    .filter((item) => item.image !== '');
}

function normaliseHero(raw: Dict, settings: SiteSettings): Hero {
  const motion = clean(raw.backgroundMotion, 'still');
  return {
    eyebrow: clean(raw.eyebrow),
    hook: clean(raw.hook),
    headline: clean(raw.headline) || settings.heroHeadline,
    subheadline: clean(raw.subheadline) || settings.heroSupportingText,
    backgroundMotion:
      motion === 'loop' ? 'loop' : motion === 'idle' ? 'idle' : 'still',
    backgroundLoop: clean(raw.backgroundLoop),
    poster: clean(raw.poster),
    videoUrl: clean(raw.videoUrl),
    trustLine: clean(raw.trustLine),
    primaryCta: {
      label: clean(dict(raw.primaryCta).label) || settings.heroButtonText,
      enabled: bool(dict(raw.primaryCta).enabled, true),
    },
    strip: normaliseStrip(raw.strip),
  };
}

/** A section heading needs a heading in order to render; this keeps it honest. */
function hasHeading(section: Dict): boolean {
  return clean(section.heading) !== '';
}

function normaliseHome(raw: Dict, settings: SiteSettings): HomeContent {
  const hero = dict(raw.hero);
  const work = dict(raw.work);
  const results = dict(raw.results);
  const problem = dict(raw.problem);
  const audience = dict(raw.audience);
  const servicesMeta = dict(raw.services);
  const processMeta = dict(raw.process);
  const showreel = dict(raw.showreel);
  const beforeAfter = dict(raw.beforeAfter);
  const why = dict(raw.whyTechiral);
  const value = dict(raw.perceivedValue);
  const testimonials = dict(raw.testimonials);
  const pricing = dict(raw.pricing);
  const founder = dict(raw.founder);
  const inquiry = dict(raw.inquiry);
  const faq = dict(raw.faq);
  const finalCta = dict(raw.finalCta);

  const workSection: Work = {
    eyebrow: clean(work.eyebrow),
    heading: clean(work.heading),
    description: clean(work.description),
    limit: num(work.limit, 9),
  };

  const resultsSection: Results = {
    eyebrow: clean(results.eyebrow),
    heading: clean(results.heading),
    description: clean(results.description),
    headlineMetric: normaliseMetrics([results.headlineMetric])[0] ?? null,
    metrics: normaliseMetrics(results.metrics),
  };

  const problemSection: Problem = {
    eyebrow: clean(problem.eyebrow),
    heading: clean(problem.heading),
    description: clean(problem.description),
    costs: Array.isArray(problem.costs)
      ? problem.costs
          .map((entry) => {
            const item = dict(entry);
            const title = clean(item.title);
            return title ? { title, description: clean(item.description) } : null;
          })
          .filter((entry): entry is { title: string; description: string } => entry !== null)
      : [],
  };

  const servicesSection: ServicesSection = {
    eyebrow: clean(servicesMeta.eyebrow) || 'Formats',
    heading: clean(servicesMeta.heading),
    description: clean(servicesMeta.description),
  };

  const processSection: ProcessSection = {
    eyebrow: clean(processMeta.eyebrow) || 'Process',
    heading: clean(processMeta.heading),
    description: clean(processMeta.description),
  };

  const audienceSection: Audience = {
    eyebrow: clean(audience.eyebrow),
    heading: clean(audience.heading),
    description: clean(audience.description),
    items: Array.isArray(audience.items)
      ? audience.items
          .map((entry) => {
            const item = dict(entry);
            const title = clean(item.title);
            return title
              ? { title, description: clean(item.description), outcome: clean(item.outcome) }
              : null;
          })
          .filter(
            (entry): entry is { title: string; description: string; outcome: string } =>
              entry !== null
          )
      : [],
  };

  const showreelSection: Showreel = {
    eyebrow: clean(showreel.eyebrow) || 'Showreel',
    heading: clean(showreel.heading),
    description: clean(showreel.description),
    videoUrl: clean(showreel.videoUrl) || settings.showreelUrl,
    thumbnail: clean(showreel.thumbnail) || settings.showreelThumbnail,
    thumbnailMobile: clean(showreel.thumbnailMobile),
    caption: clean(showreel.caption),
    meta: Array.isArray(showreel.meta)
      ? showreel.meta
          .map((entry) => {
            const item = dict(entry);
            const label = clean(item.label);
            const val = clean(item.value);
            return label && val ? { label, value: val } : null;
          })
          .filter((entry): entry is { label: string; value: string } => entry !== null)
      : [],
  };

  const beforeAfterSection: BeforeAfter = {
    eyebrow: clean(beforeAfter.eyebrow),
    heading: clean(beforeAfter.heading),
    description: clean(beforeAfter.description),
    beforeImage: clean(beforeAfter.beforeImage),
    afterImage: clean(beforeAfter.afterImage),
    beforeLabel: clean(beforeAfter.beforeLabel) || 'Before',
    afterLabel: clean(beforeAfter.afterLabel) || 'After',
    caption: clean(beforeAfter.caption),
  };

  const whySection: WhyTechiral = {
    eyebrow: clean(why.eyebrow),
    heading: clean(why.heading),
    description: clean(why.description),
    studioNote: clean(why.studioNote),
    items: Array.isArray(why.items)
      ? why.items
          .map((entry) => {
            const item = dict(entry);
            const title = clean(item.title);
            return title
              ? { title, description: clean(item.description), icon: clean(item.icon) }
              : null;
          })
          .filter(
            (entry): entry is { title: string; description: string; icon: string } =>
              entry !== null
          )
      : [],
  };

  const valueSection: PerceivedValue = {
    eyebrow: clean(value.eyebrow),
    heading: clean(value.heading),
    description: clean(value.description),
    items: Array.isArray(value.items)
      ? value.items
          .map((entry) => {
            const item = dict(entry);
            const title = clean(item.title);
            return title
              ? {
                  label: clean(item.label),
                  title,
                  description: clean(item.description),
                }
              : null;
          })
          .filter(
            (entry): entry is { label: string; title: string; description: string } =>
              entry !== null
          )
      : [],
  };

  const testimonialsSection: Testimonials = {
    eyebrow: clean(testimonials.eyebrow),
    heading: clean(testimonials.heading),
    description: clean(testimonials.description),
  };

  const pricingSection: Pricing = {
    eyebrow: clean(pricing.eyebrow),
    heading: clean(pricing.heading),
    description: clean(pricing.description),
    note: clean(pricing.note),
    faqLinkLabel: clean(pricing.faqLinkLabel),
  };

  const founderSection: Founder = {
    eyebrow: clean(founder.eyebrow),
    heading: clean(founder.heading) || settings.founderName,
    description: clean(founder.description) || settings.founderBio,
    quote: clean(founder.quote),
    stats: Array.isArray(founder.stats)
      ? founder.stats
          .map((entry) => {
            const item = dict(entry);
            const val = clean(item.value);
            const label = clean(item.label);
            return val && label ? { value: val, label } : null;
          })
          .filter((entry): entry is { value: string; label: string } => entry !== null)
      : [],
  };

  const inquirySection: Inquiry = {
    eyebrow: clean(inquiry.eyebrow),
    heading: clean(inquiry.heading),
    description: clean(inquiry.description),
    bullets: strArray(inquiry.bullets),
    formAction: clean(inquiry.formAction),
    formNote: clean(inquiry.formNote),
    successMessage: clean(inquiry.successMessage),
  };

  const faqSection: Faq = {
    eyebrow: clean(faq.eyebrow),
    heading: clean(faq.heading),
    description: clean(faq.description),
    items: [],
  };

  const finalCtaSection: FinalCta = {
    eyebrow: clean(finalCta.eyebrow),
    heading: clean(finalCta.heading),
    description: clean(finalCta.description),
    primaryLabel: clean(finalCta.primaryLabel) || 'Start a project',
    primaryHref: clean(finalCta.primaryHref) || '#inquiry',
    secondaryLabel: clean(finalCta.secondaryLabel),
    secondaryHref: clean(finalCta.secondaryHref),
  };

  return {
    hero: normaliseHero(hero, settings),
    work: workSection,
    results: resultsSection,
    problem: problemSection,
    services: servicesSection,
    audience: audienceSection,
    process: processSection,
    showreel: showreelSection,
    beforeAfter: beforeAfterSection,
    whyTechiral: whySection,
    perceivedValue: valueSection,
    testimonials: testimonialsSection,
    pricing: pricingSection,
    founder: founderSection,
    inquiry: inquirySection,
    faq: faqSection,
    finalCta: finalCtaSection,
  };
}

/* --------------------------------------------------------------- collections */

function normaliseProject(raw: Dict): Project {
  return {
    slug: clean(raw.__slug),
    title: clean(raw.title),
    client: clean(raw.client),
    category: clean(raw.category),
    summary: clean(raw.summary),
    brief: clean(raw.brief),
    challenge: clean(raw.challenge),
    made: clean(raw.made),
    result: clean(raw.result),
    campaignResults: Array.isArray(raw.campaignResults)
      ? raw.campaignResults
          .map((entry) => {
            const item = dict(entry);
            const value = clean(item.value);
            const metric = clean(item.metric);
            if (!value || !metric) return null;
            const tone = clean(item.tone) === 'accent' ? 'accent' : 'quiet';
            return { value, metric, tone } as CampaignResult;
          })
          .filter((entry): entry is CampaignResult => entry !== null)
      : [],
    thumbnail: clean(raw.thumbnail),
    thumbnailMobile: clean(raw.thumbnailMobile),
    videoUrl: clean(raw.videoUrl),
    aspect: clean(raw.aspect) || '9:16',
    featured: bool(raw.featured, false),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
    services: strArray(raw.services),
    year: clean(raw.year),
    credits: clean(raw.credits),
  };
}

function normaliseService(raw: Dict): Service {
  return {
    slug: clean(raw.__slug),
    title: clean(raw.title),
    description: clean(raw.description),
    image: clean(raw.image),
    icon: clean(raw.icon),
    includes: strArray(raw.includes),
    turnaround: clean(raw.turnaround),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

function normaliseProcessStep(raw: Dict): ProcessStep {
  return {
    slug: clean(raw.__slug),
    title: clean(raw.title),
    description: clean(raw.description),
    detail: clean(raw.detail),
    image: clean(raw.image),
    stepNumber: num(raw.stepNumber, 100),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

function normaliseTestimonial(raw: Dict): Testimonial {
  const formatRaw = clean(raw.format, 'text');
  const format =
    formatRaw === 'screenshot' ? 'screenshot' : formatRaw === 'video' ? 'video' : 'text';
  return {
    slug: clean(raw.__slug),
    quote: clean(raw.quote),
    name: clean(raw.name),
    role: clean(raw.role),
    company: clean(raw.company),
    avatar: clean(raw.avatar),
    format,
    screenshot: clean(raw.screenshot),
    videoUrl: clean(raw.videoUrl),
    rating: num(raw.rating, 0),
    projectSlug: clean(raw.projectSlug),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

function normalisePricingTier(raw: Dict): PricingTier {
  return {
    slug: clean(raw.__slug),
    name: clean(raw.name),
    price: clean(raw.price),
    priceNote: clean(raw.priceNote),
    description: clean(raw.description),
    features: strArray(raw.features),
    featured: bool(raw.featured, false),
    ctaLabel: clean(raw.ctaLabel) || 'Start a project',
    ctaHref: clean(raw.ctaHref) || '#inquiry',
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

function normaliseFaqItem(raw: Dict): FaqItem {
  return {
    question: clean(raw.question),
    answer: clean(raw.answer),
  };
}

/* ------------------------------------------------------------------ readers */

export function getSettings(): SiteSettings {
  return normaliseSettings(readJson<Dict>(path.join(CONTENT_DIR, 'site.json'), {}));
}

export function getHomeContent(settings = getSettings()): HomeContent {
  return normaliseHome(readJson<Dict>(path.join(CONTENT_DIR, 'home.json'), {}), settings);
}

export function getProjects(): Project[] {
  return readCollection('projects')
    .map(normaliseProject)
    .filter((project) => project.published && project.title !== '')
    .sort(byOrder);
}

export function getFeaturedProjects(): Project[] {
  const all = getProjects();
  const featured = all.filter((project) => project.featured);
  // Never let an empty "featured" flag hide the whole body of work.
  return featured.length > 0 ? featured : all;
}

export function getServices(): Service[] {
  return readCollection('services')
    .map(normaliseService)
    .filter((service) => service.published && service.title !== '')
    .sort(byOrder);
}

export function getPricing(): PricingTier[] {
  return readCollection('pricing')
    .map(normalisePricingTier)
    .filter((tier) => tier.published && tier.name !== '')
    .sort(byOrder);
}

export function getProcess(): ProcessStep[] {
  return readCollection('process')
    .map(normaliseProcessStep)
    .filter((step) => step.published && step.title !== '')
    .sort((a, b) => {
      if (a.stepNumber !== b.stepNumber) return a.stepNumber - b.stepNumber;
      return byOrder(a, b);
    });
}

export function getTestimonials(): Testimonial[] {
  return readCollection('testimonials')
    .map(normaliseTestimonial)
    /* Proof needs something to show. Requiring a quote would drop
       screenshot-only testimonials, which are among the strongest. */
    .filter(
      (item) =>
        item.published &&
        (item.quote !== '' || item.screenshot !== '' || item.videoUrl !== '')
    )
    .sort(byOrder);
}

export function getFaq(): FaqItem[] {
  return readCollection('faq')
    .map(normaliseFaqItem)
    .filter((item) => item.question !== '' && item.answer !== '')
    .sort((a, b) => a.question.localeCompare(b.question));
}

export function getSiteData() {
  const settings = getSettings();
  return {
    settings,
    home: getHomeContent(settings),
    projects: getProjects(),
    services: getServices(),
    pricing: getPricing(),
    process: getProcess(),
    testimonials: getTestimonials(),
    faq: getFaq(),
  };
}
