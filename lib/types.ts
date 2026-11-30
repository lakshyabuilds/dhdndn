/**
 * Content types.
 *
 * Every field is optional-tolerant at the boundary and normalised in
 * lib/content.ts, so a half-filled CMS entry never breaks the build and never
 * renders a half-filled section. The rule throughout: a section either has
 * everything it needs to be credible, or it does not render.
 */

export type Metric = {
  value: string;
  label: string;
  tone?: 'accent' | 'quiet';
};

export type CampaignResult = {
  value: string;
  metric: string;
  tone?: 'accent' | 'quiet';
};

export type StripTile = {
  image: string;
  label: string;
  href: string;
};

export type TestimonialFormat = 'text' | 'screenshot' | 'video';

export type Testimonial = {
  slug: string;
  quote: string;
  name: string;
  role: string;
  company: string;
  avatar: string;
  format: TestimonialFormat;
  screenshot: string;
  videoUrl: string;
  rating: number;
  projectSlug: string;
  published: boolean;
  displayOrder: number;
};

export type Project = {
  slug: string;
  title: string;
  client: string;
  category: string;
  summary: string;

  /* Case study, in the order a buyer reads it. */
  brief: string;
  challenge: string;
  made: string;
  result: string;

  /* Only ever populated with numbers the client confirmed. Empty is fine:
     an empty list renders no badge and hides the results block. */
  campaignResults: CampaignResult[];

  thumbnail: string;
  thumbnailMobile: string;
  videoUrl: string;
  aspect: string;

  featured: boolean;
  published: boolean;
  displayOrder: number;

  services: string[];
  year: string;
  credits: string;
};

export type Service = {
  slug: string;
  title: string;
  description: string;
  image: string;
  icon: string;
  includes: string[];
  turnaround: string;
  published: boolean;
  displayOrder: number;
};

export type ProcessStep = {
  slug: string;
  title: string;
  description: string;
  detail: string;
  image: string;
  stepNumber: number;
  published: boolean;
  displayOrder: number;
};

export type PricingTier = {
  slug: string;
  name: string;
  price: string;
  priceNote: string;
  description: string;
  features: string[];
  featured: boolean;
  ctaLabel: string;
  ctaHref: string;
  published: boolean;
  displayOrder: number;
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type NavLink = {
  label: string;
  href: string;
};

export type SocialLink = {
  label: string;
  href: string;
  icon: string;
};

export type SiteSettings = {
  brandName: string;
  logo: string;
  logoMobile: string;
  logoAlt: string;
  favicon: string;
  siteUrl: string;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
  tagline: string;

  heroHeadline: string;
  heroSupportingText: string;
  heroButtonText: string;
  heroButtonDestination: string;
  heroBackgroundPoster: string;
  heroBackgroundPosterMobile: string;
  heroVideoUrl: string;

  founderName: string;
  founderRole: string;
  founderPhotograph: string;
  founderBio: string;

  email: string;
  phone: string;
  whatsapp: string;
  location: string;
  responseTime: string;

  socialLinks: SocialLink[];
  otherSocialLinks: SocialLink[];
  navLinks: NavLink[];
  footerNote: string;

  showreelUrl: string;
  showreelThumbnail: string;
};

export type Hero = {
  eyebrow: string;
  hook: string;
  headline: string;
  subheadline: string;
  backgroundMotion: 'still' | 'loop' | 'idle';
  backgroundLoop: string;
  poster: string;
  videoUrl: string;
  trustLine: string;
  primaryCta: { label: string; enabled: boolean };
  strip: StripTile[];
};

export type Work = {
  eyebrow: string;
  heading: string;
  description: string;
  limit: number;
};

export type Results = {
  eyebrow: string;
  heading: string;
  description: string;
  headlineMetric: Metric | null;
  metrics: Metric[];
};

export type Problem = {
  eyebrow: string;
  heading: string;
  description: string;
  costs: { title: string; description: string }[];
};

export type ServicesSection = {
  eyebrow: string;
  heading: string;
  description: string;
};

export type ProcessSection = {
  eyebrow: string;
  heading: string;
  description: string;
};

export type Audience = {
  eyebrow: string;
  heading: string;
  description: string;
  items: { title: string; description: string; outcome: string }[];
};

export type Showreel = {
  eyebrow: string;
  heading: string;
  description: string;
  videoUrl: string;
  thumbnail: string;
  thumbnailMobile: string;
  caption: string;
  meta: { label: string; value: string }[];
};

export type BeforeAfter = {
  eyebrow: string;
  heading: string;
  description: string;
  beforeImage: string;
  afterImage: string;
  beforeLabel: string;
  afterLabel: string;
  caption: string;
};

export type WhyTechiral = {
  eyebrow: string;
  heading: string;
  description: string;
  studioNote: string;
  items: { title: string; description: string; icon: string }[];
};

export type PerceivedValue = {
  eyebrow: string;
  heading: string;
  description: string;
  items: { label: string; title: string; description: string }[];
};

export type Testimonials = {
  eyebrow: string;
  heading: string;
  description: string;
};

export type Pricing = {
  eyebrow: string;
  heading: string;
  description: string;
  note: string;
  faqLinkLabel: string;
};

export type Founder = {
  eyebrow: string;
  heading: string;
  description: string;
  quote: string;
  stats: { value: string; label: string }[];
};

export type Inquiry = {
  eyebrow: string;
  heading: string;
  description: string;
  bullets: string[];
  formAction: string;
  formNote: string;
  successMessage: string;
};

export type Faq = {
  eyebrow: string;
  heading: string;
  description: string;
  items: FaqItem[];
};

export type FinalCta = {
  eyebrow: string;
  heading: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
};

export type HomeContent = {
  hero: Hero;
  work: Work;
  results: Results;
  problem: Problem;
  services: ServicesSection;
  audience: Audience;
  process: ProcessSection;
  showreel: Showreel;
  beforeAfter: BeforeAfter;
  whyTechiral: WhyTechiral;
  perceivedValue: PerceivedValue;
  testimonials: Testimonials;
  pricing: Pricing;
  founder: Founder;
  inquiry: Inquiry;
  faq: Faq;
  finalCta: FinalCta;
};
