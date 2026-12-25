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
        // Satu keluarga biru; `flag` satu-satunya warna hangat, untuk soal ragu.
        hull: { DEFAULT: token('hull'), deep: token('hull-deep') },
        brass: { DEFAULT: token('brass'), wash: token('brass-wash') },
        signal: {
          DEFAULT: token('signal'),
          dark: token('signal-dark'),
          soft: token('signal-soft'),
        },
        flagred: token('flag-red'),
        flag: token('flag'),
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

        // Netral bernada laut, menggantikan slate bawaan Tailwind.
        slate: {
          50: '#F6F9FE',
          100: '#EBF1FA',
          200: '#DCE5F1',
          300: '#B8C7DC',
          400: '#647A9C',
          500: '#526788',
          600: '#415471',
          700: '#2C3F5E',
          800: '#1A2D4E',
          900: '#0B1F3F',
          950: '#07142C',
        },
        blue: {
          50: '#EFF5FE',
          100: '#DDEAFD',
          200: '#BAD3FA',
          300: '#86B1F5',
          400: '#4B87EA',
          500: '#2468DF',
          600: '#1554D1',
          700: '#0F3EA0',
          800: '#0E3179',
          900: '#0B1F3F',
          950: '#07142C',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        heading: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.75rem', { lineHeight: '1.4' }],
        xs: ['0.8125rem', { lineHeight: '1.5' }],
        sm: ['0.9375rem', { lineHeight: '1.55' }],
        base: ['1.0625rem', { lineHeight: '1.6' }],
        // Skala tampilan. Lebar huruf diatur terpisah lewat util `wide`.
        hero: ['clamp(2.2rem, max(min(10.8vw, 3.4rem), 6.9vw), 7rem)', { lineHeight: '0.98', letterSpacing: '-0.048em' }],
        display: ['clamp(2.15rem, 4.7vw, 4.6rem)', { lineHeight: '1.02', letterSpacing: '-0.042em' }],
        title: ['clamp(1.75rem, 2.9vw, 2.75rem)', { lineHeight: '1.08', letterSpacing: '-0.034em' }],
        lead: ['clamp(1.125rem, 1.45vw, 1.5rem)', { lineHeight: '1.42', letterSpacing: '-0.008em' }],
        'dashboard-title': ['clamp(1.75rem, 2.5vw, 2.5rem)', { lineHeight: '1.1', letterSpacing: '-0.024em' }],
        'page-title': ['clamp(1.7rem, 2.3vw, 2.2rem)', { lineHeight: '1.12', letterSpacing: '-0.026em' }],
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '8px',
        md: '10px',
        lg: '12px',
        xl: '14px',
        '2xl': '18px',
        '3xl': '24px',
        window: 'var(--window)',
      },
      maxWidth: { page: '96rem' },
      transitionTimingFunction: {
        hoist: 'cubic-bezier(0.16, 1, 0.3, 1)',
        swap: 'cubic-bezier(0.65, 0, 0.35, 1)',
      },
    },
  },
  plugins: [
    plugin(({ addUtilities }) => {
      addUtilities({
        // `wide` = judul; `semiwide` = judul kecil.
        '.wide': { 'font-weight': '640', 'letter-spacing': '-0.036em' },
        '.semiwide': { 'font-weight': '600', 'letter-spacing': '-0.022em' },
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
