/** Content types. Every field is normalised in lib/content.ts. */

export type Category = {
  slug: string;
  name: string;
  description: string;
  published: boolean;
  displayOrder: number;
};

export type Stat = { value: string; label: string; accent: boolean };

export type PortfolioItem = {
  slug: string;
  title: string;
  client: string;
  category: string;
  summary: string;
  thumbnail: string;
  poster: string;
  videoUrl: string;
  duration: string;
  /** Poster (card) ratio — independent of the video's own ratio. */
  posterRatio: string;
  /** Video ratio, used by the modal player so the ad plays at its native shape. */
  videoRatio: string;
  /** How the thumbnail sits inside the card: cover crops, contain shows all. */
  thumbnailFit: 'cover' | 'contain';
  provider: 'auto' | 'file' | 'youtube';
  displayMode: 'video' | 'image';
  badges: string[];
  focusX: number;
  focusY: number;
  alt: string;
  featured: boolean;
  published: boolean;
  displayOrder: number;
};

export type CaseStudy = {
  slug: string;
  title: string;
  client: string;
  category: string;
  description: string;
  poster: string;
  videoUrl: string;
  duration: string;
  /** Media ratio; the brief defaults this to 16:9 and the CMS can override. */
  ratio: string;
  brief: string;
  challenge: string;
  made: string;
  result: string;
  conclusion: string;
  published: boolean;
  displayOrder: number;
};

export type Founder = {
  slug: string;
  name: string;
  role: string;
  portrait: string;
  portraitMobile: string;
  focusX: number;
  focusY: number;
  alt: string;
  quote: string;
  instagram: string;
  linkedin: string;
  stats: Stat[];
  published: boolean;
  displayOrder: number;
};

export type Service = {
  slug: string;
  title: string;
  description: string;
  bullets: string[];
  icon: string;
  image: string;
  published: boolean;
  displayOrder: number;
};

export type AdditionalService = {
  slug: string;
  label: string;
  published: boolean;
  displayOrder: number;
};

export type WorkflowStep = {
  slug: string;
  number: string;
  title: string;
  description: string;
  published: boolean;
  displayOrder: number;
};

export type PricingPlan = {
  slug: string;
  tag: string;
  name: string;
  price: string;
  previousPrice: string;
  currency: string;
  note: string;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
  featured: boolean;
  published: boolean;
  displayOrder: number;
};

export type Industry = {
  slug: string;
  title: string;
  description: string;
  icon: string;
  published: boolean;
  displayOrder: number;
};

export type PipelineTool = {
  slug: string;
  name: string;
  published: boolean;
  displayOrder: number;
};

export type Testimonial = {
  slug: string;
  quote: string;
  name: string;
  company: string;
  platform: string;
  category: string;
  logo: string;
  published: boolean;
  displayOrder: number;
};

export type Faq = {
  slug: string;
  question: string;
  answer: string;
  category: string;
  published: boolean;
  displayOrder: number;
};

export type NavLink = { label: string; href: string };
export type SocialLink = { label: string; href: string };

/* ------------------------------------------------------------- settings */

export type DesignSettings = {
  accent: string;
  accentBright: string;
  accentDeep: string;
  onAccent: string;
  background: string;
  surface: string;
  surfaceRaised: string;
  border: string;
  radiusCard: string;
  radiusPanel: string;
  radiusButton: string;
};

export type SectionSetting = {
  key: string;
  label: string;
  enabled: boolean;
  order: number;
  eyebrow: string;
  heading: string;
  description: string;
  spacing: 'tight' | 'normal' | 'loose';
};

export type SiteSettings = {
  siteName: string;
  brandMark: string;
  logo: string;
  logoAlt: string;
  favicon: string;
  description: string;
  siteUrl: string;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;

  heroHeading: string;
  heroParagraph: string;
  heroCtaLabel: string;
  heroCtaHref: string;
  heroSecondaryCtaLabel: string;
  heroSecondaryCtaHref: string;
  heroCollage: string[];
  heroOverlay: number;

  /* Layout controls. These exist so the composition can be re-tuned from the
     CMS without touching components. */
  portfolioColumns: '3' | '4';
  portfolioCardWidth: number;
  portfolioFeaturedFirst: boolean;
  servicesColumns: '3' | '2';
  pricingLayout: 'cards' | 'list';
  glowStrength: 'off' | 'subtle' | 'strong';
  tickerSpeed: number;
  founderFocusX: number;
  founderFocusY: number;
  processVideoRatio: string;

  resultsHeading: string;
  resultsHighlight: string;
  resultsEyebrow: string;
  mainStatValue: string;
  mainStatLabel: string;
  resultsCaption: string;
  resultsPolicyEyebrow: string;
  resultsPolicyHeading: string;
  resultsPolicyBody: string;
  resultsPolicyCtaLabel: string;
  /** The two "what we will publish" notes shown while no figures exist. */
  resultsProofSlots: { label: string; detail: string }[];
  resultsQuote: string;
  resultsAttribution: string;

  workflowVideoUrl: string;
  workflowPoster: string;
  workflowSoundLabel: string;

  contactHeading: string;
  contactParagraph: string;
  contactNameLabel: string;
  contactNamePlaceholder: string;
  contactEmailLabel: string;
  contactEmailPlaceholder: string;
  contactMessageLabel: string;
  contactMessagePlaceholder: string;
  contactSubmitLabel: string;
  contactSuccessMessage: string;
  contactErrorMessage: string;

  email: string;
  phone: string;
  whatsapp: string;
  location: string;

  footerDescription: string;
  copyright: string;

  navLinks: NavLink[];
  socialLinks: SocialLink[];

  design: DesignSettings;
};

export type HomeContent = {
  settings: SiteSettings;
  sections: SectionSetting[];
  categories: Category[];
  portfolio: PortfolioItem[];
  caseStudies: CaseStudy[];
  founders: Founder[];
  services: Service[];
  additionalServices: AdditionalService[];
  workflow: WorkflowStep[];
  pricing: PricingPlan[];
  industries: Industry[];
  pipeline: PipelineTool[];
  testimonials: Testimonial[];
  faqs: Faq[];
  resultsStats: Stat[];
};
