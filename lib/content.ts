/**
 * Content loader.
 *
 * Reads the JSON files that Pages CMS writes to `content/` at BUILD TIME and
 * normalises them into the typed structures in lib/types.ts.
 *
 * Design rules:
 *  - Never throw. A missing file, an empty folder or a malformed field must
 *    degrade gracefully instead of breaking the build or the page.
 *  - Never invent content. Unknown strings stay empty; the UI has explicit
 *    empty states for every collection.
 *  - Everything is read synchronously with `node:fs` inside Server Components,
 *    so the static export contains real HTML with no runtime data fetching.
 */

import fs from 'node:fs';
import path from 'node:path';

import type {
  AdditionalPrice,
  BeforeAfter,
  BeforeAfterSection,
  CampaignResult,
  FaqItem,
  FaqSection,
  FinalCta,
  Founder,
  HomeContent,
  Hero,
  HeroStripItem,
  SectionMeta,
  ProblemCost,
  ProblemSection,
  AudienceSection,

  PricingPackage,
  PricingSection,
  ProcessSection,
  ProcessStep,
  PerceivedValue,
  Project,
  SectionKey,
  SectionVisibility,
  Service,
  ServicesSection,
  Showreel,
  Site,
  SiteSettings,
  NavLink,
  SocialLink,
  Testimonial,
  TestimonialsSection,
  ValueProof,
  WhyTechiral,
  WorkSection,
} from './types';

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, 'content');

/* ------------------------------------------------------------------ helpers */

type Dict = Record<string, unknown>;

const isDict = (value: unknown): value is Dict =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function readJson<T = unknown>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf8').trim();
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return (parsed ?? fallback) as T;
  } catch (error) {
    console.warn(`[content] Could not read ${path.relative(ROOT, filePath)}:`, error);
    return fallback;
  }
}

/** Read every *.json file in a folder, sorted deterministically by filename. */
function readCollection(folder: string): Dict[] {
  const dir = path.join(CONTENT_DIR, folder);
  try {
    if (!fs.existsSync(dir)) return [];
    return fs
      .readdirSync(dir)
      .filter((file) => file.endsWith('.json') && !file.startsWith('.'))
      .sort((a, b) => a.localeCompare(b))
      .map((file) => {
        const data = readJson<unknown>(path.join(dir, file), {});
        if (!isDict(data)) {
          console.warn(`[content] ${folder}/${file} is not a JSON object — skipped.`);
          return null;
        }
        return { ...data, __slug: file.replace(/\.json$/, '') } as Dict;
      })
      .filter((entry): entry is Dict => entry !== null);
  } catch (error) {
    console.warn(`[content] Could not read folder ${folder}:`, error);
    return [];
  }
}

const str = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : typeof value === 'number' ? String(value) : fallback;

const strArray = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.map((entry) => str(entry).trim()).filter(Boolean)
    : [];

const num = (value: unknown, fallback: number): number => {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const numOrNull = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const bool = (value: unknown, fallback: boolean): boolean =>
  typeof value === 'boolean' ? value : fallback;

const dict = (value: unknown): Dict => (isDict(value) ? value : {});

const byOrder = <T extends { displayOrder: number; slug: string }>(a: T, b: T) =>
  a.displayOrder - b.displayOrder || a.slug.localeCompare(b.slug);

const SECTION_KEYS: SectionKey[] = [
  'hero',
  'showreel',
  'work',
  'results',
  'problem',
  'audience',
  'services',
  'beforeAfter',
  'process',
  'whyTechiral',
  'pricing',
  'perceivedValue',
  'founder',
  'testimonials',
  'faq',
  'inquiry',
  'finalCta',
];

/* ----------------------------------------------------------------- settings */

function normaliseSocialLinks(value: unknown): SocialLink[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      const item = dict(entry);
      const label = str(item.label).trim();
      const url = str(item.url).trim();
      return label && url ? { label, url } : null;
    })
    .filter((entry): entry is SocialLink => entry !== null);
}

function normaliseNavLinks(value: unknown): NavLink[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      const item = dict(entry);
      const label = str(item.label).trim();
      const href = str(item.href).trim();
      return label && href ? { label, href } : null;
    })
    .filter((entry): entry is NavLink => entry !== null);
}

