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
          red: "#EC4899",
          "red-hover": "#DB2777",
          pink: "#F472B6",
          "pink-soft": "#FDF2F8",
          black: "#0F172A",
          charcoal: "#1E293B",
          slate: "#475569",
          muted: "#94A3B8",
          border: "#F1E4EA",
          surface: "#FFFBFD",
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
