import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#0ac18e",
          dark: "#087a5a",
        },
      },
    },
  },
  plugins: [],
};

export default config;
