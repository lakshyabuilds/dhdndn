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
}: {
  section?: SectionSetting;
  tools: PipelineTool[];
}) {
  if (tools.length === 0) return null;

  /* Rendered twice: the track is translated by exactly half its width, so the
     second copy is already in position when the first leaves the viewport.
     The copy is aria-hidden; a screen reader hears each tool once. */
  const track = (copy: string) => (
    <div className="flex shrink-0 items-center" key={copy}>
      {tools.map((tool) => (
        <span key={`${copy}-${tool.slug}`} className="flex items-center">
          <span className="whitespace-nowrap px-5 text-[0.9375rem] font-medium text-white/70">
            {tool.name}
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-banana" aria-hidden />
        </span>
      ))}
    </div>
  );

  return (
    <section id="pipeline" className="overflow-hidden">
      <SectionHead
        eyebrow={section?.eyebrow || 'Our pipeline'}
        heading={section?.heading || 'AI tools, human craft.'}
        description={section?.description}
      />

      <div className="relative mt-8 overflow-hidden border-y border-white/[0.07] bg-white/[0.015] py-5">
        <div className="ticker-track" aria-label={`Tools: ${tools.map((t) => t.name).join(', ')}`}>
          {track('a')}
          {track('b')}
        </div>
      </div>
    </section>
  );
}
