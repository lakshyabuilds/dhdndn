import { formatPrice } from './pricing';
import type { PricingPackage, Project, Service } from './types';
import { PROJECT_CATEGORIES } from './types';

/**
 * The inquiry form's dropdown options are derived from real CMS content at
 * build time, so the form can never offer a service the studio does not list.
 *
 * Budget is deliberately a free-text field: inventing currency bands would
 * mean publishing prices that nobody set. Only packages that carry a real
 * price are offered as quick-pick chips.
 */

export interface InquiryOptions {
  projectTypes: string[];
  formats: string[];
  /** Optional quick-pick budget chips, built only from published prices. */
  budgetPresets: string[];
}

const FALLBACK_PROJECT_TYPES = [
  'Brand campaign',
  'Product launch',
  'Performance / UGC ads',
  'Brand film',
];

export function buildInquiryOptions(
  services: Service[],
  packages: PricingPackage[],
  projects: Project[]
): InquiryOptions {
  const projectTypes = new Set<string>();

  // Prefer the vocabulary the studio already uses in its published work.
  projects.forEach((project) => {
    if (project.projectType) projectTypes.add(project.projectType);
    else if (project.category) projectTypes.add(project.category);
  });
  PROJECT_CATEGORIES.forEach((category) => {
    if (projects.some((project) => project.category === category)) projectTypes.add(category);
  });
  FALLBACK_PROJECT_TYPES.forEach((entry) => projectTypes.add(entry));

  const formats =
    services.length > 0 ? services.map((service) => service.title).filter(Boolean) : [];

  // Chips only for packages whose price the owner actually entered.
  const budgetPresets = Array.from(
    new Set(
      packages
        .filter((pkg) => !pkg.requestQuote && (pkg.price.amount ?? 0) > 0)
        .map((pkg) => formatPrice(pkg.price.amount, pkg.price.currency))
        .filter((label): label is string => Boolean(label))
    )
  ).slice(0, 4);

  return {
    projectTypes: Array.from(projectTypes).slice(0, 8),
    formats,
    budgetPresets,
  };
}
