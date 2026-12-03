import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        lte: {
          navy: "#0A1A36",
          "navy-deep": "#071226",
          "navy-mid": "#122B59",
          blue: "#0B56B3",
          "blue-hover": "#08428C",
          ocean: "#008CD2",
          ice: "#F4F7FB",
          mist: "#EBF2FC",
          border: "#E2E8F0",
        },
        marine: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#3b82f6",
          500: "#008cd2",
          600: "#0b56b3",
          700: "#08428c",
          800: "#122b59",
          900: "#0a1a36",
          950: "#071226",
        },
        navy: {
          800: "#122b59",
          900: "#0a1a36",
          950: "#071226",
        },
        ocean: {
          deep: "#0A1A36",
          surface: "#122B59",
          light: "#008CD2",
          glow: "#38BDF8",
        },
        gold: {
          400: "#FBBF24",
          500: "#F59E0B",
          600: "#D97706",
        },
        surface: {
          primary: "#071226",
          elevated: "#0A1A36",
          card: "#122B59",
          border: "#1E3A6E",
        }
      },
      fontFamily: {
        sans: [
          "var(--font-inter)",
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif"
        ],
        heading: [
          "var(--font-jakarta)",
          "Plus Jakarta Sans",
          "var(--font-inter)",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif"
        ],
        display: [
          "var(--font-jakarta)",
          "Plus Jakarta Sans",
          "var(--font-inter)",
          "sans-serif"
        ],
        body: [
          "var(--font-inter)",
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif"
        ],
        mono: [
          "var(--font-mono)",
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace"
        ],
      },
      animation: {
        "pulse-slow": "pulse 3.5s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-up": "fade-up 0.65s cubic-bezier(0.16, 1, 0.3, 1) both",
        "marquee": "marquee-scroll 36s linear infinite",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "marquee-scroll": {
          "0%": { transform: "translate3d(0%, 0, 0)" },
          "100%": { transform: "translate3d(-50%, 0, 0)" },
        },
      }
    },
  },
  plugins: [],
};
export default config;
