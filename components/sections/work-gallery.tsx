'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Play, X } from 'lucide-react';

import { SectionHeading } from '@/components/sections/section-heading';
import { SmartImage } from '@/components/ui/smart-image';
import { aspectClass, aspectLabel } from '@/components/ui/aspect';
import { trackFor } from '@/lib/format';
import { resolveThumbnail, youTubeEmbedUrl, youTubeWatchUrl } from '@/lib/youtube';
import type { Project, WorkSection } from '@/lib/types';

/**
 * Selected work — two tracks, one filter.
 *
 * Short-form (9:16, 1:1, 4:5) scrolls horizontally as a rail of cards: the
 * gesture mirrors how the work is consumed on a phone, and it keeps a large
 * portfolio from turning into an endless vertical wall.
 *
 * Long-form (16:9) stacks vertically, one wide frame at a time, because that
 * is the only honest way to show a landscape film on a narrow screen.
 *
 * A single category filter drives both rails. Only thumbnails load up front;
 * opening a card is what mounts a player.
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
  const allLabel = content.allLabel || 'All';

  const categories = useMemo(() => {
    const seen = new Set<string>();
    projects.forEach((project) => {
      if (project.category) seen.add(project.category);
    });
    return [allLabel, ...Array.from(seen)];
  }, [projects, allLabel]);

  const [filter, setFilter] = useState(allLabel);
  const [openProject, setOpenProject] = useState<Project | null>(null);

  const filtered = useMemo(
    () => (filter === allLabel ? projects : projects.filter((p) => p.category === filter)),
    [filter, projects, allLabel]
  );

  const shortForm = useMemo(() => filtered.filter((p) => trackFor(p.aspectRatio) === 'short'), [filtered]);
  const longForm = useMemo(() => filtered.filter((p) => trackFor(p.aspectRatio) === 'long'), [filtered]);

  useEffect(() => {
    if (openProject && !projects.some((p) => p.slug === openProject.slug)) setOpenProject(null);
  }, [projects, openProject]);

  useEffect(() => {
    if (!openProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenProject(null);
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
          eyebrow={content.eyebrow || 'Selected Work'}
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
            className="panel flex flex-col items-start justify-between gap-8 border-dashed p-8 sm:flex-row sm:items-center sm:p-12"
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
            {/* One filter for both tracks */}
            {categories.length > 2 ? (
              <div className="no-scrollbar -mx-5 mb-10 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
                {categories.map((category) => {
                  const active = category === filter;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setFilter(category)}
                      aria-pressed={active}
                      className={`shrink-0 rounded-full border px-4 py-2 text-[0.6875rem] font-medium uppercase tracking-wider2 transition-colors duration-300 ${
                        active
                          ? 'border-banana bg-banana text-ink'
                          : 'border-[color:var(--rule-strong)] text-bone-dim hover:border-bone/50 hover:text-bone'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {/* ---- Track 1: short form, horizontal rail ---- */}
            {shortForm.length > 0 ? (
              <div className="mb-14 sm:mb-16">
                <div className="mb-4 flex items-end justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="accent-tick" />
                    <h3 className="text-[0.8125rem] font-semibold uppercase tracking-wider2 text-bone">
                      {content.shortFormLabel}
                    </h3>
                    <span className="tabular text-[0.625rem] text-bone-muted/60">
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

            {/* ---- Track 2: long form, vertical stack ---- */}
            {longForm.length > 0 ? (
              <div>
                <div className="mb-5 flex items-center gap-3">
                  <span className="accent-tick" />
                  <h3 className="text-[0.8125rem] font-semibold uppercase tracking-wider2 text-bone">
                    {content.longFormLabel}
                  </h3>
                  <span className="tabular text-[0.625rem] text-bone-muted/60">
                    {String(longForm.length).padStart(2, '0')}
                  </span>
                </div>

                {content.longFormDescription ? (
                  <p className="mb-6 max-w-lg text-sm leading-relaxed text-bone-muted">
                    {content.longFormDescription}
                  </p>
                ) : null}

                <div className="space-y-10 sm:space-y-12">
                  {longForm.map((project, i) => (
                    <LongCard key={project.slug} project={project} index={i} onOpen={() => setOpenProject(project)} />
                  ))}
                </div>
              </div>
            ) : null}

            {/* Filter returned nothing in a track */}
            {shortForm.length === 0 && longForm.length === 0 ? (
              <div className="panel border-dashed p-8 text-center">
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
    <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
      <button
        type="button"
        onClick={() => scrollBy(-1)}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--rule-strong)] text-bone-muted transition-colors hover:border-banana/60 hover:text-banana"
        aria-label="Scroll work rail left"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => scrollBy(1)}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--rule-strong)] text-bone-muted transition-colors hover:border-banana/60 hover:text-banana"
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
        {/* trailing spacer so the last card can snap clear of the edge */}
        <div className="w-1 shrink-0" aria-hidden />
      </div>

      <div className="mt-4 flex items-center gap-4">
        <div className="h-px flex-1 bg-bone/10">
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
      className="group w-[66vw] shrink-0 snap-start sm:w-[38vw] lg:w-[calc((100%-3.75rem)/4)]"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <button type="button" onClick={onOpen} className="block w-full text-left" aria-label={`Play ${project.title}`}>
        <div className="media-frame grain relative ratio-9-16">
          <SmartImage
            src={poster}
            alt={`${project.title}${project.category ? ` — ${project.category}` : ''}`}
            className="absolute inset-0 h-full w-full"
            imgClassName="transition-transform duration-[900ms] ease-editorial group-hover:scale-[1.04]"
            sizes="(max-width: 640px) 66vw, (max-width: 1024px) 38vw, 25vw"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/5 to-transparent" />

          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-12 w-12 scale-90 items-center justify-center rounded-full border border-[color:var(--accent-rule)] bg-ink-950/45 text-banana opacity-0 backdrop-blur-[2px] transition-all duration-500 ease-editorial group-hover:scale-100 group-hover:border-banana group-hover:opacity-100">
              <Play className="ml-0.5 h-4 w-4 fill-current" strokeWidth={0} />
            </span>
          </span>

          {project.category ? (
            <span className="absolute left-2.5 top-2.5 max-w-[85%] truncate rounded-full border border-bone/20 bg-ink-950/60 px-2 py-0.5 text-[0.5625rem] font-medium uppercase tracking-wider2 text-bone/85 backdrop-blur-sm">
              {project.category}
            </span>
          ) : null}

          {project.featured ? (
            <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 bg-banana" aria-label="Featured" />
          ) : null}

          {project.duration ? (
            <span className="absolute bottom-2.5 right-2.5 tabular text-[0.5625rem] text-bone/75">
              {project.duration}
            </span>
          ) : null}

          <span className="absolute bottom-2.5 left-2.5 text-[0.5625rem] uppercase tracking-wider2 text-bone/55">
            {aspectLabel(project.aspectRatio)}
          </span>
        </div>

        <h4 className="mt-3 truncate text-[0.875rem] font-medium text-bone transition-colors group-hover:text-white">
          {project.title}
        </h4>
        {project.projectType || project.year ? (
          <p className="mt-0.5 truncate text-[0.625rem] uppercase tracking-wider2 text-bone-muted">
            {[project.projectType, project.year].filter(Boolean).join(' · ')}
          </p>
        ) : null}
      </button>
    </article>
  );
}

/* --------------------------------------------------------------- long stack */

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
  const flip = index % 2 === 1;

  return (
    <article className="group" data-reveal>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-center lg:gap-8">
        <button
          type="button"
          onClick={onOpen}
          className="block w-full text-left lg:col-span-8"
          aria-label={`Play ${project.title}`}
          style={{ order: 1 }}
        >
          <div className="media-frame grain relative ratio-16-9">
            <SmartImage
              src={poster}
              alt={`${project.title}${project.category ? ` — ${project.category}` : ''}`}
              className="absolute inset-0 h-full w-full"
              imgClassName="transition-transform duration-[900ms] ease-editorial group-hover:scale-[1.03]"
              sizes="(max-width: 1024px) 100vw, 66vw"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/5 to-transparent" />

            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-16 w-16 scale-95 items-center justify-center rounded-full border border-[color:var(--accent-rule)] bg-ink-950/45 text-banana opacity-0 backdrop-blur-[2px] transition-all duration-500 ease-editorial group-hover:scale-100 group-hover:border-banana group-hover:opacity-100">
                <Play className="ml-1 h-5 w-5 fill-current" strokeWidth={0} />
              </span>
            </span>

            <span className="absolute left-3 top-3 flex items-center gap-1.5">
              {project.category ? (
                <span className="rounded-full border border-bone/20 bg-ink-950/60 px-2.5 py-1 text-[0.625rem] font-medium uppercase tracking-wider2 text-bone/85 backdrop-blur-sm">
                  {project.category}
                </span>
              ) : null}
              {project.featured ? (
                <span className="rounded-full bg-banana px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-wider2 text-ink">
                  Featured
                </span>
              ) : null}
            </span>

            {project.duration ? (
              <span className="absolute bottom-3 right-3 tabular text-[0.625rem] text-bone/75">
                {project.duration}
              </span>
            ) : null}
          </div>
        </button>

        <div
          className={`lg:col-span-4 ${flip ? 'lg:order-first' : ''}`}
          style={{ order: 2 }}
        >
          <p className="eyebrow mb-2">
            {[project.projectType, project.year].filter(Boolean).join(' · ') || 'Commercial'}
          </p>
          <h4 className="display-sm text-bone">{project.title}</h4>
          {project.description ? (
            <p className="mt-2.5 line-clamp-4 text-sm leading-relaxed text-bone-muted">
              {project.description}
            </p>
          ) : null}

          {project.campaignResults.length > 0 ? (
            <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-[color:var(--rule)] pt-3">
              {project.campaignResults.slice(0, 3).map((r, i) => (
                <div key={`${r.metric}-${i}`}>
                  <dd className="text-sm font-medium tabular text-bone">{r.value}</dd>
                  <dt className="text-[0.5625rem] uppercase tracking-wider2 text-bone-muted">
                    {r.metric}
                  </dt>
                </div>
              ))}
            </dl>
          ) : null}

          <button
            type="button"
            onClick={onOpen}
            className="mt-4 inline-flex items-center gap-1.5 text-[0.6875rem] font-semibold uppercase tracking-wider2 text-bone-dim transition-colors hover:text-banana"
          >
            Watch the film
            <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------- modal */

function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const embed = youTubeEmbedUrl(project.youtubeUrl, { autoplay: true });
  const watch = youTubeWatchUrl(project.youtubeUrl);
  const vertical = trackFor(project.aspectRatio) === 'short';

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-ink-950/[0.97] p-3 backdrop-blur-sm sm:items-center sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div className="relative my-auto w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={onClose}
          className="absolute -top-11 right-0 flex h-9 w-9 items-center justify-center rounded-full border border-bone/25 text-bone/80 transition-colors hover:bg-white/10 hover:text-bone"
          aria-label="Close project"
        >
          <X className="h-4 w-4" />
        </button>

        <div className={`flex flex-col gap-6 ${vertical ? 'sm:flex-row sm:items-start' : ''}`}>
          <div
            className={`relative w-full overflow-hidden rounded-sm bg-black ${
              vertical ? 'mx-auto max-w-[min(100%,22rem)] sm:mx-0' : ''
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

          <div className={`flex-1 ${vertical ? 'max-w-sm' : ''}`}>
            <p className="eyebrow mb-2">{[project.category, project.year].filter(Boolean).join(' · ')}</p>
            <h3 id="project-modal-title" className="display-md text-bone">
              {project.title}
            </h3>

            {project.description ? (
              <p className="mt-3 text-sm leading-relaxed text-bone-dim">{project.description}</p>
            ) : null}

            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-[color:var(--rule)] pt-4 text-xs">
              {project.projectType ? <Field label="Project type" value={project.projectType} /> : null}
              {project.client ? <Field label="Client" value={project.client} /> : null}
              {project.aspectRatio ? <Field label="Aspect ratio" value={project.aspectRatio} /> : null}
              {project.duration ? <Field label="Duration" value={project.duration} /> : null}
            </dl>

            {project.credits.length > 0 ? (
              <div className="mt-4 border-t border-[color:var(--rule)] pt-4">
                <p className="mb-2 text-[0.5625rem] uppercase tracking-wider2 text-bone-muted">Production</p>
                <ul className="flex flex-wrap gap-1.5">
                  {project.credits.map((c) => (
                    <li key={c} className="rounded-full border border-[color:var(--rule)] px-2.5 py-1 text-[0.6875rem] text-bone-dim">
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {project.campaignResults.length > 0 ? (
              <div className="mt-4 border-t border-[color:var(--rule)] pt-4">
                <p className="mb-2 text-[0.5625rem] uppercase tracking-wider2 text-bone-muted">Campaign results</p>
                <dl className="space-y-1.5">
                  {project.campaignResults.map((r, i) => (
                    <div key={`${r.metric}-${i}`} className="flex items-baseline justify-between gap-4">
                      <dt className="text-xs text-bone-muted">{r.metric}</dt>
                      <dd className="text-sm tabular text-bone">{r.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}

            <div className="mt-6 flex flex-wrap gap-2">
              <a href="#inquiry" onClick={onClose} className="btn btn-sm bg-banana text-ink hover:bg-banana-light">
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

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[0.5625rem] uppercase tracking-wider2 text-bone-muted">{label}</dt>
      <dd className="mt-0.5 text-bone-dim">{value}</dd>
    </div>
  );
}
