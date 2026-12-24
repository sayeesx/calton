import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Materialize-inspired Midnight Canvas + Anti-AI Institutional Cobalt Blue (#2B59C3)
        figma: {
          50: "#EEF3FC",
          100: "#DCE7FA",
          200: "#B8CEF5",
          300: "#8EB0EE",
          400: "#5B82E6",
          500: "#2B59C3",
          600: "#3867D6",
          700: "#2349A3",
          800: "#1B3A82",
          900: "#13295C",
        },
        brand: {
          50: "#EEF3FC",
          100: "#DCE7FA",
          200: "#B8CEF5",
          300: "#8EB0EE",
          400: "#5B82E6",
          500: "#2B59C3",
          600: "#3867D6",
          700: "#2349A3",
          800: "#1B3A82",
          900: "#1C1830",
          950: "#100C21",
        },
        forest: {
          50: "#181F3D",
          100: "#1D2852",
          200: "#233670",
          300: "#7BA4FF",
          400: "#5B82E6",
          500: "#2B59C3",
          600: "#3867D6",
          700: "#7BA4FF",
          800: "#2B59C3",
          900: "#1C1830",
        },
        navy: {
          50: "#161229",
          100: "#1D1932",
          200: "#2B2645",
          300: "#3D385C",
          400: "#767091",
          500: "#9E99B8",
          600: "#B8B3CF",
          700: "#D5D2E3",
          800: "#EAE8F2",
          900: "#FFFFFF",
        },
        surface: {
          DEFAULT: "#100C21",
          subtle: "#161229",
          muted: "#1D1932",
        },
        lumesec: {
          DEFAULT: "var(--lumesec)",
          foreground: "var(--lumesec-foreground)",
          soft: "var(--lumesec-soft)",
          shine: "var(--lumesec-shine)",
          glint: "var(--lumesec-glint)",
          success: "var(--lumesec-success)",
          warning: "var(--lumesec-warning)",
          info: "var(--lumesec-info)",
        },
        card: "var(--card)",
        foreground: "var(--foreground)",
        "muted-foreground": "var(--muted-foreground)",
        border: "var(--border)",
        destructive: "var(--destructive)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ["var(--font-geist-sans)", "var(--font-inter)", "system-ui", "sans-serif"],
        num: ["var(--font-geist-sans)", "var(--font-inter)", "system-ui", "sans-serif"],
        ticker: ['"Helvetica Neue"', "Helvetica", "Arial", "sans-serif"],
      },
      keyframes: {
        "marquee-left": {
          "0%": { transform: "translate3d(0, 0, 0)" },
          "100%": { transform: "translate3d(-50%, 0, 0)" },
        },
        "marquee-right": {
          "0%": { transform: "translate3d(-50%, 0, 0)" },
          "100%": { transform: "translate3d(0, 0, 0)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translate3d(0, 0px, 0)" },
          "50%": { transform: "translate3d(0, -10px, 0)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translate3d(0, 20px, 0)" },
          "100%": { opacity: "1", transform: "translate3d(0, 0, 0)" },
        },
        "word-slide-in": {
          "0%": { opacity: "0", transform: "translate3d(0, 36%, 0)" },
          "100%": { opacity: "1", transform: "translate3d(0, 0, 0)" },
        },
      },
      animation: {
        "marquee-left": "marquee-left 34s linear infinite",
        "marquee-right": "marquee-right 38s linear infinite",
        "float-slow": "float-slow 6s ease-in-out infinite",
        "fade-up": "fade-up 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "word-slide-in": "word-slide-in 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards",
      },
    },
  },
  plugins: [],
};

export default config;
