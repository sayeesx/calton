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
        // Official Figma Blue (#0D99FF) scale — zero AI neon cyan gradients, zero green
        figma: {
          50: "#EBF7FF",
          100: "#D6EFFF",
          200: "#ADDEFF",
          300: "#7AC9FF",
          400: "#3DB2FF",
          500: "#0D99FF",
          600: "#007BE5",
          700: "#0062B8",
          800: "#004B8D",
          900: "#00315E",
        },
        brand: {
          50: "#EBF7FF",
          100: "#D6EFFF",
          200: "#ADDEFF",
          300: "#7AC9FF",
          400: "#3DB2FF",
          500: "#0D99FF",
          600: "#007BE5",
          700: "#0062B8",
          800: "#004B8D",
          900: "#0D1117",
          950: "#000000",
        },
        forest: {
          50: "#EBF7FF",
          100: "#D6EFFF",
          200: "#ADDEFF",
          300: "#7AC9FF",
          400: "#3DB2FF",
          500: "#0D99FF",
          600: "#007BE5",
          700: "#0062B8",
          800: "#004B8D",
          900: "#0D1117",
        },
        navy: {
          50: "#F5F7FA",
          100: "#E4E7EB",
          200: "#CBD2D9",
          300: "#9AA5B1",
          400: "#7B8794",
          500: "#616E7C",
          600: "#52606D",
          700: "#3E4C59",
          800: "#1F2933",
          900: "#111318",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          subtle: "#F8FAFC",
          muted: "#F1F5F9",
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
