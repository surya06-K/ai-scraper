/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#1A1714',
        accent: '#6B7C35',
        'accent-hover': '#7d9040',
        text: '#DDD4C0',
        surface: '#231F1B',
        border: '#2E2A25',
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
