import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0B0B0F",
        lime: "#C6FF3D",
        hotpink: "#FF3D9A",
        violet: "#7B5CFF",
        paper: "#F5F3EE",
        surface: {
          DEFAULT: "rgb(var(--surface) / <alpha-value>)",
          soft: "rgb(var(--surface-soft) / <alpha-value>)",
          line: "rgb(var(--surface-line) / <alpha-value>)",
        },
        content: {
          DEFAULT: "rgb(var(--content) / <alpha-value>)",
          muted: "rgb(var(--content-muted) / <alpha-value>)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Unbounded", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "Space Mono", "monospace"],
      },
      borderRadius: {
        chunk: "24px",
        pill: "999px",
      },
      boxShadow: {
        hard: "4px 4px 0 #000",
        "hard-sm": "2px 2px 0 #000",
        "hard-lime": "4px 4px 0 #C6FF3D",
        "hard-pink": "4px 4px 0 #FF3D9A",
        glow: "0 0 40px rgba(198,255,61,0.35)",
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        float: {
          "0%,100%": { transform: "translateY(-12px)" },
          "50%": { transform: "translateY(12px)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        wiggle: {
          "0%,100%": { transform: "rotate(-3deg)" },
          "50%": { transform: "rotate(3deg)" },
        },
        pulseRing: {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "70%": { transform: "scale(1.6)", opacity: "0" },
          "100%": { transform: "scale(1.6)", opacity: "0" },
        },
        pop: {
          "0%": { transform: "scale(0.6)", opacity: "0" },
          "70%": { transform: "scale(1.15)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        marquee: "marquee 28s linear infinite",
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 1.6s infinite",
        wiggle: "wiggle 0.6s ease-in-out infinite",
        pulseRing: "pulseRing 2.2s cubic-bezier(0.24,0,0.38,1) infinite",
        pop: "pop 0.4s cubic-bezier(0.22,1,0.36,1) both",
      },
    },
  },
  plugins: [],
};

export default config;
