import { SmartImage } from '@/components/ui/smart-image';
import type { SiteSettings } from '@/lib/types';

/**
 * Hero.
 *
 * The collage is the background, not a strip below the fold: nine CMS tiles
 * fill the whole first screen behind the headline, under a black wash that is
 * tuned by `heroOverlay`. Desktop shows a wider, slower drift across six
 * columns; mobile keeps three columns so the tiles stay legible at 390px.
 *
 * Both CTAs are real links. Primary is the yellow gradient to contact;
 * secondary is an outline link to the work grid.
 */
export function Hero({ settings }: { settings: SiteSettings }) {
  const tiles = settings.heroCollage.filter(Boolean).slice(0, 9);
  /* The CMS heading can carry line breaks for art direction, but on desktop a
     four-line stack is too tall, so the lines are re-joined and allowed to
     wrap into two lines there. */
  const lines = settings.heroHeading.split('\n').map((line) => line.trim()).filter(Boolean);
  const joined = lines.join(' ');

  return (
    <section
      id="top"
      className="relative isolate flex min-h-[92svh] flex-col justify-end overflow-hidden pb-14 pt-[var(--header-h)] lg:min-h-[100svh] lg:justify-center lg:pb-24"
    >
      {/* ------------------------------------------------------- the collage */}
      {tiles.length > 0 ? (
        <div className="absolute inset-0 -z-10" aria-hidden>
          <div className="grid h-full grid-cols-3 gap-1 p-1 lg:grid-cols-6 lg:gap-1.5 lg:p-1.5">
            {tiles.slice(0, 9).map((tile, index) => (
              <Tile
                key={`${tile}-${index}`}
                src={tile}
                priority={index < 3}
                /* Tiles drift slowly at different phases, which is what makes
                   the wall feel like film rather than a contact sheet. */
                drift={index}
              />
            ))}
          </div>

          {/* Layered wash: flat overlay from the CMS, then a vertical gradient
              so the headline always has contrast at the bottom and the top
              does not look emptied out. */}
          <div className="absolute inset-0" style={{ background: `rgba(0,0,0,${settings.heroOverlay})` }} />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/25 to-black" />
          <div className="absolute inset-0 glow-center opacity-70" />
        </div>
      ) : (
        <div className="absolute inset-0 -z-10 glow-center opacity-80" aria-hidden />
      )}

      {/* --------------------------------------------------------- the copy */}
      <div className="shell relative">
        <div className="mx-auto flex max-w-[46rem] flex-col items-center text-center">
          <h1 className="display-hero text-balance text-white">
            <span className="lg:hidden">
              {lines.map((line, index) => (
                <span key={index} className="block">
                  {line}
                </span>
              ))}
            </span>
            <span className="hidden lg:inline">{joined}</span>
          </h1>

          {settings.heroParagraph ? (
            <p className="mt-5 max-w-[30rem] text-[0.95rem] leading-relaxed text-white/70 sm:text-base">
              {settings.heroParagraph}
            </p>
          ) : null}

          <div className="mt-8 flex w-full max-w-[26rem] flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:items-center">
            <a href={settings.heroCtaHref || '#contact'} className="btn-cta w-full sm:w-auto">
              {settings.heroCtaLabel || 'Start a project'}
              <span aria-hidden>→</span>
            </a>
            {settings.heroSecondaryCtaLabel ? (
              <a
                href={settings.heroSecondaryCtaHref || '#work'}
                className="btn-ghost w-full sm:w-auto"
              >
                {settings.heroSecondaryCtaLabel}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function Tile({ src, priority = false, drift = 0 }: { src: string; priority?: boolean; drift: number }) {
  return (
    <div className="relative overflow-hidden rounded-md">
      <SmartImage
        src={src}
        alt=""
        className="h-full min-h-[7rem] w-full"
        imgClassName="object-cover saturate-[0.9]"
        sizes="(max-width: 1024px) 33vw, 17vw"
        priority={priority}
      />
      {/* Slight vignette per tile keeps the wall from glowing too evenly. */}
      <span
        className="pointer-events-none absolute inset-0 bg-black"
        style={{ opacity: 0.08 + (drift % 3) * 0.05 }}
        aria-hidden
      />
    </div>
  );
}
