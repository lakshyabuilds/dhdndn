/**
 * The standard section heading: small muted eyebrow, large centred heading,
 * optional muted description, optional banana glow behind it.
 *
 * The heading may contain a `{highlight}` placeholder, which is rendered in a
 * banana-yellow inline mark. That is how "Not just AI videos. Real results."
 * gets its yellow block without splitting the copy into two CMS fields.
 */
export function SectionHead({
  eyebrow,
  heading,
  description,
  glow = false,
  glowStrong = false,
  align = 'center',
  highlight,
}: {
  eyebrow?: string;
  heading?: string;
  description?: string;
  glow?: boolean;
  glowStrong?: boolean;
  align?: 'center' | 'left';
  /** The phrase that replaces {highlight}, e.g. "Real results." */
  highlight?: string;
}) {
  if (!heading && !eyebrow) return null;

  const parts = (heading ?? '').split('{highlight}');
  const centred = align === 'center';
  /* A highlighted heading needs looser leading than a plain one, because the
     highlight is a solid block and would otherwise touch the line above. */
  const hasHighlight = parts.length > 1 && Boolean(highlight);

  return (
    <div className={`relative ${glow ? (glowStrong ? 'glow glow-strong' : 'glow') : ''} ${centred ? 'text-center' : ''}`}>
      <div className={`shell relative z-10`}>
        <div className={`mx-auto max-w-3xl ${centred ? '' : 'ml-0 mr-auto text-left'}`}>
          {/* inline-flex needs its parent to centre it; a bare <p> would sit
              left even in a text-center block. */}
          {eyebrow ? (
            <p className={centred ? 'flex justify-center' : ''}>
              <span className="eyebrow">{eyebrow}</span>
            </p>
          ) : null}

          {heading ? (
            <h2
              className={`${eyebrow ? 'mt-3' : ''} display-lg text-balance text-white ${
                hasHighlight ? 'has-hl' : ''
              }`}
              /* The highlight is a solid block; `.has-hl` gives the line box
                 room for it so it cannot overlap the line above. */
            >
              {parts.map((part, index) => {
                /* Splitting "…videos. {highlight}" leaves a trailing empty
                   segment after the mark. Rendering it produced a stray empty
                   <span> in the heading, so empty parts are skipped. */
                const hasMark = index < parts.length - 1 && Boolean(highlight);
                if (!part.trim() && !hasMark) return null;
                return (
                  <span key={index}>
                    {part}
                    {hasMark ? (
                      <span className="hl">{highlight}</span>
                    ) : null}
                  </span>
                );
              })}
            </h2>
          ) : null}

          {description ? (
            <p className={`lede mt-4 max-w-xl ${centred ? 'mx-auto' : ''}`}>{description}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
