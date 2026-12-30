import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#07080B",
          elevated: "#0D0F14",
          card: "#11141B",
          hover: "#171B24",
        },
        border: {
          subtle: "#1B2130",
          strong: "#2A3243",
        },
        fg: {
          DEFAULT: "#E6E9EF",
          muted: "#8A93A6",
          dim: "#5A6377",
        },
        accent: {
          DEFAULT: "#7C5CFF",
          hover: "#6A4AF2",
          soft: "#1C1A3A",
        },
        success: "#2BD4A6",
        danger: "#F55D7A",
        warning: "#FFB547",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "ui-sans-serif", "system-ui"],
      },
      boxShadow: {
        card: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 8px 24px -12px rgba(0,0,0,0.5)",
        glow: "0 0 40px -10px rgba(124, 92, 255, 0.5)",
      },
      backgroundImage: {
        "hero-radial":
          "radial-gradient(1200px 600px at 50% -10%, rgba(124,92,255,0.25), transparent 60%)",
        "card-gradient":
          "linear-gradient(135deg, rgba(124,92,255,0.08), rgba(43,212,166,0.05))",
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
