
/** Aspect ratios used across the portfolio, process and before/after sections. */
const ASPECT_CLASS: Record<string, string> = {
  '9:16': 'ratio-9-16',
  '16:9': 'ratio-16-9',
  '1:1': 'ratio-1-1',
  '4:5': 'ratio-4-5',
};

export function aspectClass(ratio: string | null | undefined): string {
  if (!ratio) return 'ratio-16-9';
  return ASPECT_CLASS[ratio.trim()] ?? 'ratio-16-9';
}

/** Numeric ratio, for grid spans and intrinsic sizing. */


/** Human label, e.g. "9:16" -> "Vertical". */
export function aspectLabel(ratio: string | null | undefined): string {
  switch ((ratio ?? '').trim()) {
    case '9:16':
      return 'Vertical';
    case '1:1':
      return 'Square';
    case '4:5':
      return 'Portrait';
    case '16:9':
      return 'Landscape';
    default:
      return '';
  }
}
