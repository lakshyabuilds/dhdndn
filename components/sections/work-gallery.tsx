'use client';

import { useMemo, useState } from 'react';
import { Play } from 'lucide-react';

import { SectionHeading } from '@/components/sections/section-heading';
import { SmartImage } from '@/components/ui/smart-image';
import { VideoPlayer } from '@/components/video/video-player';
import { parseYouTubeId } from '@/lib/youtube';
import type { Project, Work } from '@/lib/types';

/**
 * The body of work.
 *
 * A gallery, not a list. Every card is a finished frame; the category, the
 * format and — only when the client confirmed it — a result badge ride on the
 * image, so the proof never has to be scrolled for.
 *
 * Empty state is explicit and rare: this section exists to show work, so it
 * says so plainly rather than pretending.
 */
export function WorkGallery({ content, projects }: { content: Work; projects: Project[] }) {
  const [active, setActive] = useState('All');
  const [playing, setPlaying] = useState<Project | null>(null);

  const categories = useMemo(() => {
    const set = new Set(projects.map((project) => project.category).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [projects]);

  const shown = useMemo(() => {
    const filtered =
      active === 'All' ? projects : projects.filter((project) => project.category === active);
    return content.limit > 0 ? filtered.slice(0, content.limit) : filtered;
  }, [active, projects, content.limit]);

  return (
    <section id="work" className="section">
      <div className="shell">
        <SectionHeading
          eyebrow={content.eyebrow || 'Work'}
          heading={content.heading || 'Commercials, not experiments.'}
          description={content.description}
        />

        {projects.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
            <p className="display-sm text-bone">The reel is being finished.</p>
            <p className="max-w-sm text-sm leading-relaxed text-bone-muted">
              Selected commissions will be published here. Ask for a private screener in the
              meantime.
            </p>
            <a href="#inquiry" className="btn-ghost btn-sm mt-2">
              Request a screener
            </a>
          </div>
        ) : (
          <>
            {categories.length > 2 ? (
              <div className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActive(category)}
                    aria-pressed={active === category}
                    className={`pill shrink-0 transition-colors duration-300 ${
                      active === category
                        ? 'bg-banana text-ink'
                        : 'border border-white/10 bg-white/[0.03] text-bone-muted hover:text-bone'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((project, index) => {
                const hasVideo = Boolean(parseYouTubeId(project.videoUrl));
                const badge = project.campaignResults[0];

                return (
                  <article
                    key={project.slug}
                    data-reveal
                    data-reveal-delay={Math.min(index * 45, 270)}
                    className="card-lift group relative flex flex-col overflow-hidden"
                  >
                    <div className="media-frame relative aspect-[4/5] w-full">
                      <SmartImage
                        src={project.thumbnail}
                        srcMobile={project.thumbnailMobile || undefined}
                        alt={`${project.title}${project.client ? ` — ${project.client}` : ''}`}
                        className="absolute inset-0 h-full w-full"
                        imgClassName="object-cover transition-transform duration-[1200ms] ease-editorial group-hover:scale-[1.035]"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />

                      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/10 to-transparent" />

                      {badge ? (
                        <span className="absolute left-3 top-3 badge-metric">
                          {badge.value} {badge.metric}
                        </span>
                      ) : null}

                      {hasVideo ? (
                        <button
                          type="button"
                          onClick={() => setPlaying(project)}
                          aria-label={`Play ${project.title}`}
                          className="absolute inset-0 flex items-center justify-center"
                        >
                          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-bone/95 text-ink shadow-lg transition-transform duration-500 ease-editorial group-hover:scale-110">
                            <Play className="ml-0.5 h-4 w-4 fill-current" />
                          </span>
                        </button>
                      ) : null}

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4">
                        {project.category ? (
                          <p className="text-[0.625rem] font-medium text-bone/70">{project.category}</p>
                        ) : null}
                        <h3 className="mt-0.5 display-sm text-bone">{project.title}</h3>
                      </div>
                    </div>

                    {project.summary ? (
                      <div className="flex flex-1 flex-col p-4">
                        <p className="text-[0.8125rem] leading-relaxed text-bone-muted">
                          {project.summary}
                        </p>
                        {project.client ? (
                          <p className="mt-3 text-[0.6875rem] text-bone-muted/60">{project.client}</p>
                        ) : null}
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>

      {playing ? (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-ink-950/92 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={playing.title}
          onClick={() => setPlaying(null)}
        >
          <div className="w-full max-w-4xl" onClick={(event) => event.stopPropagation()}>
            <VideoPlayer
              videoUrl={playing.videoUrl}
              thumbnail={playing.thumbnail}
              title={playing.title}
              aspectRatio={playing.aspect}
              caption={playing.title}
              badge={playing.category}
            />
            <button
              type="button"
              onClick={() => setPlaying(null)}
              className="mt-3 w-full rounded-pill border border-white/15 py-2.5 text-xs text-bone-dim hover:bg-white/[0.05]"
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
