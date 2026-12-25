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
        // Palet inti: warna bendera isyarat, langit, dan lambung kapal.
        hull: { DEFAULT: token('hull'), deep: token('hull-deep') },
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

        // Skala netral bernada laut, menggantikan slate bawaan Tailwind.
        slate: {
          50: '#F3F7FA',
          100: '#E8EFF5',
          200: '#D4DFE9',
          300: '#B4C4D4',
          400: '#67798F',
          500: '#52657D',
          600: '#415570',
          700: '#2C3F5C',
          800: '#1A2E4F',
          900: '#0A2147',
          950: '#061634',
        },
        blue: {
          50: '#EEF6FD',
          100: '#DCEDFA',
          200: '#BFE1F8',
          300: '#93CBF2',
          400: '#5AA6E6',
          500: '#2A72D4',
          600: '#0B49BD',
          700: '#093B9A',
          800: '#0A2F78',
          900: '#0A2147',
          950: '#061634',
        },
      },
      fontFamily: {
        sans: ['var(--font-archivo)', 'Arial', 'sans-serif'],
        heading: ['var(--font-archivo)', 'Arial', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.75rem', { lineHeight: '1.4' }],
        xs: ['0.8125rem', { lineHeight: '1.5' }],
        sm: ['0.9375rem', { lineHeight: '1.55' }],
        base: ['1.0625rem', { lineHeight: '1.6' }],
        // Skala tampilan. Lebar huruf diatur terpisah lewat util `wide`.
        hero: ['clamp(3.1rem, 10.25vw, 12.4rem)', { lineHeight: '0.9', letterSpacing: '-0.042em' }],
        display: ['clamp(2.35rem, 5.1vw, 5.75rem)', { lineHeight: '0.98', letterSpacing: '-0.032em' }],
        title: ['clamp(1.75rem, 3vw, 3rem)', { lineHeight: '1.06', letterSpacing: '-0.024em' }],
        lead: ['clamp(1.125rem, 1.45vw, 1.5rem)', { lineHeight: '1.42', letterSpacing: '-0.008em' }],
        'dashboard-title': ['clamp(1.75rem, 2.5vw, 2.5rem)', { lineHeight: '1.1', letterSpacing: '-0.024em' }],
        'page-title': ['clamp(1.625rem, 2.1vw, 2.125rem)', { lineHeight: '1.12', letterSpacing: '-0.022em' }],
      },
      borderRadius: {
        // Bendera bersudut tajam, jadi sudut antarmuka dibuat kecil.
        sm: '2px',
        DEFAULT: '3px',
        md: '4px',
        lg: '5px',
        xl: '6px',
        '2xl': '8px',
        '3xl': '10px',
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
        // Lebar huruf Archivo: `wide` untuk judul, seperti nama kapal di lambung.
        '.wide': { 'font-stretch': '125%' },
        '.semiwide': { 'font-stretch': '112%' },
        '.narrow': { 'font-stretch': '88%' },
        '.font-data': {
          'font-variant-numeric': 'tabular-nums',
          'font-feature-settings': '"tnum"',
        },
      });
    }),
  ],
};

export default config;