function normaliseSettings(raw: Dict): SiteSettings {
  return {
    brandName: str(raw.brandName, 'Techiral').trim() || 'Techiral',
    tagline: str(raw.tagline).trim(),
    logo: str(raw.logo).trim(),
    logoMobile: str(raw.logoMobile).trim(),
    logoAlt: str(raw.logoAlt).trim() || str(raw.brandName, 'Techiral'),
    favicon: str(raw.favicon).trim(),
    heroHeadline: str(raw.heroHeadline).trim(),
    heroSupportingText: str(raw.heroSupportingText).trim(),
    heroBackgroundPoster: str(raw.heroBackgroundPoster).trim(),
    heroBackgroundPosterMobile: str(raw.heroBackgroundPosterMobile).trim(),
    heroVideoUrl: str(raw.heroVideoUrl).trim(),
    heroButtonText: str(raw.heroButtonText, 'Start a Project').trim() || 'Start a Project',
    heroButtonDestination: str(raw.heroButtonDestination, '#inquiry').trim() || '#inquiry',
    showreelUrl: str(raw.showreelUrl).trim(),
    showreelThumbnail: str(raw.showreelThumbnail).trim(),
    aboutHeading: str(raw.aboutHeading).trim(),
    aboutDescription: str(raw.aboutDescription).trim(),
    founderName: str(raw.founderName).trim(),
    founderPhotograph: str(raw.founderPhotograph).trim(),
    founderBiography: str(raw.founderBiography).trim(),
    footerDescription: str(raw.footerDescription).trim(),
    whatsappNumber: str(raw.whatsappNumber).trim(),
    emailAddress: str(raw.emailAddress).trim(),
    instagramUrl: str(raw.instagramUrl).trim(),
    youtubeUrl: str(raw.youtubeUrl).trim(),
    otherSocialLinks: normaliseSocialLinks(raw.otherSocialLinks),
    navLinks: normaliseNavLinks(raw.navLinks),
    seoTitle: str(raw.seoTitle).trim() || `${str(raw.brandName, 'Techiral')} — AI Commercial Production Studio`,
    seoDescription: str(raw.seoDescription).trim(),
    ogImage: str(raw.ogImage).trim(),
    siteUrl: str(raw.siteUrl).trim(),
  };
}

/* --------------------------------------------------------------------- home */

function normaliseStats(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      const item = dict(entry);
      const statValue = str(item.value).trim();
      const label = str(item.label).trim();
      return statValue && label ? { value: statValue, label } : null;
    })
    .filter((entry): entry is { value: string; label: string } => entry !== null);
}

function normaliseMetaPairs(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      const item = dict(entry);
      const label = str(item.label).trim();
      const val = str(item.value).trim();
      return label && val ? { label, value: val } : null;
    })
    .filter((entry): entry is { label: string; value: string } => entry !== null);
}

function normaliseCta(value: unknown, labelFallback = ''): {
  label: string;
  href: string;
  enabled: boolean;
} {
  const item = dict(value);
  return {
    label: str(item.label, labelFallback).trim(),
    href: str(item.href).trim(),
    enabled: bool(item.enabled, true),
  };
}

function normaliseBeforeAfterItem(value: unknown): BeforeAfter | null {
  const item = dict(value);
  const image = str(item.image).trim();
  const videoUrl = str(item.videoUrl).trim();
  const thumbnail = str(item.thumbnail).trim();
  const description = str(item.description).trim();
  const label = str(item.label).trim();

  // A comparison needs something to show. Skip rows the editor left blank.
  if (!image && !videoUrl && !thumbnail) return null;

  return {
    image,
    imageAlt: str(item.imageAlt).trim() || label || 'Before and after comparison',
    videoUrl,
    thumbnail,
    label,
    description,
    aspectRatio: str(item.aspectRatio, '16:9').trim() || '16:9',
  };
}

