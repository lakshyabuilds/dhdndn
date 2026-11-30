/**
 * Shared editorial section header:
 *   [index]  EYEBROW                                heading
 *
 * The index number and hairline give the page its production-slate rhythm
 * without adding decoration.
 */
export function SectionHeading({
  index,
  eyebrow,
  heading,
  description,
  align = 'left',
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
    <div
      className={`section-head ${centered ? 'items-center text-center' : ''} ${className}`}
    >
      <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className={`max-w-2xl ${centered ? 'mx-auto' : ''}`}>
          <div
            className={`mb-5 flex items-center gap-3 ${centered ? 'justify-center' : ''}`}
          >
            {index ? (
              <span className="tabular text-[0.625rem] font-semibold tracking-wider2 text-banana">
                {index}
              </span>
            ) : null}
            {index && eyebrow ? <span className="accent-rule" /> : null}
            {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
          </div>

          {heading ? (
            <h2 className="display-lg max-w-[18ch] text-balance text-bone">{heading}</h2>
          ) : null}
        </div>

        {action && !centered ? <div className="shrink-0 sm:pt-2">{action}</div> : null}
      </div>

      {description ? (
        <p className={`body-copy max-w-xl ${centered ? 'mx-auto' : ''}`}>{description}</p>
      ) : (
        <span className="rule-fade mt-1 block w-full max-w-xl" aria-hidden />
      )}

      {action && centered ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
