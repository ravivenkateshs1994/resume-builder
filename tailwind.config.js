/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      colors: {
        brand: {
          50: "#eceffa",
          100: "#dfe5f7",
          500: "#3e3bb8",
          600: "#34319e",
          700: "#2c2985",
          900: "#181d27",
        },
        pastel: {
          porcelain: "#faf9f6",
          alabaster: "#f2f0ea",
          stone: "#eae7df",
          periwinkle: "#eceffa",
          sage: "#e8f3ee",
          clay: "#f8efea",
          sky: "#e9f3f8",
          butter: "#faf4e4",
        },
        ink: {
          DEFAULT: "#181d27",
          secondary: "#414b5c",
          muted: "#596377",
        },
        primary: {
          DEFAULT: "#181d27",
        },
      },
    },
  },
  plugins: [],
};
