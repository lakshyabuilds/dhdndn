/**
 * Content model — one source of truth for every JSON file edited in Pages CMS.
 *
 * All fields are optional-tolerant: the site is built so that missing keys never
 * crash a render. `unknown` boundaries live in lib/content.ts, which normalises
 * raw JSON into the typed structures below.
 */

/* ------------------------------------------------------------------ settings */

export interface NavLink {
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  url: string;
}

export interface Stat {
  value: string;
  label: string;
}

export interface Logo {
  desktop: string;
  mobile: string;
  alt: string;
}

export interface Seo {
  title: string;
  description: string;
  ogImage: string;
  ogImageAlt: string;
  siteUrl: string;
  twitterHandle: string;
  keywords: string[];
}

/**
 * content/site.json — the "Website Settings" section of the CMS.
 * Flat on purpose: it mirrors the editor's field list one-to-one.
 */
export interface SiteSettings {
  brandName: string;
  tagline: string;
  logo: string;
  logoMobile: string;
  logoAlt: string;
  favicon: string;
  heroHeadline: string;
  heroSupportingText: string;
  heroBackgroundPoster: string;
  /** Optional lighter poster for phones — keeps the first screen small. */
  heroBackgroundPosterMobile: string;
  heroVideoUrl: string;
  heroButtonText: string;
  heroButtonDestination: string;
  showreelUrl: string;
  showreelThumbnail: string;
  aboutHeading: string;
  aboutDescription: string;
  founderName: string;
  founderPhotograph: string;
  founderBiography: string;
  footerDescription: string;
  whatsappNumber: string;
  emailAddress: string;
  instagramUrl: string;
  youtubeUrl: string;
  otherSocialLinks: SocialLink[];
  navLinks: NavLink[];
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
  /** Public site origin, e.g. https://techiral.com — enables absolute OG URLs. */
  siteUrl: string;
}

/* --------------------------------------------------------------------- home */

export interface SectionMeta {
  eyebrow?: string;
  heading?: string;
  description?: string;
  /** A short second line, rendered as an accent pill where supported. */
  subheading?: string;
}

export interface Hero {
  eyebrow: string;
  headline: string;
  subheadline: string;
  supportLine: string;
  poster: string;
  videoUrl: string;
  /** "video" = lazy YouTube poster -> player, "image" = cinema still only */
  mediaMode: 'video' | 'image';
  autoplayPreview: boolean;
  primaryCta: { label: string; href: string; enabled: boolean };
  secondaryCta: { label: string; href: string; enabled: boolean };
  /** Micro-copy under the buttons. Highest-leverage conversion copy on the page. */
  trustLine: string;
  /** Short risk-reversal / promise chips, e.g. "Fixed quote", "No retainer". */
  assurances: string[];
  /**
   * How the hero backdrop moves.
   *  'still' — the poster with the slow push-in only (cheapest).
   *  'loop'  — always attach the loop once buffered.
   *  'auto'  — attach the loop only when the network and device say it is free.
   */
  backgroundMotion: 'still' | 'loop' | 'auto';
  /** Optional muted loop (MP4/WebM). Never blocks first paint. */
  backgroundLoop: string;
  /** Small stills of real work shown in the first screen. */
  strip: HeroStripItem[];
  /** Replace the default headline hook. */
  hook: string;
  stats: Stat[];
}

export interface ProblemCost {
  label: string;
  detail: string;
  /** Optional headline figure, e.g. "6–10×" or "3 months". */
  figure: string;
}

