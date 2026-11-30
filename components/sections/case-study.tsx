import { Play } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { parseVideoSource } from '@/lib/video';
import type { CaseStudy } from '@/lib/types';

/**
 * Case study.
 *
 * Brief / Challenge / What we made / Result, in that order, because that is the
 * order a buyer reads a project. The four labels are banana; the copy is white.
 *
 * If the study has no video, the poster renders without a play affordance
 * rather than a dead button.
 */
export function CaseStudySection({ study }: { study?: CaseStudy }) {
  if (!study) return null;

  const hasVideo = parseVideoSource(study.videoUrl).kind !== 'none';
  const blocks = [
    { label: 'Brief', body: study.brief },
    { label: 'Challenge', body: study.challenge },
    { label: 'What we made', body: study.made },
    { label: 'Result', body: study.result },
  ].filter((block) => block.body);

  return (
    <section id="case-study" className="">
      <div className="mx-auto max-w-2xl px-5 sm:px-0">
        <p className="eyebrow">{study.category ? `Case study · ${study.category}` : 'Case study'}</p>
        <h2 className="mt-3 display-md text-white">{study.title}</h2>
        {study.description ? <p className="lede mt-3">{study.description}</p> : null}

        <div className="relative mt-6 overflow-hidden rounded-panel">
          <SmartImage
            src={study.poster}
            alt={study.title}
            className="aspect-[4/3] w-full"
            imgClassName="object-cover"
            sizes="(max-width: 640px) 100vw, 640px"
          />
          <span className="absolute inset-0 bg-black/25" />

          {hasVideo ? (
            <a
              href={study.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute inset-0 flex flex-col items-center justify-center gap-3"
              aria-label={`Watch ${study.title}`}
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-banana text-banana-ink shadow-xl transition-transform duration-300 active:scale-95">
                <Play className="ml-1 h-6 w-6 fill-current" />
              </span>
              <span className="flex items-center gap-2 text-[0.8125rem] font-medium text-white">
                Watch the film
                {study.duration ? (
                  <span className="text-text-muted">{study.duration}</span>
                ) : null}
              </span>
            </a>
          ) : (
            <span className="absolute bottom-3 left-3 rounded-pill bg-black/70 px-2.5 py-1 text-[0.6875rem] text-white backdrop-blur-sm">
              Film in production
            </span>
          )}
        </div>

        {blocks.length > 0 ? (
          <div className="relative mt-4 overflow-hidden rounded-panel border border-white/[0.09] bg-base-card p-5">
            <span
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
              style={{
                background:
                  'linear-gradient(to top, rgba(255,225,53,0.10), transparent)',
              }}
              aria-hidden
            />
            <dl className="relative space-y-5">
              {blocks.map((block) => (
                <div key={block.label}>
                  <dt className="text-[0.75rem] font-bold text-banana">{block.label}</dt>
                  <dd className="mt-1.5 text-[0.875rem] leading-relaxed text-white/80">
                    {block.body}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </div>
    </section>
  );
}
