/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        /* Near-black foundation. Never a bright surface, never a light theme. */
        base: {
          DEFAULT: '#000000',
          card: '#0D0D0F',
          raised: '#141214',
          line: '#292629',
        },
        text: {
          DEFAULT: '#FFFFFF',
          muted: '#A09BA2',
          dim: '#6E686F',
        },

        /* Banana yellow. Replaces the reference's magenta everywhere it appears:
           buttons, active filters, statistics, glow, highlights, icons.
           Used selectively — the page is black first, yellow is the emphasis. */
        banana: {
          DEFAULT: '#FFE135',
          bright: '#FFF078',
          butter: '#FFF1A8',
          gold: '#F3C63D',
          deep: '#D5A51D',
          muted: '#A98518',
          shadow: '#51400D',
          ink: '#161205',
        },
      },
      fontFamily: {
        sans: ['var(--font-body)', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      maxWidth: {
        shell: '82rem',
      },
      borderRadius: {
        card: '1.5rem',
        panel: '2rem',
        pill: '999px',
      },
      transitionTimingFunction: {
        glide: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      animation: {
        ticker: 'ticker 42s linear infinite',
      },
      keyframes: {
        ticker: {
          from: { transform: 'translate3d(0, 0, 0)' },
          to: { transform: 'translate3d(-50%, 0, 0)' },
        },
      },
    },
  },
  plugins: [],
};
