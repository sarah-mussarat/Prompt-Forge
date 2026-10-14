/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        forge: {
          orange: "#ff7138",
          amber: "#ffb85c",
          ink: "#0c0c0d",
        },
      },
    },
  },
  plugins: [],
};
