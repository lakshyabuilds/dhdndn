/**
 * Content loader.
 *
 * Reads JSON written by Pages CMS into `content/` at BUILD time.
 *
 * Rules:
 *  - never throw; a missing file or bad field degrades to empty
 *  - never invent content
 *  - read synchronously in Server Components, so the export contains real HTML
 */

import fs from 'node:fs';
import path from 'node:path';

import type {
  AdditionalService,
  CaseStudy,
  Category,
  DesignSettings,
  Faq,
  Founder,
  HomeContent,
  Industry,
  NavLink,
  PipelineTool,
  PortfolioItem,
  PricingPlan,
  SectionSetting,
  Service,
  SiteSettings,
  SocialLink,
  Stat,
  Testimonial,
  WorkflowStep,
} from './types';

const ROOT = process.cwd();
const CONTENT = path.join(ROOT, 'content');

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
  Array.isArray(value) ? value.map((v) => clean(v)).filter(Boolean) : [];

const num = (value: unknown, fallback: number): number => {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const bool = (value: unknown, fallback: boolean): boolean =>
  typeof value === 'boolean' ? value : fallback;

const byOrder = <T extends { displayOrder: number; slug: string }>(a: T, b: T) =>
  a.displayOrder - b.displayOrder || a.slug.localeCompare(b.slug);

function readJson<T>(file: string, fallback: T): T {
  try {
    const full = path.join(CONTENT, file);
    if (!fs.existsSync(full)) return fallback;
    const raw = fs.readFileSync(full, 'utf8').trim();
    if (!raw) return fallback;
    return (JSON.parse(raw) ?? fallback) as T;
  } catch (error) {
    console.warn(`[content] could not read ${file}`, error);
    return fallback;
  }
}

function readCollection(folder: string): Dict[] {
  const dir = path.join(CONTENT, folder);
  try {
    if (!fs.existsSync(dir)) return [];
    return fs
      .readdirSync(dir)
      .filter((file) => file.endsWith('.json') && !file.startsWith('.'))
      .sort((a, b) => a.localeCompare(b))
      .map((file): Dict | null => {
        const data = readJson<unknown>(`${folder}/${file}`, {});
        if (!isDict(data)) return null;
        return { ...data, __slug: file.replace(/\.json$/, '') };
      })
      .filter((entry): entry is Dict => entry !== null);
  } catch (error) {
    console.warn(`[content] could not read ${folder}`, error);
    return [];
  }
}

/* --------------------------------------------------------------- settings */

const DEFAULT_DESIGN: DesignSettings = {
  accent: '#FFE135',
  accentBright: '#FFF078',
  accentDeep: '#D5A51D',
  onAccent: '#161205',
  background: '#000000',
  surface: '#0D0D0F',
  surfaceRaised: '#141214',
  border: '#292629',
  radiusCard: '1.5rem',
  radiusPanel: '2rem',
  radiusButton: '999px',
};

function normaliseNav(value: unknown): NavLink[] {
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

function normaliseSocial(value: unknown): SocialLink[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      const item = dict(entry);
      const label = clean(item.label);
      const href = clean(item.href);
      return label && href ? { label, href } : null;
    })
    .filter((entry): entry is SocialLink => entry !== null);
}

/**
 * The settings file is grouped into labelled sections in the CMS
 * (identity, hero, layout, results, contact, footer, design…), because 80
 * flat fields was unusable. That means the JSON is nested.
 *
 * This flattens it back to the flat shape the rest of the code already reads,
 * and re-applies the original key names. Both shapes work: a flat legacy file
 * passes through untouched, so a half-migrated content file cannot break the
 * build.
 */
