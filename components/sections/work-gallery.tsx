'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Play, X } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { SectionHeading } from '@/components/sections/section-heading';
import { trackFor } from '@/lib/format';
import { resolveThumbnail, youTubeEmbedUrl, youTubeWatchUrl } from '@/lib/youtube';
import type { Project, WorkSection } from '@/lib/types';

/**
 * Selected work — two tracks, one filter.
 *
 * Design language (rebuilt to the competitor's card grammar, our palette):
 *   soft rounded card -> client name + project name in a header row
 *   -> edge-to-edge thumbnail -> metric pills riding ON the image
 *   -> play affordance. The proof travels with the work instead of being
 *   quarantined in a separate section.
 *
 * Interaction:
 *   - short form (9:16, 1:1, 4:5): horizontal snap rail, 66vw cards on mobile
 *   - long form (16:9): vertical stack of wide cards
 *   - one category filter drives both tracks
 *   - click any card for the full case study
 */
export function WorkGallery({
  index,
  content,
  projects,
}: {
  index: string;
  content: WorkSection;
  projects: Project[];
}) {
  const [filter, setFilter] = useState<string>('all');
  const [openProject, setOpenProject] = useState<Project | null>(null);

  const allLabel = content.allLabel || 'All';

  const categories = useMemo(() => {
    const seen = new Set<string>();
    projects.forEach((project) => {
      if (project.category) seen.add(project.category);
    });
    return [allLabel, ...Array.from(seen).sort()];
  }, [projects, allLabel]);

  const filtered = useMemo(() => {
    if (filter === 'all' || filter === allLabel) return projects;
    return projects.filter((project) => project.category === filter);
  }, [projects, filter, allLabel]);

  const shortForm = useMemo(() => filtered.filter((p) => trackFor(p.aspectRatio) === 'short'), [filtered]);
  const longForm = useMemo(() => filtered.filter((p) => trackFor(p.aspectRatio) === 'long'), [filtered]);

  // Close the case study on Escape and lock page scroll behind it.
  useEffect(() => {
    if (!openProject) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenProject(null);
    };
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener('keydown', onKey);
    };
  }, [openProject]);

  const hasProjects = projects.length > 0;

  return (
    <section id="work" className="section">
      <div className="shell">
        <SectionHeading
          index={index}
          eyebrow={content.eyebrow || 'Our work'}
          heading={content.heading || 'Work'}
          description={content.description}
          action={
            content.ctaLabel && content.ctaHref ? (
              <a href={content.ctaHref} className="btn-ghost btn-sm">
                {content.ctaLabel}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ) : undefined
          }
        />

        {!hasProjects ? (
          <div
            data-reveal
            className="card flex flex-col items-start justify-between gap-8 border-dashed p-8 sm:flex-row sm:items-center sm:p-12"
          >
            <div className="max-w-md">
              <p className="display-md text-bone/90">
                {content.emptyTitle || 'No projects published yet.'}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-bone-muted">
                {content.emptyDescription ||
                  'New work appears here as soon as a project is published in the manager.'}
              </p>
            </div>
            <a href="#inquiry" className="btn shrink-0 bg-banana text-ink hover:bg-banana-light">
              Start a Project
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : (
          <>
            {/* ---------------------------------------------- filter chips */}
            {categories.length > 2 ? (
              <div className="no-scrollbar -mx-5 mb-9 flex gap-2.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
                {categories.map((category) => {
                  const active = category === filter;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setFilter(category)}
                      aria-pressed={active}
                      className={`shrink-0 rounded-pill border px-4 py-2 text-[0.75rem] font-medium transition-all duration-300 ease-editorial ${
                        active
                          ? 'border-transparent bg-banana text-ink'
                          : 'border-white/[0.12] bg-white/[0.02] text-bone-dim hover:border-white/25 hover:text-bone'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {/* ------------------------------------- Track 1: short form rail */}
            {shortForm.length > 0 ? (
              <div className="mb-14">
                <div className="mb-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-[0.8125rem] font-semibold uppercase tracking-wider2 text-bone">
                      {content.shortFormLabel || 'Short form'}
                    </h3>
                    <span className="pill-quiet tabular">
                      {String(shortForm.length).padStart(2, '0')}
                    </span>
                  </div>
                  <RailControls target="short" />
                </div>

                {content.shortFormDescription ? (
                  <p className="mb-5 max-w-lg text-sm leading-relaxed text-bone-muted">
                    {content.shortFormDescription}
                  </p>
                ) : null}

                <ShortRail
                  id="short"
                  projects={shortForm}
                  hint={content.scrollHint}
                  onOpen={setOpenProject}
                />
              </div>
            ) : null}

            {/* ---------------------------------- Track 2: long form, stacked */}
            {longForm.length > 0 ? (
              <div>
                <div className="mb-5 flex items-center gap-3">
                  <h3 className="text-[0.8125rem] font-semibold uppercase tracking-wider2 text-bone">
                    {content.longFormLabel || 'Long form'}
                  </h3>
                  <span className="pill-quiet tabular">
                    {String(longForm.length).padStart(2, '0')}
                  </span>
                </div>

                {content.longFormDescription ? (
                  <p className="mb-6 max-w-lg text-sm leading-relaxed text-bone-muted">
                    {content.longFormDescription}
                  </p>
                ) : null}

                <div className="space-y-6">
                  {longForm.map((project, i) => (
                    <LongCard
                      key={project.slug}
                      project={project}
                      index={i}
                      onOpen={() => setOpenProject(project)}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {/* Filter returned nothing in either track */}
            {shortForm.length === 0 && longForm.length === 0 ? (
              <div className="card border-dashed p-10 text-center">
                <p className="text-sm text-bone-muted">
                  No {filter} work published yet.{' '}
                  <button
                    type="button"
                    onClick={() => setFilter(allLabel)}
                    className="text-banana underline decoration-banana/40 underline-offset-4"
                  >
                    Show all work
                  </button>
                </p>
              </div>
            ) : null}
          </>
        )}
      </div>

      {openProject ? <ProjectModal project={openProject} onClose={() => setOpenProject(null)} /> : null}
    </section>
  );
}

/* ------------------------------------------------------------ rail controls */

function RailControls({ target }: { target: string }) {
  const scrollBy = (direction: 1 | -1) => {
    const rail = document.getElementById(`rail-${target}`);
    if (!rail) return;
    const amount = Math.min(rail.clientWidth * 0.8, 640);
    rail.scrollBy({ left: direction * amount, behavior: 'smooth' });
  };

  return (
    <div className="hidden shrink-0 items-center gap-2 sm:flex">
      <button
        type="button"
        onClick={() => scrollBy(-1)}
        className="flex h-10 w-10 items-center justify-center rounded-pill border border-white/[0.12] text-bone-muted transition-all duration-300 hover:border-white/30 hover:text-bone active:scale-95"
        aria-label="Scroll work rail left"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => scrollBy(1)}
        className="flex h-10 w-10 items-center justify-center rounded-pill border border-white/[0.12] text-bone-muted transition-all duration-300 hover:border-white/30 hover:text-bone active:scale-95"
        aria-label="Scroll work rail right"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------- short rail */

function ShortRail({
  id,
  projects,
  hint,
  onOpen,
}: {
  id: string;
  projects: Project[];
  hint: string;
  onOpen: (project: Project) => void;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = rail.scrollWidth - rail.clientWidth;
      setProgress(max > 4 ? Math.min(1, Math.max(0, rail.scrollLeft / max)) : 1);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    rail.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      rail.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [projects.length]);

  return (
    <div className="relative">
      <div
        ref={railRef}
        id={`rail-${id}`}
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:gap-5 sm:px-0"
      >
        {projects.map((project, i) => (
          <ShortCard key={project.slug} project={project} index={i} onOpen={() => onOpen(project)} />
        ))}
        <div className="w-1 shrink-0" aria-hidden />
      </div>

      <div className="mt-4 flex items-center gap-4">
        <div className="h-px flex-1 bg-white/10">
          <div
            className="h-px origin-left bg-banana transition-transform duration-150"
            style={{ transform: `scaleX(${Math.max(progress, 0.06)})` }}
          />
        </div>
        <span className="text-[0.5625rem] uppercase tracking-wider3 text-bone-muted/60">{hint}</span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- card base */

/**
 * The card header both tracks share: client name, then the project name in a
 * dimmer weight — the competitor's most useful structural idea. It reads as
 * "this was made for someone", which is the whole point of a portfolio.
 */
function CardHeader({ project }: { project: Project }) {
  const client = project.client || project.category;
  return (
    <div className="flex min-w-0 items-baseline gap-1.5">
      <span className="truncate text-[0.9375rem] font-semibold tracking-tight text-bone">
        {project.title}
      </span>
      {client ? (
        <span className="shrink-0 truncate text-[0.75rem] text-bone-muted/70">/ {client}</span>
      ) : null}
    </div>
  );
}

/**
 * Metric pills that ride on the thumbnail. Only the first two are shown here —
 * the rest are in the case study. This is the single highest-value thing on
 * the card: a buyer sees the outcome before deciding to watch.
 */
function MetricBadges({ project, limit = 2 }: { project: Project; limit?: number }) {
  const metrics = project.campaignResults.filter((m) => m.value.trim() !== '').slice(0, limit);
  if (metrics.length === 0) return null;

  return (
    <div className="flex flex-wrap items-start gap-1.5">
      {metrics.map((metric, i) => (
        <span
          key={`${metric.metric}-${i}`}
          className={i === 0 ? 'badge-metric' : 'badge-metric-quiet'}
        >
          {metric.value} {metric.metric}
        </span>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------- short card */

function ShortCard({
  project,
  index,
  onOpen,
}: {
  project: Project;
  index: number;
  onOpen: () => void;
}) {
  const poster = resolveThumbnail({
    uploaded: project.thumbnail,
    videoUrl: project.youtubeUrl,
    quality: 'maxres',
  });

  return (
    <article
      className="group w-[72vw] shrink-0 snap-start sm:w-[42vw] lg:w-[calc((100%-3.75rem)/3)]"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <button
        type="button"
        onClick={onOpen}
        className="block w-full text-left"
        aria-label={`Open case study: ${project.title}`}
      >
        <div className="card card-lift p-2.5">
          <div className="mb-2.5 flex items-center justify-between gap-2 px-1.5 pt-1">
            <CardHeader project={project} />
          </div>

          <div className="media-frame grain relative ratio-9-16 overflow-hidden">
            <SmartImage
              src={poster}
              alt={`${project.title}${project.category ? ` — ${project.category}` : ''}`}
              className="absolute inset-0 h-full w-full"
              imgClassName="transition-transform duration-[900ms] ease-editorial group-hover:scale-[1.05]"
              sizes="(max-width: 640px) 72vw, (max-width: 1024px) 42vw, 33vw"
            />

            {/* The outcome rides on the work. */}
            <div className="absolute left-2.5 top-2.5 max-w-[90%]">
              <MetricBadges project={project} />
            </div>

            {project.featured ? (
              <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-banana" aria-label="Featured" />
            ) : null}

            {/* Play affordance: a solid light pill, readable on any frame. */}
            <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-pill bg-bone/95 px-2.5 py-1 text-[0.625rem] font-semibold text-ink backdrop-blur-sm transition-transform duration-500 ease-editorial group-hover:scale-105">
              <Play className="h-2.5 w-2.5 fill-current" strokeWidth={0} />
              Play
            </span>

            {project.duration ? (
              <span className="absolute bottom-3 right-2.5 tabular text-[0.5625rem] text-bone/80">
                {project.duration}
              </span>
            ) : null}
          </div>
        </div>
      </button>
    </article>
  );
}

/* --------------------------------------------------------------- long card */

function LongCard({
  project,
  index,
  onOpen,
}: {
  project: Project;
  index: number;
  onOpen: () => void;
}) {
  const poster = resolveThumbnail({
    uploaded: project.thumbnail,
    videoUrl: project.youtubeUrl,
    quality: 'maxres',
  });

  return (
    <article
      className="group"
      data-reveal
      data-reveal-delay={Math.min(index * 60, 240)}
    >
      <button
        type="button"
        onClick={onOpen}
        className="card card-lift block w-full p-2.5 text-left sm:p-3"
        aria-label={`Open case study: ${project.title}`}
      >
        <div className="mb-2.5 flex items-center justify-between gap-3 px-1.5 pt-1">
          <CardHeader project={project} />
          <span className="shrink-0 text-[0.5625rem] uppercase tracking-wider2 text-bone-muted/60">
            {[project.category, project.year].filter(Boolean).join(' · ')}
          </span>
        </div>

        <div className="media-frame grain relative ratio-16-9 overflow-hidden">
          <SmartImage
            src={poster}
            alt={`${project.title}${project.category ? ` — ${project.category}` : ''}`}
            className="absolute inset-0 h-full w-full"
            imgClassName="transition-transform duration-[1000ms] ease-editorial group-hover:scale-[1.03]"
            sizes="(max-width: 1024px) 100vw, 1100px"
          />

          <div className="absolute left-3 top-3 max-w-[85%]">
            <MetricBadges project={project} />
          </div>

          <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-pill bg-bone/95 px-3 py-1.5 text-[0.6875rem] font-semibold text-ink backdrop-blur-sm transition-transform duration-500 ease-editorial group-hover:scale-105">
            <Play className="h-3 w-3 fill-current" strokeWidth={0} />
            Play
          </span>

          {project.duration ? (
            <span className="absolute bottom-4 right-3 tabular text-[0.625rem] text-bone/80">
              {project.duration}
            </span>
          ) : null}
        </div>

        {project.description ? (
          <p className="mt-3 max-w-2xl px-1.5 pb-1 text-[0.875rem] leading-relaxed text-bone-muted">
            {project.description}
          </p>
        ) : null}
      </button>
    </article>
  );
}

/* ------------------------------------------------------------ case study */

/**
 * The case study, structured as Brief / Challenge / What we made / Result.
 *
 * Four named labels do more than a paragraph: they tell a buyer that this
 * studio thinks in campaigns, not in clips. Any field left empty is omitted,
 * so a project with only a title still reads correctly.
 */
function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const embed = youTubeEmbedUrl(project.youtubeUrl, { autoplay: true });
  const watch = youTubeWatchUrl(project.youtubeUrl);
  const vertical = trackFor(project.aspectRatio) === 'short';

  const metrics = project.campaignResults.filter((m) => m.value.trim() !== '');

  const blocks = [
    { label: 'Brief', value: project.brief },
    { label: 'Challenge', value: project.challenge },
    { label: 'What we made', value: project.made },
    {
      label: 'Result',
      value:
        metrics.length > 0
          ? metrics.map((m) => `${m.value} ${m.metric}`).join(', ')
          : project.result,
    },
  ].filter((block) => block.value.trim() !== '');

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-ink-950/95 p-3 backdrop-blur-md sm:items-center sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative my-auto w-full max-w-5xl rounded-panel border border-white/[0.08] bg-ink-900 p-3 sm:p-5"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-pill bg-bone text-ink transition-transform duration-300 hover:scale-105 active:scale-95"
          aria-label="Close case study"
        >
          <X className="h-4 w-4" />
        </button>

        <div className={`flex flex-col gap-5 ${vertical ? 'sm:flex-row sm:items-start' : ''}`}>
          <div
            className={`relative w-full overflow-hidden rounded-card bg-black ${
              vertical ? 'mx-auto max-w-[min(100%,20rem)] sm:mx-0 sm:w-[20rem] sm:shrink-0' : ''
            }`}
            style={{ aspectRatio: vertical ? '9 / 16' : '16 / 9' }}
          >
            {embed ? (
              <iframe
                src={embed}
                title={project.title}
                className="absolute inset-0 h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-bone-muted">
                This project does not have a playable video yet.
              </div>
            )}
          </div>

          <div className={`min-w-0 flex-1 ${vertical ? 'sm:pr-6' : ''}`}>
            <div className="flex flex-wrap items-center gap-2 pr-12">
              <span className="pill-quiet">{project.category || 'Project'}</span>
              {project.year ? <span className="pill-quiet">{project.year}</span> : null}
            </div>

            <h3 id="project-modal-title" className="mt-3 display-md text-bone">
              {project.title}
            </h3>

            {project.description ? (
              <p className="mt-2 text-sm leading-relaxed text-bone-dim">{project.description}</p>
            ) : null}

            {blocks.length > 0 ? (
              <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 rounded-card border border-white/[0.07] bg-white/[0.02] p-4 sm:grid-cols-2">
                {blocks.map((block) => (
                  <div key={block.label}>
                    <dt className="text-[0.5625rem] uppercase tracking-wider2 text-banana/80">
                      {block.label}
                    </dt>
                    <dd className="mt-1 text-[0.8125rem] leading-relaxed text-bone-soft">
                      {block.value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}

            {project.credits.length > 0 ? (
              <div className="mt-4">
                <p className="mb-2 text-[0.5625rem] uppercase tracking-wider2 text-bone-muted">
                  Production
                </p>
                <ul className="flex flex-wrap gap-1.5">
                  {project.credits.map((credit) => (
                    <li key={credit} className="pill-quiet">
                      {credit}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-6 flex flex-wrap gap-2">
              <a
                href="#inquiry"
                onClick={onClose}
                className="btn btn-sm bg-banana text-ink hover:bg-banana-light"
              >
                Start a similar project
              </a>
              {watch ? (
                <a href={watch} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm">
                  Open on YouTube
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
