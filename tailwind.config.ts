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
          navy: "#081B32",
          "navy-deep": "#051222",
          "navy-mid": "#102A43",
          blue: "#0284C7",
          "blue-hover": "#0369A1",
          ocean: "#0284C7",
          ice: "#F5F7FA",
          canvas: "#F5F7FA",
          mist: "#EFF6FF",
          border: "#E2E8F0",
        },
        marine: {
          50: "#f0f9ff",
          100: "#e0f2fe",
          200: "#bae6fd",
          300: "#7dd3fc",
          400: "#38bdf8",
          500: "#0ea5e9",
          600: "#0284c7",
          700: "#0369a1",
          800: "#102a43",
          900: "#081b32",
          950: "#051222",
        },
        navy: {
          800: "#102A43",
          900: "#081B32",
          950: "#051222",
        },
        ocean: {
          deep: "#081B32",
          surface: "#102A43",
          light: "#0284C7",
          glow: "#38BDF8",
        },
        semantic: {
          success: "#15803D",
          warning: "#B45309",
          error: "#B91C1C",
        },
        gold: {
          400: "#FBBF24",
          500: "#F59E0B",
          600: "#D97706",
        },
        surface: {
          primary: "#051222",
          elevated: "#081B32",
          card: "#102A43",
          border: "#1E3A5F",
        },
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
          "sans-serif",
        ],
        heading: [
          "var(--font-jakarta)",
          "Plus Jakarta Sans",
          "var(--font-inter)",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
        display: [
          "var(--font-jakarta)",
          "Plus Jakarta Sans",
          "var(--font-inter)",
          "sans-serif",
        ],
        body: [
          "var(--font-inter)",
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      fontSize: {
        "editorial-hero": ["clamp(3.15rem, 6.8vw, 5.75rem)", { lineHeight: "1.02", letterSpacing: "-0.035em" }],
        "editorial-section": ["clamp(2rem, 4vw, 3.25rem)", { lineHeight: "1.1", letterSpacing: "-0.03em" }],
        "editorial-sub": ["clamp(1.25rem, 2vw, 1.75rem)", { lineHeight: "1.25", letterSpacing: "-0.02em" }],
        "dashboard-title": ["clamp(1.5rem, 2.2vw, 1.875rem)", { lineHeight: "1.2", letterSpacing: "-0.025em" }],
      },
      animation: {
        "pulse-slow": "pulse 3.5s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-up": "fade-up 0.65s cubic-bezier(0.16, 1, 0.3, 1) both",
        "marquee": "marquee-scroll 38s linear infinite",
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
      },
    },
  },
  plugins: [],
};
export default config;
