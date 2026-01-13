/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.astro"],
  theme: {
    extend: {
      fontFamily: {
        poppins: ["Poppins"],
        kanit: ["Kanit"],
      },
      screens: {
        "small-devices": { max: "280px" },
      },
    },
  },
  plugins: [],
};
