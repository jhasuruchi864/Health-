/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "#101116",
          secondary: "#151720",
          card: "#191B24",
        },
        accent: {
          purple: "#A78BFA",
          blue: "#38BDF8",
          green: "#34D399",
          amber: "#FBBF24",
          rose: "#FB7185",
        },
        text: {
          primary: "#F5F5F7",
          secondary: "#9699A8",
        },
      },
      fontFamily: {
        heading: ['"Space Grotesk"', "sans-serif"],
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
