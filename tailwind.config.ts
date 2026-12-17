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
          red: "#E11D48",
          "red-hover": "#BE123C",
          black: "#0F172A",
          charcoal: "#1E293B",
          slate: "#475569",
          muted: "#94A3B8",
          border: "#E2E8F0",
          surface: "#F8FAFC",
        },
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "var(--font-noto-thai)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