const GROUP_KEYS: [string, Record<string, string>][] = [
  ['identity', {}],
  ['hero', {
    heading: 'heroHeading',
    paragraph: 'heroParagraph',
    primaryCtaLabel: 'heroCtaLabel',
    primaryCtaHref: 'heroCtaHref',
    collage: 'heroCollage',
    overlay: 'heroOverlay',
    secondaryCtaLabel: 'heroSecondaryCtaLabel',
    secondaryCtaHref: 'heroSecondaryCtaHref',
  }],
  ['layout', {}],
  ['results', {
    eyebrow: 'resultsEyebrow',
    highlight: 'resultsHighlight',
    caption: 'resultsCaption',
    quote: 'resultsQuote',
    attribution: 'resultsAttribution',
    policyEyebrow: 'resultsPolicyEyebrow',
    policyHeading: 'resultsPolicyHeading',
    policyBody: 'resultsPolicyBody',
    policyCtaLabel: 'resultsPolicyCtaLabel',
    proofSlots: 'resultsProofSlots',
  }],
  ['workflow', {
    videoUrl: 'workflowVideoUrl',
    poster: 'workflowPoster',
    soundLabel: 'workflowSoundLabel',
  }],
  ['contact', {
    heading: 'contactHeading',
    paragraph: 'contactParagraph',
    nameLabel: 'contactNameLabel',
    namePlaceholder: 'contactNamePlaceholder',
    emailLabel: 'contactEmailLabel',
    emailPlaceholder: 'contactEmailPlaceholder',
    messageLabel: 'contactMessageLabel',
    messagePlaceholder: 'contactMessagePlaceholder',
    submitLabel: 'contactSubmitLabel',
    successMessage: 'contactSuccessMessage',
    errorMessage: 'contactErrorMessage',
  }],
  ['contactDetails', {}],
  ['footer', { description: 'footerDescription' }],
];

function flattenSettings(raw: Dict): Dict {
  const flat: Dict = { ...raw };

  for (const [group, rename] of GROUP_KEYS) {
    const block = dict(raw[group]);
    for (const [key, value] of Object.entries(block)) {
      /* A group key starting with _ is CMS-only help text, not content. */
      if (key.startsWith('_')) continue;
      flat[rename[key] ?? key] = value;
    }
  }

  return flat;
}

