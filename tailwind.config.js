/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        jakarta: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      colors: {
        gold: {
          50: '#FFFEFA',
          100: '#FDF8E8',
          200: '#F6E8BE',
          300: '#EBD185',
          400: '#DEC068',
          500: '#CEAA42',
          600: '#AE8B2B',
          700: '#876A1C',
          800: '#5E4914',
          900: '#3B2E0D',
          DEFAULT: '#EBD185',
        },
        gray: {
          50: '#FFFEFA',
          100: '#FAF7EE',
          200: '#F0E9D6',
          300: '#E3D9BE',
          400: '#B5A88C',
          500: '#8A7E66',
          600: '#6B614E',
          700: '#524A3B',
          800: '#3D362B',
          900: '#2A251D',
          950: '#1C1812',
        },
      },
    },
  },
  plugins: [],
};