export interface ProblemSection extends SectionMeta {
  body: string;
  closingLine: string;
  costs: ProblemCost[];
  footnote: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface HeroStripItem {
  image: string;
  label: string;
  /** Where clicking the still goes. Defaults to the work section. */
  href: string;
}

/** A business result attached to a project. Never auto-generated. */
export interface ResultMetric {
  value: string;
  metric: string;
  note: string;
}

export interface Showreel {
  eyebrow: string;
  heading: string;
  description: string;
  videoUrl: string;
  thumbnail: string;
  thumbnailMobile: string;
  caption: string;
  meta: { label: string; value: string }[];
}

export interface WorkSection extends SectionMeta {
  ctaLabel: string;
  ctaHref: string;
  emptyTitle: string;
  emptyDescription: string;
  /** "All" filter label */
  allLabel: string;
  /** Short-form rail heading */
  shortFormLabel: string;
  shortFormDescription: string;
  /** Long-form stack heading */
  longFormLabel: string;
  longFormDescription: string;
  /** Rail hint shown under the horizontal scroll */
  scrollHint: string;
}

/**
 * A single reason to choose the studio, shown in the perceived-value grid.
 * Stored so the editor controls the proof, not the code.
 */
export interface ValueProof {
  label: string;
  value: string;
  detail: string;
}

export interface AudienceItem {
  title: string;
  detail: string;
  /** Lucide icon name, resolved by the component. Unknown values fall back. */
  icon: string;
}

export interface AudienceSection extends SectionMeta {
  items: AudienceItem[];
}

export interface PerceivedValue {
  eyebrow: string;
  heading: string;
  description: string;
  proofs: ValueProof[];
  closingLine: string;
}

export interface ServicesSection extends SectionMeta {
  itemCtaLabel: string;
}

export interface BeforeAfter {
  image: string;
  imageAlt: string;
  videoUrl: string;
  thumbnail: string;
  label: string;
  description: string;
  aspectRatio: string;
}

export interface BeforeAfterSection extends SectionMeta {
  originalLabel: string;
  finalLabel: string;
  originalCaption: string;
  finalCaption: string;
  items: BeforeAfter[];
}

export interface ProcessSection extends SectionMeta {
  ctaLabel: string;
  ctaHref: string;
}

export interface WhyTechiral {
  eyebrow: string;
  heading: string;
  description: string;
  image: string;
  claim: string;
  points: { icon: string; title: string; description: string }[];
}

export interface PricingSection extends SectionMeta {
  note: string;
  emptyCta: { label: string; href: string };
  customCtaLabel: string;
  disclaimer: string;
}

export interface Founder {
  eyebrow: string;
  heading: string;
  description: string;
  name: string;
  role: string;
  photograph: string;
  biography: string;
  signatureQuote: string;
  /** Real figures only. Shown under the quote as a 2x2 grid. */
  stats: Stat[];
  links: SocialLink[];
}

export interface TestimonialsSection extends SectionMeta {
  emptyBehavior: 'hide';
}

export interface FaqSection extends SectionMeta {
  contactPrompt: string;
}

export interface FinalCta {
  eyebrow: string;
  heading: string;
  description: string;
  whatsappLabel: string;
  emailLabel: string;
  note: string;
  backgroundImage: string;
}

export interface SectionVisibility {
  hero: boolean;
  showreel: boolean;
  work: boolean;
  results: boolean;
  problem: boolean;
  audience: boolean;
  services: boolean;
  beforeAfter: boolean;
  process: boolean;
  whyTechiral: boolean;
  pricing: boolean;
  perceivedValue: boolean;
  founder: boolean;
  testimonials: boolean;
  faq: boolean;
  inquiry: boolean;
  finalCta: boolean;
}

export type SectionKey = keyof SectionVisibility;

export interface HomeContent {
  visibility: SectionVisibility;
  order: SectionKey[];
  hero: Hero;
  showreel: Showreel;
  work: WorkSection;
  results: SectionMeta;
  problem: ProblemSection;
  audience: AudienceSection;
  services: ServicesSection;
  beforeAfter: BeforeAfterSection;
  process: ProcessSection;
  whyTechiral: WhyTechiral;
  pricing: PricingSection;
  perceivedValue: PerceivedValue;
  founder: Founder;
  testimonials: TestimonialsSection;
  faq: FaqSection;
  inquiry: SectionMeta;
  finalCta: FinalCta;
}

/* --------------------------------------------------------------- collections */

export const PROJECT_CATEGORIES = [
  'AI UGC',
  'Cinematic Commercials',
  'Product Films',
  'AI Character Commercials',
  '3D and Animation',
  'Motion Design',
  'Story-Based Commercials',
] as const;

export const ASPECT_RATIOS = ['9:16', '16:9', '1:1', '4:5'] as const;

export const OUTCOME_TONES = ['neutral', 'positive'] as const;

export interface CampaignResult {
  value: string;
  metric: string;
  tone?: string;
}

export interface Project {
  /** File stem, used for stable React keys. */
  slug: string;
  title: string;
  description: string;
  category: string;
  youtubeUrl: string;
  thumbnail: string;
  aspectRatio: string;
  /** Human-readable duration, e.g. "0:32" — never auto-generated. */
  duration: string;
  projectType: string;
  client: string;
  year: string;
  featured: boolean;
  published: boolean;
  displayOrder: number;
  credits: string[];
  campaignResults: CampaignResult[];
  /** Case-study fields. Any left empty is simply omitted from the modal. */
  brief: string;
  challenge: string;
  made: string;
  result: string;
}

/** Alias kept for readability in the new result-metric block. */
export type ProjectResult = CampaignResult;

export interface Service {
  slug: string;
  title: string;
  description: string;
  /** The business outcome this format is for. Empty hides the row. */
  outcome: string;
  image: string;
  imageAlt: string;
  videoUrl: string;
  formats: string[];
  deliverables: string[];
  published: boolean;
  displayOrder: number;
}

/** Prices are money in the smallest unit of `currency` (e.g. paise for INR). */
export interface PriceAmount {
  currency: string;
  amount: number | null;
}

export interface AdditionalPrice {
  currency: string;
  amount: number | null;
}

export interface PricingPackage {
  slug: string;
  name: string;
  description: string;
  price: PriceAmount;
  /** Optional extra currencies shown beneath the main price. */
  additionalPrices: AdditionalPrice[];
  unit: string;
  /** When true, the package is quoted rather than priced. */
  requestQuote: boolean;
  deliverables: string[];
  ctaLabel: string;
  ctaHref: string;
  highlighted: boolean;
  badge: string;
  published: boolean;
  displayOrder: number;
}

export interface ProcessStep {
  slug: string;
  title: string;
  description: string;
  stepNumber: number;
  image: string;
  detail: string;
  published: boolean;
  displayOrder: number;
}

export interface Testimonial {
  slug: string;
  name: string;
  designation: string;
  company: string;
  quote: string;
  photo: string;
  project: string;
  published: boolean;
  displayOrder: number;
  /**
   * 'text'       — styled quote (default)
   * 'screenshot' — an uploaded message, framed in a device shell
   * 'video'      — a client speaking on camera (click-to-load)
   */
  format: 'text' | 'screenshot' | 'video';
  /** Screenshot image (format=screenshot). */
  screenshot: string;
  screenshotCaption: string;
  /** YouTube URL (format=video). */
  videoUrl: string;
}

export interface FaqItem {
  slug: string;
  question: string;
  answer: string;
  published: boolean;
  displayOrder: number;
}

/* ------------------------------------------------------------------ helpers */

export interface Site {
  settings: SiteSettings;
  home: HomeContent;
  projects: Project[];
  services: Service[];
  pricing: PricingPackage[];
  process: ProcessStep[];
  testimonials: Testimonial[];
  faq: FaqItem[];
}
