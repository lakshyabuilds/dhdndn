import { SectionHead } from '@/components/sections/section-head';
import { SmartImage } from '@/components/ui/smart-image';
import { InstagramIcon, LinkedInIcon } from '@/components/ui/brand-icons';
import type { Founder, SectionSetting } from '@/lib/types';

/**
 * Founders.
 *
 * A large portrait per person, a quote, and a two-column stat grid — stacked
 * vertically on mobile, exactly as the reference does it. The portrait has a
 * dark gradient over its lower third so the name stays legible on any photo.
 */
export function Founders({
  section,
  founders,
  focusX,
  focusY,
}: {
  section?: SectionSetting;
  founders: Founder[];
  focusX?: number;
  focusY?: number;
}) {
  if (founders.length === 0) return null;

  return (
    <section id="founders" className="py-[var(--section-y)]">
      <SectionHead
        eyebrow={section?.eyebrow || 'About us'}
        heading={section?.heading || 'Meet the founders.'}
        description={section?.description}
        glow
      />

      <div className="shell mt-10 grid gap-4 sm:mt-14 sm:grid-cols-2 lg:gap-6">
        {founders.map((founder, index) => (
          <article
            key={founder.slug}
            data-reveal
            data-reveal-delay={index * 60}
            className="card-raised overflow-hidden rounded-panel"
          >
            <div className="relative">
              <SmartImage
                src={founder.portrait}
                srcMobile={founder.portraitMobile || undefined}
                alt={founder.alt}
                focusX={founder.focusX ?? focusX}
                focusY={founder.focusY ?? focusY}
                className="aspect-[4/5] w-full"
                imgClassName="object-cover"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 45vw, 30vw"
              />

              <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/90 to-transparent" />

              <div className="absolute right-3 top-3 flex gap-2">
                {founder.instagram ? (
                  <a
                    href={founder.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${founder.name} on Instagram`}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25"
                  >
                    <InstagramIcon className="h-4 w-4" />
                  </a>
                ) : null}
                {founder.linkedin ? (
                  <a
                    href={founder.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${founder.name} on LinkedIn`}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25"
                  >
                    <LinkedInIcon className="h-4 w-4" />
                  </a>
                ) : null}
              </div>

              <div className="absolute inset-x-0 bottom-0 p-5 lg:p-6">
                {founder.role ? (
                  <p className="text-[0.6875rem] text-banana">{founder.role}</p>
                ) : null}
                <p className="mt-1 display-sm text-white">{founder.name}</p>
              </div>
            </div>

            <div className="bg-black/40 p-5 lg:p-6">
              {founder.quote ? (
                <blockquote className="text-[0.9375rem] leading-relaxed text-white">
                  “{founder.quote}”
                </blockquote>
              ) : null}

              {founder.stats.length > 0 ? (
                <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 border-t border-white/[0.08] pt-4">
                  {founder.stats.map((stat) => (
                    <div key={`${stat.value}-${stat.label}`}>
                      <dt className="sr-only">{stat.label}</dt>
                      <dd>
                        <span
                          className={`display block text-[1.35rem] leading-none ${
                            stat.accent ? 'text-banana' : 'text-white'
                          }`}
                        >
                          {stat.value}
                        </span>
                        <span className="mt-1 block text-[0.6875rem] leading-snug text-text-muted">
                          {stat.label}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
