/**
 * YouTube URL parsing + thumbnail resolution.
 *
 * Accepts every URL format a non-technical editor is likely to paste:
 *   https://www.youtube.com/watch?v=ID&t=12s
 *   https://youtu.be/ID?si=abc
 *   https://youtube.com/shorts/ID
 *   https://www.youtube.com/embed/ID
 *   https://m.youtube.com/watch?app=desktop&v=ID
 *   https://www.youtube.com/live/ID
 *   youtube.com/watch?v=ID          (no protocol)
 *   ID                              (bare video id)
 */

const ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

/** Extract an 11-character YouTube video id, or null when the value is not a video. */
export function parseYouTubeId(input: string | null | undefined): string | null {
  if (!input) return null;

  const raw = String(input).trim();
  if (!raw) return null;
  if (ID_PATTERN.test(raw)) return raw;

  // Add a protocol so `new URL` can parse protocol-less pastes.
  const candidate = /^https?:\/\//i.test(raw)
    ? raw
    : `https://${raw.replace(/^\/+/, '')}`;

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\.|^m\./i, '').toLowerCase();

  // youtu.be/<id>
  if (host === 'youtu.be') {
    const id = url.pathname.split('/').filter(Boolean)[0];
    return id && ID_PATTERN.test(id) ? id : null;
  }

  const isYouTube =
    host === 'youtube.com' ||
    host === 'music.youtube.com' ||
    host === 'youtube-nocookie.com';

  if (!isYouTube) return null;

  // /watch?v=<id>
  const fromQuery = url.searchParams.get('v');
  if (fromQuery && ID_PATTERN.test(fromQuery)) return fromQuery;

  // /shorts/<id>, /embed/<id>, /live/<id>, /v/<id>
  const segments = url.pathname.split('/').filter(Boolean);
  if (segments.length >= 2 && ['shorts', 'embed', 'live', 'v'].includes(segments[0])) {
    const id = segments[1];
    if (ID_PATTERN.test(id)) return id;
  }

  return null;
}

/** True when a value resolves to a playable YouTube video. */
export function isYouTubeUrl(input: string | null | undefined): boolean {
  return parseYouTubeId(input) !== null;
}

const PRIVACY_HOST = 'https://www.youtube-nocookie.com';

/** Privacy-enhanced, click-to-load embed URL. */
export function youTubeEmbedUrl(
  input: string | null | undefined,
  opts: { autoplay?: boolean; loop?: boolean; muted?: boolean; controls?: boolean } = {}
): string | null {
  const id = parseYouTubeId(input);
  if (!id) return null;

  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    enablejsapi: '1',
  });

  if (opts.autoplay) params.set('autoplay', '1');
  if (opts.muted) params.set('mute', '1');
  if (opts.controls === false) params.set('controls', '0');
  if (opts.loop) {
    params.set('loop', '1');
    params.set('playlist', id); // required by YouTube for single-video loops
  }

  return `${PRIVACY_HOST}/embed/${id}?${params.toString()}`;
}

/** Canonical watch link — used for "open on YouTube" fallbacks. */
export function youTubeWatchUrl(input: string | null | undefined): string | null {
  const id = parseYouTubeId(input);
  return id ? `https://www.youtube.com/watch?v=${id}` : null;
}

export type YouTubeThumbQuality = 'maxres' | 'sd' | 'hq' | 'mq' | 'default';

const THUMB_QUALITY: Record<YouTubeThumbQuality, string> = {
  maxres: 'maxresdefault',
  sd: 'sddefault',
  hq: 'hqdefault',
  mq: 'mqdefault',
  default: 'default',
};

/**
 * Standard YouTube thumbnail derived from a video id.
 * Quality is requested per surface: hero wants maxres, small cards can use hq.
 */
export function youTubeThumbUrl(
  input: string | null | undefined,
  quality: YouTubeThumbQuality = 'hq'
): string | null {
  const id = parseYouTubeId(input);
  if (!id) return null;
  return `https://i.ytimg.com/vi/${id}/${THUMB_QUALITY[quality]}.jpg`;
}

/**
 * Resolve the best available thumbnail without a network round-trip:
 * CMS upload first, then (optionally) the derived YouTube still.
 */
export function resolveThumbnail(opts: {
  uploaded?: string | null;
  videoUrl?: string | null;
  quality?: YouTubeThumbQuality;
}): string | null {
  const uploaded = typeof opts.uploaded === 'string' ? opts.uploaded.trim() : '';
  if (uploaded) return uploaded;
  return youTubeThumbUrl(opts.videoUrl, opts.quality ?? 'hq');
}
