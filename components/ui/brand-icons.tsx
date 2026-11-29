/**
 * Brand glyphs.
 *
 * Lucide removed brand icons, and pulling a second icon package in for three
 * marks is not worth the bundle. These are minimal, monochrome paths that
 * inherit `currentColor` and behave like the Lucide icons around them.
 */

type IconProps = { className?: string };

export function InstagramIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function YouTubeIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="M10.5 9.4l5 2.6-5 2.6V9.4z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function LinkedInIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M7.5 10.5V16" />
      <circle cx="7.5" cy="7.8" r="0.9" fill="currentColor" stroke="none" />
      <path d="M11.5 16v-3.1a2.4 2.4 0 0 1 4.8 0V16" />
      <path d="M11.5 10.6V16" />
    </svg>
  );
}

export function WhatsAppIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.4-4.3A8.5 8.5 0 1 1 20.5 11.6z" />
      <path d="M9 8.9c.4-.1.8 0 1 .4l.7 1.2c.1.3.1.6-.1.8l-.4.4c.6 1.2 1.6 2.1 2.8 2.7l.4-.5c.2-.2.5-.3.8-.1l1.2.7c.4.2.5.6.4 1-.2.7-.9 1.2-1.6 1.2-2.7 0-6-3.2-6-5.9 0-.7.4-1.4.8-1.9z" />
    </svg>
  );
}
