/**
 * Section planning.
 *
 * The homepage order lives in content/home.json, but each section also hides
 * itself when its collection is empty. That means numbering cannot be baked
 * into the components: if the showreel has no video, "Selected Work" must
 * become 01 rather than leaving a visible gap at 02.
 *
 * This module resolves, at build time, exactly which sections will render and
 * in what order, so the index marks shown in the UI always run 01..n.
 */

import { parseYouTubeId } from './youtube';
import type { SectionKey, Site } from './types';

export interface PlannedSection {
  key: SectionKey;
  /** Display index, e.g. "01". Empty for the hero. */
  index: string;
}

/**
 * Mirrors the "does this render?" logic inside each section component.
 * Keep in sync with the early returns in components/sections/*.
 */
export function sectionWillRender(key: SectionKey, site: Site): boolean {
  const { home, services, process, pricing, projects, testimonials, faq } = site;

  if (!home.visibility[key]) return false;

  switch (key) {
    case 'hero':
      return true;
    case 'showreel':
      // A reel with only a still still renders its branded poster state.
      return Boolean(
        parseYouTubeId(home.showreel.videoUrl || site.settings.showreelUrl) ||
          home.showreel.thumbnail ||
          site.settings.showreelThumbnail
      );
    case 'services':
      return services.length > 0;
    case 'beforeAfter':
      return home.beforeAfter.items.length > 0;
    case 'process':
      return process.length > 0;
    case 'whyTechiral':
      return home.whyTechiral.points.length > 0 || Boolean(home.whyTechiral.heading);
    case 'pricing':
      return true; // always renders: package grid or the quote CTA
    case 'perceivedValue':
      return home.perceivedValue.proofs.length > 0 || Boolean(home.perceivedValue.heading);
    case 'founder':
      return Boolean(
        home.founder.name || site.settings.founderName || site.settings.founderBiography
      );
    case 'testimonials':
      return testimonials.length > 0;
    case 'faq':
      return faq.length > 0;
    case 'results':
      // Only renders when a published project carries a real, non-empty metric.
      return projects.some((project) => project.campaignResults.some((m) => m.value.trim() !== ''));
    case 'audience':
      return home.audience.items.length > 0;
    case 'problem':
      return Boolean(home.problem.heading) || home.problem.costs.length > 0;
    case 'work':
    case 'inquiry':
    case 'finalCta':
      return true;
    default:
      // Projects are not consulted here: the work section renders its own
      // empty state when the collection is empty.
      return Boolean(projects);
  }
}

/**
 * Ordered, numbered sections. The hero is intentionally unnumbered — it is the
 * frame, not a chapter.
 */
/**
 * Nav links that point at a section id which will not render are removed.
 * Without this, a link to #results (or #testimonials) dangles as soon as the
 * collection behind it is empty — a dead anchor that looks like a broken site.
 */
export function visibleNavLinks(site: Site) {
  const rendered = new Set(planSections(site).map((section) => section.key));

  // Section key -> the id used in the DOM.
  const idFor: Record<string, string> = {
    hero: 'top',
    work: 'work',
    results: 'results',
    problem: 'problem',
    services: 'services',
    showreel: 'showreel',
    beforeAfter: 'before-after',
    process: 'process',
    whyTechiral: 'why-techiral',
    perceivedValue: 'value',
    testimonials: 'testimonials',
    pricing: 'pricing',
    founder: 'founder',
    inquiry: 'inquiry',
    faq: 'faq',
    finalCta: 'contact',
  };

  const liveAnchors = new Set(
    Array.from(rendered)
      .map((key) => idFor[key])
      .filter(Boolean)
  );

  return site.settings.navLinks.filter((link) => {
    const href = link.href.trim();
    if (!href.startsWith('#')) return true; // external or absolute links stay
    return liveAnchors.has(href.slice(1));
  });
}

export function planSections(site: Site): PlannedSection[] {
  const planned: PlannedSection[] = [];
  let counter = 0;

  for (const key of site.home.order) {
    if (!sectionWillRender(key, site)) continue;
    if (key === 'hero') {
      planned.push({ key, index: '' });
      continue;
    }
    counter += 1;
    planned.push({ key, index: String(counter).padStart(2, '0') });
  }

  return planned;
}
