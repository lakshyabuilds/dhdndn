/**
 * Brand marks. lucide-react deliberately ships no brand logos, so these are
 * inline SVG paths on a 24x24 grid, sized by className like any lucide icon.
 */

type IconProps = { className?: string };

export function InstagramIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function LinkedInIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6.5 0h3.8v1.71h.05a4.17 4.17 0 0 1 3.75-2.06c4 0 4.75 2.63 4.75 6.05V21h-4v-5.35c0-1.28-.02-2.92-1.78-2.92-1.78 0-2.05 1.39-2.05 2.83V21h-4V9Z" />
    </svg>
  );
}

export function UpworkIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M18.56 6.3c-2.2 0-3.9 1.43-4.62 3.77-1.03-1.58-1.83-3.48-2.28-5.07H9.06v6.7a2.16 2.16 0 1 1-4.3 0V6.3H2.14v5.4a0 0 0 0 0 0 0 4.79 4.79 0 0 0 9.56.36c.41.98.9 1.9 1.47 2.72L11.6 21h2.62l1.25-3.4c.9.6 1.95.94 3.09.94a5.28 5.28 0 0 0 0-10.56Zm0 8.14c-.97 0-1.88-.43-2.5-1.11l.35-.95.01-.03a4.7 4.7 0 0 1 .12-.34l.06-.16a4.16 4.16 0 1 1 1.96 2.59Z" />
    </svg>
  );
}
