/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#103B2D',
          dark: '#0B291F',
          light: '#1B5643',
        },
        primary: {
          DEFAULT: '#2E9E5B',
          dark: '#237D48',
          light: '#42BA72',
        },
        mint: {
          DEFAULT: '#E7F5EA',
          light: '#F2FAF4',
        },
        cream: {
          DEFAULT: '#FFF9F0',
          dark: '#F7EEDF',
        },
        charcoal: {
          DEFAULT: '#26332D',
          light: '#3F4F48',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