function normaliseSettings(): SiteSettings {
  const raw = flattenSettings(readJson<Dict>('settings/site.json', {}));
  const design = dict(raw.design);

  return {
    siteName: clean(raw.siteName, 'Techiral') || 'Techiral',
    brandMark: clean(raw.brandMark),
    logo: clean(raw.logo),
    logoAlt: clean(raw.logoAlt) || clean(raw.siteName, 'Techiral'),
    favicon: clean(raw.favicon),
    description: clean(raw.description),
    siteUrl: clean(raw.siteUrl).replace(/\/$/, ''),
    seoTitle: clean(raw.seoTitle) || `${clean(raw.siteName, 'Techiral')} — AI Video Ad Agency`,
    seoDescription: clean(raw.seoDescription),
    ogImage: clean(raw.ogImage),

    heroHeading: clean(raw.heroHeading) || 'Cinematic AI ads built to convert.',
    heroParagraph: clean(raw.heroParagraph),
    heroCtaLabel: clean(raw.heroCtaLabel, 'Start a project') || 'Start a project',
    heroCtaHref: clean(raw.heroCtaHref, '#contact') || '#contact',
    heroSecondaryCtaLabel: clean(raw.heroSecondaryCtaLabel) || 'View our work',
    heroSecondaryCtaHref: clean(raw.heroSecondaryCtaHref) || '#work',
    heroCollage: strArray(raw.heroCollage),
    heroOverlay: Math.min(0.9, Math.max(0.2, num(raw.heroOverlay, 0.55))),

    portfolioColumns: clean(raw.portfolioColumns, '3') === '4' ? '4' : '3',
    /* Clamp to the range that keeps a sliver of the next card visible; below
       70 the cards get too small, above 88 the peeking affordance disappears. */
    portfolioCardWidth: Math.min(88, Math.max(70, num(raw.portfolioCardWidth, 80))),
    portfolioFeaturedFirst: bool(raw.portfolioFeaturedFirst, true),
    servicesColumns: clean(raw.servicesColumns, '3') === '2' ? '2' : '3',
    pricingLayout: clean(raw.pricingLayout, 'cards') === 'list' ? 'list' : 'cards',
    glowStrength: (() => {
      const value = clean(raw.glowStrength, 'subtle');
      return value === 'off' || value === 'strong' ? value : 'subtle';
    })(),
    tickerSpeed: Math.min(120, Math.max(12, num(raw.tickerSpeed, 42))),
    founderFocusX: num(raw.founderFocusX, 50),
    founderFocusY: num(raw.founderFocusY, 50),
    processVideoRatio: ratio(raw.processVideoRatio, '16:9'),

    resultsEyebrow: clean(raw.resultsEyebrow),
    resultsHeading: clean(raw.resultsHeading),
    resultsHighlight: clean(raw.resultsHighlight),
    mainStatValue: clean(raw.mainStatValue),
    mainStatLabel: clean(raw.mainStatLabel),
    resultsCaption: clean(raw.resultsCaption),
    resultsPolicyEyebrow: clean(raw.resultsPolicyEyebrow),
    resultsPolicyHeading: clean(raw.resultsPolicyHeading),
    resultsPolicyBody: clean(raw.resultsPolicyBody),
    resultsPolicyCtaLabel: clean(raw.resultsPolicyCtaLabel),
    resultsProofSlots: (Array.isArray(raw.resultsProofSlots) ? raw.resultsProofSlots : [])
      .map((entry) => {
        const item = dict(entry);
        const label = clean(item.label);
        const detail = clean(item.detail);
        return label && detail ? { label, detail } : null;
      })
      .filter((entry): entry is { label: string; detail: string } => entry !== null),
    resultsQuote: clean(raw.resultsQuote),
    resultsAttribution: clean(raw.resultsAttribution),

    workflowVideoUrl: clean(raw.workflowVideoUrl),
    workflowPoster: clean(raw.workflowPoster),
    workflowSoundLabel: clean(raw.workflowSoundLabel) || 'Sound on',

    contactHeading: clean(raw.contactHeading) || "Let's talk",
    contactParagraph: clean(raw.contactParagraph),
    contactNameLabel: clean(raw.contactNameLabel) || 'Name',
    contactNamePlaceholder: clean(raw.contactNamePlaceholder) || 'Your name',
    contactEmailLabel: clean(raw.contactEmailLabel) || 'Email',
    contactEmailPlaceholder: clean(raw.contactEmailPlaceholder) || 'you@brand.com',
    contactMessageLabel: clean(raw.contactMessageLabel) || 'Message',
    contactMessagePlaceholder:
      clean(raw.contactMessagePlaceholder) || 'Your product and what you need',
    contactSubmitLabel: clean(raw.contactSubmitLabel) || 'Send',
    contactSuccessMessage: clean(raw.contactSuccessMessage) || 'Message sent. Thank you.',
    contactErrorMessage: clean(raw.contactErrorMessage) || 'That did not send. Please try again.',

    email: clean(raw.email),
    phone: clean(raw.phone),
    whatsapp: clean(raw.whatsapp),
    location: clean(raw.location),

    footerDescription: clean(raw.footerDescription),
    copyright: clean(raw.copyright),

    navLinks: normaliseNav(raw.navLinks),
    socialLinks: normaliseSocial(raw.socialLinks),

    design: {
      accent: clean(design.accent) || DEFAULT_DESIGN.accent,
      accentBright: clean(design.accentBright) || DEFAULT_DESIGN.accentBright,
      accentDeep: clean(design.accentDeep) || DEFAULT_DESIGN.accentDeep,
      onAccent: clean(design.onAccent) || DEFAULT_DESIGN.onAccent,
      background: clean(design.background) || DEFAULT_DESIGN.background,
      surface: clean(design.surface) || DEFAULT_DESIGN.surface,
      surfaceRaised: clean(design.surfaceRaised) || DEFAULT_DESIGN.surfaceRaised,
      border: clean(design.border) || DEFAULT_DESIGN.border,
      radiusCard: clean(design.radiusCard) || DEFAULT_DESIGN.radiusCard,
      radiusPanel: clean(design.radiusPanel) || DEFAULT_DESIGN.radiusPanel,
      radiusButton: clean(design.radiusButton) || DEFAULT_DESIGN.radiusButton,
    },
  };
}

/* --------------------------------------------------------------- sections */

function normaliseSections(): SectionSetting[] {
  return readCollection('sections')
    .map((raw) => {
      const spacing = clean(raw.spacing, 'normal');
      return {
        key: clean(raw.__slug),
        label: clean(raw.label) || clean(raw.__slug),
        enabled: bool(raw.enabled, true),
        order: num(raw.order, 100),
        eyebrow: clean(raw.eyebrow),
        heading: clean(raw.heading),
        description: clean(raw.description),
        spacing: spacing === 'tight' ? 'tight' : spacing === 'loose' ? 'loose' : 'normal',
      } as SectionSetting;
    })
    .sort((a, b) => a.order - b.order || a.key.localeCompare(b.key));
}

/* ------------------------------------------------------------ collections */

