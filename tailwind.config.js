/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Cinematic monochrome palette. Black -> charcoal -> graphite -> off-white.
        ink: {
          DEFAULT: '#08080A',
          950: '#050506',
          900: '#08080A',
          850: '#0C0C0F',
          800: '#111114',
          750: '#16161A',
          700: '#1B1B20',
          600: '#26262C',
          500: '#35353D',
          400: '#4A4A53',
          300: '#6B6B75',
        },
        bone: {
          DEFAULT: '#F2F0EB',
          soft: '#E4E0D8',
          dim: '#B9B4AA',
          muted: '#8E8A81',
        },
        // Banana yellow — the single accent.
        // Used only for markers, state and focus. Never for large fills,
        // never for body copy, never as a gradient partner.
        banana: {
          DEFAULT: '#F5E14A',
          light: '#FBF0A0',
          deep: '#D9C130',
          ink: '#2A2405',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Impact', 'Haettenschweiler', 'sans-serif'],
        sans: ['var(--font-body)', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      letterSpacing: {
        tightest: '-0.045em',
        wider2: '0.16em',
        wider3: '0.24em',
      },
      maxWidth: {
        content: '84rem',
        prose: '44rem',
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
