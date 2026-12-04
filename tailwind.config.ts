import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        canvas: {
          DEFAULT: "#f7fbfc",
          soft: "#eef7f9",
          muted: "#e2eff2",
        },
        ink: {
          DEFAULT: "#0b2a33",
          body: "#1b434f",
          muted: "#4f6f78",
        },
        royal: {
          DEFAULT: "#1f8fa6",
          hover: "#11414d",
          soft: "#e4f6fa",
        },
        glacier: {
          ink: "#0b2a33",
          navy: "#11414d",
          teal: "#1f8fa6",
          sky: "#9be3ef",
          mist: "#c2d0d2",
          ice: "#eef8fa",
        },
        crimson: {
          DEFAULT: "#d42d47",
          bright: "#e11d48",
          dark: "#9f1239",
          soft: "#fff1f2",
        },
        podium: {
          gold: "#b45309",
          silver: "#475569",
          bronze: "#9a3412",
        },
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
