import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        muted: "#64748b",
        surface: "#f7f8fc",
        brand: { 50: "#eef2ff", 500: "#635bff", 600: "#5148ee", 700: "#4038d7" },
      },
      boxShadow: { card: "0 12px 32px rgba(23, 32, 51, .08)" },
    },
  },
  plugins: [],
};

export default config;