function normaliseHome(raw: Dict): HomeContent {
  const hero = dict(raw.hero);
  const showreel = dict(raw.showreel);
  const work = dict(raw.work);
  const results = dict(raw.results);
  const problem = dict(raw.problem);
  const audience = dict(raw.audience);
  const services = dict(raw.services);
  const beforeAfter = dict(raw.beforeAfter);
  const process = dict(raw.process);
  const why = dict(raw.whyTechiral);
  const pricing = dict(raw.pricing);
  const founder = dict(raw.founder);
  const testimonials = dict(raw.testimonials);
  const faq = dict(raw.faq);
  const inquiry = dict(raw.inquiry);
  const perceivedValue = dict(raw.perceivedValue);
  const finalCta = dict(raw.finalCta);
  const visibility = dict(raw.visibility);

  const visibilityMap = SECTION_KEYS.reduce((acc, key) => {
    acc[key] = bool(visibility[key], true);
    return acc;
  }, {} as SectionVisibility);

  // Custom ordering is optional: only keys that are real sections are kept.
  const orderRaw = Array.isArray(raw.order) ? raw.order : [];
  const order = orderRaw
    .map((entry) => str(entry).trim())
    .filter((entry): entry is SectionKey => (SECTION_KEYS as string[]).includes(entry));
  const orderedSections = [
    ...new Set(order),
    ...SECTION_KEYS.filter((key) => !order.includes(key)),
  ];

  const heroData: Hero = {
    eyebrow: str(hero.eyebrow).trim(),
    headline: str(hero.headline).trim(),
    subheadline: str(hero.subheadline).trim(),
    supportLine: str(hero.supportLine).trim(),
    poster: str(hero.poster).trim(),
    videoUrl: str(hero.videoUrl).trim(),
    mediaMode: str(hero.mediaMode, 'video').trim() === 'image' ? 'image' : 'video',
    autoplayPreview: bool(hero.autoplayPreview, false),
    primaryCta: normaliseCta(hero.primaryCta, 'Start a Project'),
    secondaryCta: normaliseCta(hero.secondaryCta, 'Explore the Work'),
    trustLine: str(hero.trustLine).trim(),
    assurances: strArray(hero.assurances),
    backgroundMotion: normaliseMotion(hero.backgroundMotion),
    backgroundLoop: str(hero.backgroundLoop).trim(),
    strip: normaliseStrip(hero.strip),
    hook: str(hero.hook).trim(),
    stats: normaliseStats(hero.stats),
  };

  const showreelData: Showreel = {
    eyebrow: str(showreel.eyebrow).trim(),
    heading: str(showreel.heading).trim(),
    description: str(showreel.description).trim(),
    videoUrl: str(showreel.videoUrl).trim(),
    thumbnail: str(showreel.thumbnail).trim(),
    thumbnailMobile: str(showreel.thumbnailMobile).trim(),
    caption: str(showreel.caption).trim(),
    meta: normaliseMetaPairs(showreel.meta),
  };

  const workData: WorkSection = {
    eyebrow: str(work.eyebrow).trim(),
    heading: str(work.heading).trim(),
    description: str(work.description).trim(),
    ctaLabel: str(work.ctaLabel).trim(),
    ctaHref: str(work.ctaHref).trim(),
    emptyTitle: str(work.emptyTitle).trim(),
    emptyDescription: str(work.emptyDescription).trim(),
    allLabel: str(work.allLabel, 'All').trim() || 'All',
    shortFormLabel: str(work.shortFormLabel, 'Short form').trim() || 'Short form',
    shortFormDescription: str(work.shortFormDescription).trim(),
    longFormLabel: str(work.longFormLabel, 'Long form').trim() || 'Long form',
    longFormDescription: str(work.longFormDescription).trim(),
    scrollHint: str(work.scrollHint, 'Swipe to browse').trim() || 'Swipe to browse',
  };

  const servicesData: ServicesSection = {
    eyebrow: str(services.eyebrow).trim(),
    heading: str(services.heading).trim(),
    description: str(services.description).trim(),
    itemCtaLabel: str(services.itemCtaLabel).trim(),
  };

  const beforeAfterData: BeforeAfterSection = {
    eyebrow: str(beforeAfter.eyebrow).trim(),
    heading: str(beforeAfter.heading).trim(),
    description: str(beforeAfter.description).trim(),
    originalLabel: str(beforeAfter.originalLabel, 'Original').trim() || 'Original',
    finalLabel: str(beforeAfter.finalLabel, 'Commercial').trim() || 'Commercial',
    originalCaption: str(beforeAfter.originalCaption).trim(),
    finalCaption: str(beforeAfter.finalCaption).trim(),
    items: Array.isArray(beforeAfter.items)
      ? beforeAfter.items
          .map(normaliseBeforeAfterItem)
          .filter((entry): entry is BeforeAfter => entry !== null)
      : [],
  };

  const processData: ProcessSection = {
    eyebrow: str(process.eyebrow).trim(),
    heading: str(process.heading).trim(),
    description: str(process.description).trim(),
    ctaLabel: str(process.ctaLabel).trim(),
    ctaHref: str(process.ctaHref).trim(),
  };

  const whyData: WhyTechiral = {
    eyebrow: str(why.eyebrow).trim(),
    heading: str(why.heading).trim(),
    description: str(why.description).trim(),
    image: str(why.image).trim(),
    claim: str(why.claim).trim(),
    points: Array.isArray(why.points)
      ? why.points
          .map((entry) => {
            const item = dict(entry);
            const title = str(item.title).trim();
            if (!title) return null;
            return {
              icon: str(item.icon, 'sparkles').trim() || 'sparkles',
              title,
              description: str(item.description).trim(),
            };
          })
          .filter(
            (entry): entry is { icon: string; title: string; description: string } =>
              entry !== null
          )
      : [],
  };

  const pricingData: PricingSection = {
    eyebrow: str(pricing.eyebrow).trim(),
    heading: str(pricing.heading).trim(),
    description: str(pricing.description).trim(),
    note: str(pricing.note).trim(),
    emptyCta: {
      label: str(dict(pricing.emptyCta).label, 'Request a Quote').trim() || 'Request a Quote',
      href: str(dict(pricing.emptyCta).href).trim(),
    },
    customCtaLabel: str(pricing.customCtaLabel, 'Request a Quote').trim() || 'Request a Quote',
    disclaimer: str(pricing.disclaimer).trim(),
  };

  const founderData: Founder = {
    eyebrow: str(founder.eyebrow).trim(),
    heading: str(founder.heading).trim(),
    description: str(founder.description).trim(),
    name: str(founder.name).trim(),
    role: str(founder.role).trim(),
    photograph: str(founder.photograph).trim(),
    biography: str(founder.biography).trim(),
    signatureQuote: str(founder.signatureQuote).trim(),
    stats: normaliseStats(founder.stats),
    links: normaliseSocialLinks(founder.links),
  };

  const testimonialsData: TestimonialsSection = {
    eyebrow: str(testimonials.eyebrow).trim(),
    heading: str(testimonials.heading).trim(),
    description: str(testimonials.description).trim(),
    emptyBehavior: 'hide',
  };

  const faqData: FaqSection = {
    eyebrow: str(faq.eyebrow).trim(),
    heading: str(faq.heading).trim(),
    description: str(faq.description).trim(),
    contactPrompt: str(faq.contactPrompt).trim(),
  };

  const perceivedValueData: PerceivedValue = {
    eyebrow: str(perceivedValue.eyebrow, 'What you are buying').trim() || 'What you are buying',
    heading: str(perceivedValue.heading).trim(),
    description: str(perceivedValue.description).trim(),
    proofs: Array.isArray(perceivedValue.proofs)
      ? perceivedValue.proofs
          .map((entry) => {
            const item = dict(entry);
            const label = str(item.label).trim();
            const value = str(item.value).trim();
            if (!label && !value) return null;
            return { label, value, detail: str(item.detail).trim() };
          })
          .filter((entry): entry is ValueProof => entry !== null)
      : [],
    closingLine: str(perceivedValue.closingLine).trim(),
  };

  const problemData: ProblemSection = {
    eyebrow: str(problem.eyebrow).trim(),
    heading: str(problem.heading).trim(),
    description: str(problem.description).trim(),
    body: str(problem.body).trim(),
    closingLine: str(problem.closingLine).trim(),
    costs: normaliseCosts(problem.costs),
    footnote: str(problem.footnote).trim(),
    ctaLabel: str(problem.ctaLabel).trim(),
    ctaHref: str(problem.ctaHref).trim(),
  };

  const audienceData: AudienceSection = {
    eyebrow: str(audience.eyebrow).trim(),
    heading: str(audience.heading).trim(),
    description: str(audience.description).trim(),
    items: Array.isArray(audience.items)
      ? audience.items
          .map((entry) => {
            const item = dict(entry);
            return {
              title: str(item.title).trim(),
              detail: str(item.detail).trim(),
              icon: str(item.icon, 'sparkles').trim() || 'sparkles',
            };
          })
          .filter((item) => item.title !== '')
      : [],
  };

  const resultsData: SectionMeta = {
    eyebrow: str(results.eyebrow).trim(),
    heading: str(results.heading).trim(),
    description: str(results.description).trim(),
    subheading: str(results.subheading).trim(),
  };

  const finalCtaData: FinalCta = {
    eyebrow: str(finalCta.eyebrow).trim(),
    heading: str(finalCta.heading).trim(),
    description: str(finalCta.description).trim(),
    whatsappLabel: str(finalCta.whatsappLabel, 'WhatsApp').trim() || 'WhatsApp',
    emailLabel: str(finalCta.emailLabel, 'Email').trim() || 'Email',
    note: str(finalCta.note).trim(),
    backgroundImage: str(finalCta.backgroundImage).trim(),
  };

  return {
    visibility: visibilityMap,
    order: orderedSections,
    hero: heroData,
    showreel: showreelData,
    work: workData,
    results: resultsData,
    problem: problemData,
    audience: audienceData,
    services: servicesData,
    beforeAfter: beforeAfterData,
    process: processData,
    whyTechiral: whyData,
    pricing: pricingData,
    perceivedValue: perceivedValueData,
    founder: founderData,
    testimonials: testimonialsData,
    faq: faqData,
    inquiry: {
      eyebrow: str(inquiry.eyebrow).trim(),
      heading: str(inquiry.heading).trim(),
      description: str(inquiry.description).trim(),
    },
    finalCta: finalCtaData,
  };
}

