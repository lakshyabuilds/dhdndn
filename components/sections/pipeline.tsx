import { SectionHead } from '@/components/sections/section-head';
import type { PipelineTool, SectionSetting } from '@/lib/types';

/**
 * Pipeline ticker.
 *
 * One duplicated track translated by half its own width — seamless, GPU-only,
 * no JS. The duplicate is aria-hidden so a screen reader hears each tool once.
 */
export function Pipeline({
  section,
  tools,
  speed = 42,
}: {
  section?: SectionSetting;
  tools: PipelineTool[];
  /** Seconds per loop. Overridable from the CMS. */
  speed?: number;
}) {
  if (tools.length === 0) return null;

  /* Rendered twice: the track is translated by exactly half its width, so the
     second copy is already in position when the first leaves the viewport.
     The copy is aria-hidden; a screen reader hears each tool once. */
  const track = (copy: string) => (
    <div className="flex shrink-0 items-center" key={copy}>
      {tools.map((tool) => (
        <span key={`${copy}-${tool.slug}`} className="flex items-center">
          <span className="whitespace-nowrap px-6 text-[1rem] font-medium text-white/70 lg:px-8 lg:text-[1.125rem]">
            {tool.name}
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-banana" aria-hidden />
        </span>
      ))}
    </div>
  );

  return (
    <section id="pipeline" className="overflow-hidden py-[var(--section-y)]">
      <SectionHead
        eyebrow={section?.eyebrow || 'Our pipeline'}
        heading={section?.heading || 'AI tools, human craft.'}
        description={section?.description}
      />

      <div className="ticker-wrap relative mt-10 overflow-hidden border-y border-white/[0.07] bg-white/[0.015] py-6 lg:mt-14 lg:py-7">
        <div
          className="ticker-track"
          style={{ animationDuration: `${speed}s` }}
          aria-label={`Tools: ${tools.map((t) => t.name).join(', ')}`}
        >
          {track('a')}
          {track('b')}
        </div>
      </div>
    </section>
  );
}
