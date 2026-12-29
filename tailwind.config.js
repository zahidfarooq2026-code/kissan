/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#173D2B',
          dark: '#102B20',
        },
        ivory: '#F8F5ED',
        saffron: {
          DEFAULT: '#C99A35',
          light: '#E3C478',
        },
        olive: '#7C8660',
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
        body: ['Jost', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
