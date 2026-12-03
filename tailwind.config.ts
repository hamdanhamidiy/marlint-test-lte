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
        obsidian: {
          950: "#07080A",
          900: "#0A0B0E",
          800: "#12141A",
          700: "#1B1E26",
        },
        alabaster: {
          50: "#FAFAF8",
          100: "#F4F4F1",
          200: "#EAEAE5",
        },
        signal: {
          blue: "#0057B8",
          sky: "#0284C7",
          emerald: "#059669",
        },
        marine: {
          50: "#f0f7ff",
          100: "#e0effe",
          200: "#b9dffd",
          300: "#7cc4fa",
          400: "#36a3f5",
          500: "#0c85e5",
          600: "#0066cc",
          700: "#0051a3",
          800: "#054586",
          900: "#0b3a6f",
          950: "#07254a",
        },
        navy: {
          800: "#0f172a",
          900: "#0B192C",
          950: "#060e1a",
        },
        ocean: {
          deep: "#0B192C",
          surface: "#1E3E62",
          light: "#00ADB5",
          glow: "#00FFF5",
        },
        gold: {
          400: "#FBBF24",
          500: "#F59E0B",
          600: "#D97706",
        },
        surface: {
          primary: "#08080c",
          elevated: "#111118",
          card: "#16161e",
          border: "#1e1e28",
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
          "var(--font-display)",
          "Space Grotesk",
          "var(--font-inter)",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif"
        ],
        display: [
          "var(--font-display)",
          "Space Grotesk",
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
        "marquee": "marquee-scroll 34s linear infinite",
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