/* --------------------------------------------------------------- collections */

function normaliseProject(raw: Dict): Project {
  const credits = strArray(raw.credits);
  const results = Array.isArray(raw.campaignResults)
    ? raw.campaignResults
        .map((entry): CampaignResult | null => {
          const item = dict(entry);
          const value = str(item.value).trim();
          const metric = str(item.metric).trim();
          if (!value && !metric) return null;
          return {
            value,
            metric,
            tone: str(item.tone, 'neutral').trim() || 'neutral',
          };
        })
        .filter((entry): entry is CampaignResult => entry !== null)
    : [];

  return {
    slug: str(raw.__slug),
    title: str(raw.title).trim(),
    description: str(raw.description).trim(),
    category: str(raw.category).trim(),
    youtubeUrl: str(raw.youtubeUrl).trim(),
    thumbnail: str(raw.thumbnail).trim(),
    aspectRatio: str(raw.aspectRatio, '16:9').trim() || '16:9',
    duration: str(raw.duration).trim(),
    projectType: str(raw.projectType).trim(),
    client: str(raw.client).trim(),
    year: str(raw.year).trim(),
    featured: bool(raw.featured, false),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
    credits,
    campaignResults: results,
    brief: str(raw.brief).trim(),
    challenge: str(raw.challenge).trim(),
    made: str(raw.made).trim(),
    result: str(raw.result).trim(),
  };
}

