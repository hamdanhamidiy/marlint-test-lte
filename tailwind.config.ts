import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';

/** Warna dari CSS variable di globals.css, supaya opasitas (`/20`) tetap jalan. */
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: [
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Palet dari logo LTE Cruise: indigo kapal, biru laguna, kuningan untuk hiasan.
        hull: { DEFAULT: token('hull'), deep: token('hull-deep') },
        brass: { DEFAULT: token('brass'), wash: token('brass-wash') },
        signal: {
          DEFAULT: token('signal'),
          dark: token('signal-dark'),
          soft: token('signal-soft'),
        },
        flagred: token('flag-red'),
        buoy: { DEFAULT: token('buoy'), dark: token('buoy-dark'), wash: token('buoy-wash') },
        sky: {
          50: token('sky-50'),
          100: token('sky-100'),
          200: token('sky-200'),
          300: token('sky-300'),
          400: token('sky-400'),
        },
        fog: token('fog'),
        line: token('line'),
        ink: { DEFAULT: token('hull'), 2: token('ink-2'), 3: token('ink-3') },
        pass: { DEFAULT: token('pass'), wash: token('pass-wash') },
        warn: { DEFAULT: token('warn'), wash: token('warn-wash') },
        fail: { DEFAULT: token('fail'), wash: token('fail-wash') },

        // Netral bernada indigo, menggantikan slate bawaan Tailwind.
        slate: {
          50: '#F6F7FB',
          100: '#ECEEF6',
          200: '#DCDFEC',
          300: '#BCC1D8',
          400: '#6E7495',
          500: '#5A607F',
          600: '#474D6C',
          700: '#333957',
          800: '#222842',
          900: '#13183F',
          950: '#0B0F2E',
        },
        blue: {
          50: '#F1F1FB',
          100: '#E3E3F6',
          200: '#C9C9EE',
          300: '#A3A3E0',
          400: '#7373CC',
          500: '#4E4EB0',
          600: '#3B3B98',
          700: '#30307F',
          800: '#262666',
          900: '#13183F',
          950: '#0B0F2E',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        heading: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
      },
      fontSize: {
        '2xs': ['0.75rem', { lineHeight: '1.4' }],
        xs: ['0.8125rem', { lineHeight: '1.5' }],
        sm: ['0.9375rem', { lineHeight: '1.55' }],
        base: ['1.0625rem', { lineHeight: '1.6' }],
        // Skala tampilan. Lebar huruf diatur terpisah lewat util `wide`.
        hero: ['clamp(3rem, 7.6vw, 8.75rem)', { lineHeight: '0.94', letterSpacing: '-0.025em' }],
        display: ['clamp(2.4rem, 4.6vw, 5rem)', { lineHeight: '1', letterSpacing: '-0.02em' }],
        title: ['clamp(1.9rem, 3vw, 3.1rem)', { lineHeight: '1.06', letterSpacing: '-0.015em' }],
        lead: ['clamp(1.125rem, 1.45vw, 1.5rem)', { lineHeight: '1.42', letterSpacing: '-0.008em' }],
        'dashboard-title': ['clamp(1.75rem, 2.5vw, 2.5rem)', { lineHeight: '1.1', letterSpacing: '-0.024em' }],
        'page-title': ['clamp(1.625rem, 2.1vw, 2.125rem)', { lineHeight: '1.12', letterSpacing: '-0.022em' }],
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        md: '8px',
        lg: '10px',
        xl: '14px',
        '2xl': '18px',
        '3xl': '24px',
      },
      maxWidth: { page: '110rem' },
      transitionTimingFunction: {
        hoist: 'cubic-bezier(0.16, 1, 0.3, 1)',
        swap: 'cubic-bezier(0.65, 0, 0.35, 1)',
      },
    },
  },
  plugins: [
    plugin(({ addUtilities }) => {
      addUtilities({
        // `wide` = judul dengan huruf serif Cormorant; `semiwide` = judul kecil sans.
        '.wide': { 'font-family': 'var(--font-display), Georgia, serif', 'font-weight': '600', 'letter-spacing': '-0.012em' },
        '.semiwide': { 'font-weight': '700', 'letter-spacing': '-0.015em' },
        '.narrow': { 'letter-spacing': '0' },
        '.font-data': {
          'font-variant-numeric': 'tabular-nums',
          'font-feature-settings': '"tnum"',
        },
      });
    }),
  ],
};

export default config;
