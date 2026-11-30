import { SmartImage } from '@/components/ui/smart-image';
import type { SiteSettings } from '@/lib/types';

/**
 * Hero.
 *
 * A nine-tile collage behind a four-line headline. The tiles are individual
 * images, each replaceable from the CMS — not one generated collage cropped
 * into slots. The first row loads eagerly because it is the first screen;
 * the rest are lazy.
 *
 * The heading is authored with real line breaks (the CMS field contains them),
 * which is how the reference gets "Cinematic AI / ads / built to / convert."
 * on a phone without fighting word-wrap.
 */
export function Hero({ settings }: { settings: SiteSettings }) {
  const tiles = settings.heroCollage.slice(0, 9);
  const lines = settings.heroHeading.split('\n').filter(Boolean);

  return (
    <section id="top" className="relative isolate overflow-hidden pb-14 pt-[var(--header-h)]">
      {/* ------------------------------------------------------- the collage */}
      {tiles.length > 0 ? (
        <div className="absolute inset-0 -z-10">
          <div className="grid h-full grid-cols-3 gap-1.5 p-1.5 opacity-90">
            {tiles.slice(0, 3).map((tile, index) => (
              <Tile key={`row1-${index}`} src={tile} priority />
            ))}
            {tiles.slice(3, 6).map((tile, index) => (
              <Tile key={`row2-${index}`} src={tile} />
            ))}
            {tiles.length <= 6
              ? null
              : tiles.slice(6, 9).map((tile, index) => <Tile key={`row3-${index}`} src={tile} />)}
          </div>

          {/* Overlay strength is a CMS number, so the headline contrast can be
              tuned without a code change. */}
          <div
            className="absolute inset-0"
            style={{ background: `rgba(0,0,0,${settings.heroOverlay})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black" />
        </div>
      ) : null}

      {/* --------------------------------------------------------- the copy */}
      <div className="mx-auto flex max-w-shell flex-col items-center px-5 pt-10 text-center sm:pt-16">
        <h1 className="display-hero text-white">
          {lines.map((line, index) => (
            <span key={index} className="block">
              {line}
            </span>
          ))}
        </h1>

        {settings.heroParagraph ? (
          <p className="mt-6 max-w-[22rem] text-[0.95rem] leading-relaxed text-white/75 sm:max-w-md sm:text-base">
            {settings.heroParagraph}
          </p>
        ) : null}

        <a href={settings.heroCtaHref} className="btn-cta mt-8 w-full max-w-[19rem]">
          {settings.heroCtaLabel}
        </a>
      </div>

      <div className="min-h-[18rem] sm:min-h-[22rem]" aria-hidden />
    </section>
  );
}

function Tile({ src, priority = false }: { src: string; priority?: boolean }) {
  return (
    <SmartImage
      src={src}
      alt=""
      className="h-full min-h-[9rem] w-full rounded-lg"
      imgClassName="object-cover"
      sizes="33vw"
      priority={priority}
    />
  );
}
