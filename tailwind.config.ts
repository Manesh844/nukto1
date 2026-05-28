import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0a0a1a",
          secondary: "#111827",
        },
        emerald: { brand: "#10B981" },
        gold: { brand: "#F59E0B" },
        ink: {
          primary: "#F1F5F9",
          secondary: "#94A3B8",
          muted: "#64748B",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui"],
        urdu: ["'Noto Nastaliq Urdu'", "serif"],
      },
      backgroundImage: {
        "app-gradient":
          "radial-gradient(1200px 600px at 80% -10%, rgba(16,185,129,0.10), transparent 60%), radial-gradient(900px 500px at 0% 20%, rgba(124,58,237,0.15), transparent 60%), linear-gradient(180deg,#0a0a1a 0%,#1a0a2e 100%)",
      },
      keyframes: {
        bounceY: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-3px)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0) rotate(-1deg)" },
          "50%": { transform: "translateY(-14px) rotate(1deg)" },
        },
        pulseRing: {
          "0%": { boxShadow: "0 0 0 0 rgba(37,211,102,0.6)" },
          "70%": { boxShadow: "0 0 0 18px rgba(37,211,102,0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(37,211,102,0)" },
        },
        spinSlow: { to: { transform: "rotate(360deg)" } },
      },
      animation: {
        bounceY: "bounceY 1.6s infinite",
        float: "float 6s ease-in-out infinite",
        pulseRing: "pulseRing 3s infinite",
        spinSlow: "spinSlow 12s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