function normaliseStats(value: unknown): Stat[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      const item = dict(entry);
      const v = clean(item.value);
      const label = clean(item.label);
      return v && label ? { value: v, label, accent: bool(item.accent, false) } : null;
    })
    .filter((entry): entry is Stat => entry !== null);
}

function normaliseCategory(raw: Dict): Category {
  return {
    slug: clean(raw.__slug),
    name: clean(raw.name),
    description: clean(raw.description),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

const RATIOS = ['16:9', '1:1', '4:5', '9:16', '3:4', 'auto'];

function ratio(value: unknown, fallback = '9:16'): string {
  const raw = clean(value, fallback);
  return RATIOS.includes(raw) ? raw : fallback;
}

function normalisePortfolio(raw: Dict): PortfolioItem {
  /* Legacy files carry a single `aspect`. Honour it as both ratios so nothing
     that already exists changes shape, then let the two new fields override. */
  const legacy = ratio(raw.aspect, '9:16');
  const posterRatio = ratio(raw.posterRatio ?? raw.aspect, legacy);
  const videoRatio = ratio(raw.videoRatio ?? raw.aspect, legacy);
  const fit = clean(raw.thumbnailFit, 'cover');
  const provider = clean(raw.provider, 'auto');
  const displayMode = clean(raw.displayMode, 'video');
  return {
    slug: clean(raw.__slug),
    title: clean(raw.title),
    client: clean(raw.client),
    category: clean(raw.category),
    summary: clean(raw.summary),
    thumbnail: clean(raw.thumbnail),
    poster: clean(raw.poster),
    videoUrl: clean(raw.videoUrl),
    duration: clean(raw.duration),
    posterRatio,
    videoRatio,
    thumbnailFit: fit === 'contain' ? 'contain' : 'cover',
    provider: provider === 'file' || provider === 'youtube' ? provider : 'auto',
    displayMode: displayMode === 'image' ? 'image' : 'video',
    badges: strArray(raw.badges),
    focusX: num(raw.focusX, 50),
    focusY: num(raw.focusY, 50),
    alt: clean(raw.alt) || clean(raw.title),
    featured: bool(raw.featured, false),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

function normaliseCaseStudy(raw: Dict): CaseStudy {
  return {
    slug: clean(raw.__slug),
    title: clean(raw.title),
    client: clean(raw.client),
    category: clean(raw.category),
    description: clean(raw.description),
    poster: clean(raw.poster),
    videoUrl: clean(raw.videoUrl),
    duration: clean(raw.duration),
    ratio: ratio(raw.ratio, '16:9'),
    brief: clean(raw.brief),
    challenge: clean(raw.challenge),
    made: clean(raw.made),
    result: clean(raw.result),
    conclusion: clean(raw.conclusion),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

function normaliseFounder(raw: Dict): Founder {
  return {
    slug: clean(raw.__slug),
    name: clean(raw.name),
    role: clean(raw.role),
    portrait: clean(raw.portrait),
    portraitMobile: clean(raw.portraitMobile),
    focusX: num(raw.focusX, 50),
    focusY: num(raw.focusY, 35),
    alt: clean(raw.alt) || clean(raw.name),
    quote: clean(raw.quote),
    instagram: clean(raw.instagram),
    linkedin: clean(raw.linkedin),
    stats: normaliseStats(raw.stats),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

function normaliseService(raw: Dict): Service {
  return {
    slug: clean(raw.__slug),
    title: clean(raw.title),
    description: clean(raw.description),
    bullets: strArray(raw.bullets),
    icon: clean(raw.icon),
    image: clean(raw.image),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

function normaliseAdditional(raw: Dict): AdditionalService {
  return {
    slug: clean(raw.__slug),
    label: clean(raw.label),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

function normaliseWorkflow(raw: Dict): WorkflowStep {
  return {
    slug: clean(raw.__slug),
    number: clean(raw.number),
    title: clean(raw.title),
    description: clean(raw.description),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

function normalisePricing(raw: Dict): PricingPlan {
  return {
    slug: clean(raw.__slug),
    tag: clean(raw.tag),
    name: clean(raw.name),
    price: clean(raw.price),
    previousPrice: clean(raw.previousPrice),
    currency: clean(raw.currency),
    note: clean(raw.note),
    features: strArray(raw.features),
    ctaLabel: clean(raw.ctaLabel) || 'Get started',
    ctaHref: clean(raw.ctaHref) || '#contact',
    featured: bool(raw.featured, false),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

function normaliseIndustry(raw: Dict): Industry {
  return {
    slug: clean(raw.__slug),
    title: clean(raw.title),
    description: clean(raw.description),
    icon: clean(raw.icon),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

function normaliseTool(raw: Dict): PipelineTool {
  return {
    slug: clean(raw.__slug),
    name: clean(raw.name),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

function normaliseTestimonial(raw: Dict): Testimonial {
  return {
    slug: clean(raw.__slug),
    quote: clean(raw.quote),
    name: clean(raw.name),
    company: clean(raw.company),
    platform: clean(raw.platform),
    category: clean(raw.category),
    logo: clean(raw.logo),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

function normaliseFaq(raw: Dict): Faq {
  return {
    slug: clean(raw.__slug),
    question: clean(raw.question),
    answer: clean(raw.answer),
    category: clean(raw.category),
    published: bool(raw.published, true),
    displayOrder: num(raw.displayOrder, 100),
  };
}

/* ----------------------------------------------------------------- readers */

export function getSettings(): SiteSettings {
  return normaliseSettings();
}

export function getSections(): SectionSetting[] {
  return normaliseSections();
}

export function getCategories(): Category[] {
  return readCollection('categories')
    .map(normaliseCategory)
    .filter((item) => item.published && item.name !== '')
    .sort(byOrder);
}

export function getPortfolio(): PortfolioItem[] {
  return readCollection('portfolio')
    .map(normalisePortfolio)
    .filter((item) => item.published && item.title !== '')
    .sort(byOrder);
}

export function getCaseStudies(): CaseStudy[] {
  return readCollection('case-studies')
    .map(normaliseCaseStudy)
    .filter((item) => item.published && item.title !== '')
    .sort(byOrder);
}

export function getFounders(): Founder[] {
  return readCollection('founders')
    .map(normaliseFounder)
    .filter((item) => item.published && item.name !== '')
    .sort(byOrder);
}

export function getServices(): Service[] {
  return readCollection('services')
    .map(normaliseService)
    .filter((item) => item.published && item.title !== '')
    .sort(byOrder);
}

export function getAdditionalServices(): AdditionalService[] {
  return readCollection('additional-services')
    .map(normaliseAdditional)
    .filter((item) => item.published && item.label !== '')
    .sort(byOrder);
}

export function getWorkflow(): WorkflowStep[] {
  return readCollection('workflow')
    .map(normaliseWorkflow)
    .filter((item) => item.published && item.title !== '')
    .sort(byOrder);
}

export function getPricing(): PricingPlan[] {
  return readCollection('pricing')
    .map(normalisePricing)
    .filter((item) => item.published && item.name !== '')
    .sort(byOrder);
}

export function getIndustries(): Industry[] {
  return readCollection('industries')
    .map(normaliseIndustry)
    .filter((item) => item.published && item.title !== '')
    .sort(byOrder);
}

export function getPipeline(): PipelineTool[] {
  return readCollection('pipeline')
    .map(normaliseTool)
    .filter((item) => item.published && item.name !== '')
    .sort(byOrder);
}

export function getTestimonials(): Testimonial[] {
  return readCollection('testimonials')
    .map(normaliseTestimonial)
    .filter((item) => item.published && item.quote !== '')
    .sort(byOrder);
}

export function getFaqs(): Faq[] {
  return readCollection('faqs')
    .map(normaliseFaq)
    .filter((item) => item.published && item.question !== '' && item.answer !== '')
    .sort(byOrder);
}

export function getResultsStats(): Stat[] {
  const raw = readJson<Dict>('settings/results.json', {});
  return normaliseStats(raw.stats);
}

/** Everything the page needs, resolved once. */
export function getSiteData(): HomeContent {
  return {
    settings: getSettings(),
    sections: getSections(),
    categories: getCategories(),
    portfolio: getPortfolio(),
    caseStudies: getCaseStudies(),
    founders: getFounders(),
    services: getServices(),
    additionalServices: getAdditionalServices(),
    workflow: getWorkflow(),
    pricing: getPricing(),
    industries: getIndustries(),
    pipeline: getPipeline(),
    testimonials: getTestimonials(),
    faqs: getFaqs(),
    resultsStats: getResultsStats(),
  };
}
