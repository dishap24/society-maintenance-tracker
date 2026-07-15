/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f7ff',
          100: '#ebf0ff',
          200: '#d6e0ff',
          300: '#b3c7ff',
          400: '#85a3ff',
          500: '#5677fc', // Primary Indigo/Brand
          600: '#3d5afe',
          700: '#2a41e6',
          800: '#2032be',
          900: '#1e2d9c',
        }
      }
    },
  },
  plugins: [],
}
