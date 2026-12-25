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
        // Palet dari foto kapal: laut dalam, biru laguna logo, emas pelampung.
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

        // Netral bernada laut, menggantikan slate bawaan Tailwind.
        slate: {
          50: '#F5F8FB',
          100: '#EBF0F5',
          200: '#DAE2EA',
          300: '#B7C4D2',
          400: '#66788F',
          500: '#54667D',
          600: '#42526A',
          700: '#2D3E57',
          800: '#1A2C46',
          900: '#0A1E38',
          950: '#061224',
        },
        blue: {
          50: '#EFF6FC',
          100: '#DDEBF8',
          200: '#BBD7F0',
          300: '#87B9E3',
          400: '#4893CF',
          500: '#1C75BF',
          600: '#0B5EA8',
          700: '#084882',
          800: '#0B3861',
          900: '#0A1E38',
          950: '#061224',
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
        hero: ['clamp(2.9rem, 7.4vw, 7.5rem)', { lineHeight: '0.95', letterSpacing: '-0.045em' }],
        display: ['clamp(2.3rem, 5vw, 4.75rem)', { lineHeight: '1', letterSpacing: '-0.04em' }],
        title: ['clamp(1.85rem, 3.2vw, 3rem)', { lineHeight: '1.05', letterSpacing: '-0.034em' }],
        lead: ['clamp(1.125rem, 1.45vw, 1.5rem)', { lineHeight: '1.42', letterSpacing: '-0.008em' }],
        'dashboard-title': ['clamp(1.75rem, 2.5vw, 2.5rem)', { lineHeight: '1.1', letterSpacing: '-0.024em' }],
        'page-title': ['clamp(1.85rem, 2.6vw, 2.6rem)', { lineHeight: '1.06', letterSpacing: '-0.034em' }],
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '8px',
        md: '10px',
        lg: '12px',
        xl: '16px',
        '2xl': '20px',
        '3xl': '28px',
        window: 'var(--window)',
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
        // `wide` = judul besar, rapat dan tenang; `semiwide` = judul kecil.
        '.wide': { 'font-weight': '500', 'letter-spacing': '-0.038em' },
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