function normaliseService(raw: Dict): Service {
  return {
    slug: str(raw.__slug),
    title: str(raw.title).trim(),
    description: str(raw.description).trim(),
    outcome: str(raw.outcome).trim(),
    image: str(raw.image).trim(),
    imageAlt: str(raw.imageAlt).trim(),
    videoUrl: str(raw.videoUrl).trim(),
    formats: strArray(raw.formats),
    deliverables: strArray(raw.deliverables),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

function normaliseAdditionalPrices(value: unknown): AdditionalPrice[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      const item = dict(entry);
      const currency = str(item.currency).trim();
      return { currency, amount: numOrNull(item.amount) };
    })
    .filter((entry) => entry.currency !== '' || entry.amount !== null);
}

function normalisePricing(raw: Dict): PricingPackage {
  const price = dict(raw.price);
  return {
    slug: str(raw.__slug),
    name: str(raw.name).trim(),
    description: str(raw.description).trim(),
    price: {
      currency: str(price.currency, 'INR').trim() || 'INR',
      amount: numOrNull(price.amount),
    },
    additionalPrices: normaliseAdditionalPrices(raw.additionalPrices),
    unit: str(raw.unit).trim(),
    requestQuote: bool(raw.requestQuote, false),
    deliverables: strArray(raw.deliverables),
    ctaLabel: str(raw.ctaLabel).trim(),
    ctaHref: str(raw.ctaHref).trim(),
    highlighted: bool(raw.highlighted, false),
    badge: str(raw.badge).trim(),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

function normaliseProcessStep(raw: Dict): ProcessStep {
  return {
    slug: str(raw.__slug),
    title: str(raw.title).trim(),
    description: str(raw.description).trim(),
    stepNumber: num(raw.stepNumber, 0),
    image: str(raw.image).trim(),
    detail: str(raw.detail).trim(),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

function normaliseTestimonial(raw: Dict): Testimonial {
  return {
    slug: str(raw.__slug),
    name: str(raw.name).trim(),
    designation: str(raw.designation).trim(),
    company: str(raw.company).trim(),
    quote: str(raw.quote).trim(),
    photo: str(raw.photo).trim(),
    project: str(raw.project).trim(),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
    format: normaliseTestimonialFormat(raw.format),
    screenshot: str(raw.screenshot).trim(),
    screenshotCaption: str(raw.screenshotCaption).trim(),
    videoUrl: str(raw.videoUrl).trim(),
  };
}

function normaliseCosts(value: unknown): ProblemCost[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      const dict = (entry ?? {}) as Dict;
      return {
        label: str(dict.label).trim(),
        detail: str(dict.detail).trim(),
        figure: str(dict.figure).trim(),
      };
    })
    .filter((cost) => cost.label !== '' || cost.detail !== '');
}

function normaliseMotion(value: unknown): 'still' | 'loop' | 'auto' {
  const raw = str(value).trim().toLowerCase();
  if (raw === 'still' || raw === 'loop') return raw;
  return 'auto';
}

function normaliseTestimonialFormat(value: unknown): 'text' | 'screenshot' | 'video' {
  const raw = str(value).trim().toLowerCase();
  if (raw === 'screenshot' || raw === 'video') return raw;
  return 'text';
}

/**
 * Hero work strip. Only items with a real image survive — a strip of empty
 * frames would be worse than no strip, because it advertises missing work.
 */
function normaliseStrip(value: unknown): HeroStripItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      const dict = (item ?? {}) as Dict;
      return {
        image: str(dict.image).trim(),
        label: str(dict.label).trim(),
        href: str(dict.href).trim() || '#work',
      };
    })
    .filter((item) => item.image !== '');
}

