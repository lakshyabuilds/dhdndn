/**
 * Section header, to their reference.
 *
 * Their pattern, which I am matching exactly:
 *
 *            Our work                        <- small muted label, centered
 *
 *      Creatives built around                 <- large sentence-case headline
 *      one buyer pain point.                     (two lines, centered, tight)
 *
 *           Supporting line.                  <- muted, centered, max ~52ch
 *
 * Centered, stacked, no index numbers, no hairline rules, no uppercase
 * tracked-out labels. The restraint is the design.
 */
export function SectionHeading({
  eyebrow,
  heading,
  description,
  align = 'center',
  action,
  className = '',
}: {
  index?: string;
  eyebrow?: string;
  heading?: string;
  description?: string;
  align?: 'left' | 'center';
  action?: React.ReactNode;
  className?: string;
}) {
  const centered = align === 'center';

  return (
    <div className={`mb-10 sm:mb-14 ${centered ? 'text-center' : ''} ${className}`}>
      <div className={centered ? 'mx-auto max-w-3xl' : 'max-w-3xl'}>
        {eyebrow ? (
          <p className="text-[0.8125rem] font-medium tracking-wide text-bone-muted/80">
            {eyebrow}
          </p>
        ) : null}

        {heading ? (
          <h2 className={`${eyebrow ? 'mt-3.5' : ''} display-lg text-balance text-bone`}>
            {heading}
          </h2>
        ) : null}

        {description ? (
          <p
            className={`mt-4 text-[0.9375rem] leading-relaxed text-bone-muted sm:text-base ${
              centered ? 'mx-auto max-w-xl' : 'max-w-xl'
            }`}
          >
            {description}
          </p>
        ) : null}
      </div>

      {action ? <div className={`mt-6 ${centered ? 'flex justify-center' : ''}`}>{action}</div> : null}
    </div>
  );
}
