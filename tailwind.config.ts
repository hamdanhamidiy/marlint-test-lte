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
        maritime: {
          royal: "#2949B8",
          cobalt: "#4866E8",
          midnight: "#101D42",
          deep: "#09132E",
          ice: "#E8EDFC",
          canvas: "#F6F7F9",
          ink: "#171C29",
          secondary: "#667085",
          muted: "#8490A4",
          border: "#DDE2EC",
          gold: "#D8B66B",
        },
        lte: {
          navy: "#101D42",
          "navy-deep": "#09132E",
          "navy-mid": "#1A2B5E",
          blue: "#2949B8",
          "blue-hover": "#1E3A9A",
          ocean: "#2949B8",
          cobalt: "#4866E8",
          ice: "#F6F7F9",
          canvas: "#F6F7F9",
          mist: "#E8EDFC",
          border: "#DDE2EC",
        },
        semantic: {
          success: "#16835B",
          warning: "#A66D16",
          error: "#C43C46",
        },
        gold: {
          400: "#E4C987",
          500: "#D8B66B",
          600: "#B89344",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-geist-sans)",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        heading: [
          "'Manrope Variable'",
          "var(--font-geist-sans)",
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
        display: [
          "'Manrope Variable'",
          "var(--font-geist-sans)",
          "sans-serif",
        ],
        body: [
          "var(--font-geist-sans)",
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
        mono: [
          "var(--font-geist-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      fontSize: {
        "editorial-hero": ["clamp(3.25rem, 6.8vw, 6.5rem)", { lineHeight: "0.98", letterSpacing: "-0.035em" }],
        "editorial-section": ["clamp(2.25rem, 4.4vw, 4.25rem)", { lineHeight: "1.06", letterSpacing: "-0.03em" }],
        "editorial-sub": ["clamp(1.25rem, 2vw, 1.75rem)", { lineHeight: "1.22", letterSpacing: "-0.02em" }],
        "dashboard-title": ["clamp(1.75rem, 2.6vw, 2.5rem)", { lineHeight: "1.14", letterSpacing: "-0.028em" }],
        "page-title": ["clamp(1.625rem, 2.2vw, 2.125rem)", { lineHeight: "1.15", letterSpacing: "-0.025em" }],
      },
      animation: {
        "pulse-slow": "pulse 3.5s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-up": "fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both",
        "marquee": "marquee-scroll 40s linear infinite",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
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
