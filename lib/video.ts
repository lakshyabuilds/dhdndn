/** Pure video-source parsing. No React, so both server and client can call it. */

export type VideoSource =
  | { kind: 'file'; src: string }
  | { kind: 'youtube'; id: string; watchUrl: string }
  | { kind: 'none' };

/** Accepts a bare id, youtu.be/, youtube.com/watch, /shorts, /embed, /live, or a media file. */
export function parseVideoSource(input: string | null | undefined): VideoSource {
  const raw = (input ?? '').trim();
  if (!raw) return { kind: 'none' };

  if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(raw)) {
    return { kind: 'file', src: raw };
  }

  const patterns = [
    /youtu\.be\/([A-Za-z0-9_-]{6,})/,
    /youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{6,})/,
  ];

  for (const pattern of patterns) {
    const match = raw.match(pattern);
    if (match) {
      return { kind: 'youtube', id: match[1], watchUrl: `https://www.youtube.com/watch?v=${match[1]}` };
    }
  }

  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) {
    return { kind: 'youtube', id: raw, watchUrl: `https://www.youtube.com/watch?v=${raw}` };
  }

  /* A relative or absolute media path that did not match an extension is still
     worth trying as a file; better a native player than a dead button. */
  if (/^\//.test(raw)) return { kind: 'file', src: raw };

  return { kind: 'none' };
}

export const ASPECT_RATIO: Record<string, string> = {
  '9:16': '9 / 16',
  '16:9': '16 / 9',
  '1:1': '1 / 1',
  '4:5': '4 / 5',
};
