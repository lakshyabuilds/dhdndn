/**
 * Format track: which shelf a project belongs to.
 *
 * Short-form (vertical, square, portrait) lives in a horizontal reel rail.
 * Long-form (landscape) lives in a vertical stack. A project's aspect ratio is
 * the single source of truth — the editor never has to pick a track.
 */
export type FormatTrack = 'short' | 'long';

const SHORT_RATIOS = new Set(['9:16', '1:1', '4:5']);

export function trackFor(ratio: string | null | undefined): FormatTrack {
  return SHORT_RATIOS.has((ratio ?? '').trim()) ? 'short' : 'long';
}

export function isShort(ratio: string | null | undefined): boolean {
  return trackFor(ratio) === 'short';
}

/** Track label shown on cards and filter chips. */
export function trackLabel(track: FormatTrack): string {
  return track === 'short' ? 'Short form' : 'Long form';
}
