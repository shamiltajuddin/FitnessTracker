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
        brand: {
          50: "#eef9ff",
          100: "#d9f1ff",
          200: "#bce8ff",
          300: "#8edaff",
          400: "#59c3ff",
          500: "#33a5ff",
          600: "#1b87f5",
          700: "#146fe1",
          800: "#1759b6",
          900: "#194c8f",
          950: "#142f57",
        },
        dark: {
          50: "#f6f6f7",
          100: "#e2e3e5",
          200: "#c4c6cb",
          300: "#a0a3aa",
          400: "#7c7f88",
          500: "#61646e",
          600: "#4d4f57",
          700: "#3f4147",
          800: "#2a2b30",
          850: "#222327",
          900: "#1a1b1e",
          950: "#111214",
        },
        success: "#22c55e",
        warning: "#f59e0b",
        danger: "#ef4444",
        info: "#3b82f6",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fill-up": "fillUp 1s ease-out forwards",
        shimmer: "shimmer 2s linear infinite",
      },
      keyframes: {
        fillUp: {
          "0%": { height: "0%" },
          "100%": { height: "var(--fill-height)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
