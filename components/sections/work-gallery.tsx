'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Play, X } from 'lucide-react';

import { SmartImage } from '@/components/ui/smart-image';
import { SectionHeading } from '@/components/sections/section-heading';
import { aspectClass, aspectLabel } from '@/components/ui/aspect';
import { parseYouTubeId, resolveThumbnail, youTubeEmbedUrl, youTubeWatchUrl } from '@/lib/youtube';
import type { Project, WorkSection } from '@/lib/types';

/**
 * Selected Work.
 *
 * Every card is generated from a JSON file in content/projects — publishing or
 * unpublishing in Pages CMS is the only step needed to change this grid.
 *
 * Only the thumbnails load up front. Opening a card mounts exactly one iframe.
 * Vertical, landscape, square and portrait projects all share the same layout
 * language because the card takes its ratio from the CMS field.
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

  const visible = useMemo(
    () =>
      filter === allLabel
        ? projects
        : projects.filter((project) => project.category === filter),
    [filter, projects, allLabel]
  );

  // A deleted/unpublished project must not leave a stale modal open.
  useEffect(() => {
    if (openProject && !projects.some((project) => project.slug === openProject.slug)) {
      setOpenProject(null);
    }
  }, [projects, openProject]);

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

        {/* Empty state — no fabricated projects, no stock footage. */}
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
            <a href="#inquiry" className="btn-primary btn-sm shrink-0">
              Start a Project
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : (
          <>
            {/* Filter rail — horizontally scrollable on phones. */}
            {categories.length > 2 ? (
              <div className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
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

            {/* Gallery grid */}
            <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-x-6">
              {visible.map((project, index) => (
                <WorkCard
                  key={project.slug}
                  project={project}
                  index={index}
                  onOpen={() => setOpenProject(project)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {openProject ? (
        <ProjectModal project={openProject} onClose={() => setOpenProject(null)} />
      ) : null}
    </section>
  );
}

/* --------------------------------------------------------------------- card */

function WorkCard({
  project,
  index,
  onOpen,
}: {
  project: Project;
  index: number;
  onOpen: () => void;
}) {
  const vertical = project.aspectRatio === '9:16' || project.aspectRatio === '4:5';

  // A deliberate editorial rhythm: verticals take a narrower column, wide work
  // spans more, and the first project always leads the page.
  const span =
    index === 0
      ? vertical
        ? 'lg:col-span-4'
        : 'lg:col-span-8'
      : vertical
        ? 'lg:col-span-4'
        : project.aspectRatio === '1:1'
          ? 'lg:col-span-4'
          : 'lg:col-span-8';

  // The uploaded CMS thumbnail always wins; the derived YouTube still is the
  // fallback. `maxres` is requested because a 9:16 card crops hard.
  const poster = resolveThumbnail({
    uploaded: project.thumbnail,
    videoUrl: project.youtubeUrl,
    quality: 'maxres',
  });
  const playable = Boolean(parseYouTubeId(project.youtubeUrl));

  return (
    <article className={`group ${span}`} data-reveal data-reveal-delay={index > 0 ? Math.min(index * 60, 240) : undefined}>
      <button
        type="button"
        onClick={onOpen}
        className="block w-full text-left"
        aria-label={playable ? `Play ${project.title}` : project.title}
      >
        <div className={`media-frame grain ${aspectClass(project.aspectRatio)}`}>
          <SmartImage
            src={poster}
            alt={`${project.title}${project.category ? ` — ${project.category}` : ''}`}
            className="absolute inset-0 h-full w-full"
            imgClassName="transition-transform duration-[900ms] ease-editorial group-hover:scale-[1.035]"
            sizes={
              vertical
                ? '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'
                : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 66vw'
            }
          />

          <span className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/5 to-transparent opacity-90 transition-opacity duration-500" />

          {/* Play affordance */}
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-14 w-14 scale-90 items-center justify-center rounded-full border border-[color:var(--accent-rule)] bg-ink-950/45 text-banana opacity-0 backdrop-blur-[2px] transition-all duration-500 ease-editorial group-hover:scale-100 group-hover:border-banana group-hover:opacity-100">
              <Play className="ml-0.5 h-5 w-5 fill-current" strokeWidth={0} />
            </span>
          </span>

          {/* Corner meta */}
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
            <span className="absolute bottom-3 right-3 tabular text-[0.625rem] text-bone/70">
              {project.duration}
            </span>
          ) : null}

          {project.aspectRatio ? (
            <span className="absolute bottom-3 left-3 text-[0.625rem] uppercase tracking-wider2 text-bone/60">
              {project.aspectRatio} · {aspectLabel(project.aspectRatio)}
            </span>
          ) : null}
        </div>

        <div className="mt-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="display-sm text-bone transition-colors group-hover:text-white">
              {project.title}
            </h3>
            {project.description ? (
              <p className="mt-1.5 line-clamp-2 max-w-md text-sm leading-relaxed text-bone-muted">
                {project.description}
              </p>
            ) : null}
          </div>
          <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[color:var(--rule-strong)] text-bone-muted transition-colors group-hover:border-bone/50 group-hover:text-bone">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </button>

      {/* Campaign results are only rendered when the client confirmed them. */}
      {project.campaignResults.length > 0 ? (
        <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-[color:var(--rule)] bg-[color:var(--rule)]">
          {project.campaignResults.map((result, resultIndex) => (
            <div key={`${result.metric}-${resultIndex}`} className="bg-ink-850 px-3 py-2.5">
              <dd className="text-sm font-medium tabular text-bone">
                {result.value}
                {result.metric ? (
                  <span className="ml-1 text-[0.625rem] uppercase tracking-wider2 text-bone-muted">
                    {result.metric}
                  </span>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </article>
  );
}

/* -------------------------------------------------------------------- modal */

function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const embed = youTubeEmbedUrl(project.youtubeUrl, { autoplay: true });
  const watch = youTubeWatchUrl(project.youtubeUrl);
  const vertical = project.aspectRatio === '9:16' || project.aspectRatio === '4:5';

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-ink-950/[0.97] p-3 backdrop-blur-sm sm:items-center sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative my-auto w-full max-w-5xl"
        onClick={(event) => event.stopPropagation()}
      >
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
            <p className="eyebrow mb-2">
              {[project.category, project.year].filter(Boolean).join(' · ')}
            </p>
            <h3 id="project-modal-title" className="display-md text-bone">
              {project.title}
            </h3>

            {project.description ? (
              <p className="mt-3 text-sm leading-relaxed text-bone-dim">{project.description}</p>
            ) : null}

            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-[color:var(--rule)] pt-4 text-xs">
              {project.projectType ? (
                <Field label="Project type" value={project.projectType} />
              ) : null}
              {project.client ? <Field label="Client" value={project.client} /> : null}
              {project.aspectRatio ? (
                <Field label="Aspect ratio" value={project.aspectRatio} />
              ) : null}
              {project.duration ? <Field label="Duration" value={project.duration} /> : null}
            </dl>

            {project.credits.length > 0 ? (
              <div className="mt-4 border-t border-[color:var(--rule)] pt-4">
                <p className="mb-2 text-[0.5625rem] uppercase tracking-wider2 text-bone-muted">
                  Production
                </p>
                <ul className="flex flex-wrap gap-1.5">
                  {project.credits.map((credit) => (
                    <li
                      key={credit}
                      className="rounded-full border border-[color:var(--rule)] px-2.5 py-1 text-[0.6875rem] text-bone-dim"
                    >
                      {credit}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {project.campaignResults.length > 0 ? (
              <div className="mt-4 border-t border-[color:var(--rule)] pt-4">
                <p className="mb-2 text-[0.5625rem] uppercase tracking-wider2 text-bone-muted">
                  Campaign results
                </p>
                <dl className="space-y-1.5">
                  {project.campaignResults.map((result, index) => (
                    <div key={`${result.metric}-${index}`} className="flex items-baseline justify-between gap-4">
                      <dt className="text-xs text-bone-muted">{result.metric}</dt>
                      <dd className="text-sm tabular text-bone">{result.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}

            <div className="mt-6 flex flex-wrap gap-2">
              <a href="#inquiry" onClick={onClose} className="btn-primary btn-sm">
                Start a similar project
              </a>
              {watch ? (
                <a
                  href={watch}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost btn-sm"
                >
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