function normaliseFaq(raw: Dict): FaqItem {
  return {
    slug: str(raw.__slug),
    question: str(raw.question).trim(),
    answer: str(raw.answer).trim(),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

/* ------------------------------------------------------------------ readers */

export function getSettings(): SiteSettings {
  return normaliseSettings(readJson<Dict>(path.join(CONTENT_DIR, 'site.json'), {}));
}

export function getHomeContent(): HomeContent {
  return normaliseHome(readJson<Dict>(path.join(CONTENT_DIR, 'home.json'), {}));
}

/** Published projects, sorted by display order. Unpublished entries never leave the build. */
export function getProjects(): Project[] {
  return readCollection('projects')
    .map(normaliseProject)
    .filter((project) => project.published && project.title !== '')
    .sort(byOrder);
}

export function getFeaturedProjects(): Project[] {
  return getProjects().filter((project) => project.featured);
}

export function getServices(): Service[] {
  return readCollection('services')
    .map(normaliseService)
    .filter((service) => service.published && service.title !== '')
    .sort(byOrder);
}

export function getPricing(): PricingPackage[] {
  return readCollection('pricing')
    .map(normalisePricing)
    .filter((pkg) => pkg.published && pkg.name !== '')
    .sort(byOrder);
}

export function getProcess(): ProcessStep[] {
  return readCollection('process')
    .map(normaliseProcessStep)
    .filter((step) => step.published && step.title !== '')
    .sort((a, b) => {
      // Explicit step numbers win; display order breaks ties.
      if (a.stepNumber !== b.stepNumber) return a.stepNumber - b.stepNumber;
      return byOrder(a, b);
    });
}

export function getTestimonials(): Testimonial[] {
  return readCollection('testimonials')
    .map(normaliseTestimonial)
    // A testimonial needs *something* to show: a quote, a screenshot, or a
    // video. Requiring a quote would silently drop screenshot-only proof,
    // which is one of the strongest formats. See notes/14.
    .filter(
      (item) =>
        item.published &&
        (item.quote !== '' || item.screenshot !== '' || item.videoUrl !== '')
    )
    .sort(byOrder);
}

export function getFaq(): FaqItem[] {
  return readCollection('faq')
    .map(normaliseFaq)
    .filter((item) => item.published && item.question !== '' && item.answer !== '')
    .sort(byOrder);
}

/** Everything a page needs, resolved once per render. */
export function getSiteData(): Site {
  return {
    settings: getSettings(),
    home: getHomeContent(),
    projects: getProjects(),
    services: getServices(),
    pricing: getPricing(),
    process: getProcess(),
    testimonials: getTestimonials(),
    faq: getFaq(),
  };
}
