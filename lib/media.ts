/**
 * Aspect-ratio media system.
 *
 * The whole point: a 9:16 UGC ad and a 16:9 cinematic spot are different
 * objects and must not be forced into one container. The CMS sets the ratio per
 * project; this module turns that into the container geometry and a height cap
 * so a vertical card never becomes a two-screen column on a phone.
 *
 * Two ratios exist per project and they are NOT the same thing:
 *   - poster ratio  → shapes the card in the portfolio
 *   - video ratio   → shapes the player when the ad is opened
 * A project can have a 16:9 designed thumbnail and a 9:16 video.
 */

export type MediaRatio = '16:9' | '1:1' | '4:5' | '9:16' | '3:4' | 'auto';

const CSS_RATIO: Record<Exclude<MediaRatio, 'auto'>, string> = {
  '16:9': '16 / 9',
  '1:1': '1 / 1',
  '4:5': '4 / 5',
  '9:16': '9 / 16',
  '3:4': '3 / 4',
};

/** Numeric width/height, used for layout maths (column spans, caps). */
const NUMERIC: Record<Exclude<MediaRatio, 'auto'>, number> = {
  '16:9': 16 / 9,
  '1:1': 1,
  '4:5': 4 / 5,
  '9:16': 9 / 16,
  '3:4': 3 / 4,
};

export const MEDIA_RATIOS: MediaRatio[] = ['16:9', '1:1', '4:5', '9:16', '3:4', 'auto'];

/**
 * Portrait test that accepts a raw CMS string.
 *
 * Callers hold ratios as plain strings from frontmatter, so this narrows
 * internally rather than making every call site assert `as never`. An unknown
 * value is treated as landscape, which is the safe default: it gets no height
 * cap, so nothing is unexpectedly clipped.
 */
export function isPortrait(ratio: string | undefined | null): boolean {
  if (!ratio || ratio === 'auto') return false;
  const value = NUMERIC[ratio as Exclude<MediaRatio, 'auto'>];
  return typeof value === 'number' ? value < 1 : false;
}

export function ratioValue(ratio: MediaRatio): number {
  if (ratio === 'auto') return 1;
  return NUMERIC[ratio];
}

/** CSS aspect-ratio string for a container. */
export function ratioCss(ratio: string | undefined | null): string {
  if (!ratio || ratio === 'auto') return 'auto';
  return CSS_RATIO[ratio as Exclude<MediaRatio, 'auto'>] ?? '16 / 9';
}

/**
 * Height cap in px for a media container.
 *
 * A vertical ad at full card width on a 390px phone would be ~693px tall,
 * which is a full screen for one card. The cap keeps it a card while
 * preserving the composition, using object-contain over a dark fill so
 * nothing is cropped or stretched.
 */
/**
 * Height caps for portrait media.
 *
 * Two caps, because a vertical ad should be a tall card on a phone and a
 * comfortably-larger one on desktop — but never a full screen either way.
 * Exposed as CSS custom properties so the rule can live in the stylesheet and
 * be responsive without JavaScript measuring the viewport after hydration.
 */
export const PORTRAIT_CAP = { mobile: 440, desktop: 540 } as const;

/** How many grid columns a card should span, so mixed ratios form a mosaic. */
export function gridSpan(ratio: MediaRatio): 'wide' | 'tall' | 'square' {
  if (ratio === '16:9') return 'wide';
  if (ratio === '1:1' || ratio === 'auto') return 'square';
  return 'tall';
}

/**
 * Inline style for a media container.
 * `--media-cap` is consumed by the .media-box rule in globals.css, which
 * applies max-height without breaking the aspect ratio.
 */
export function mediaStyle(ratio: string | undefined | null): React.CSSProperties {
  return { aspectRatio: ratioCss(ratio) } as React.CSSProperties;
}
