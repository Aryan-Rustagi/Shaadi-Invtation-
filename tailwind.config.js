/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        maroon: {
          midnight: '#160306',
          deep: '#22050A',
          DEFAULT: '#4A0E18',
          royal: '#6B1422',
          light: '#8E1F31',
        },
        gold: {
          pale: '#F7E7BE',
          light: '#F0D896',
          DEFAULT: '#C9A34E',
          burnished: '#A87D28',
          dark: '#7A5416',
        },
        marigold: {
          DEFAULT: '#E8961F',
          light: '#F4B94D',
        },
        ivory: {
          pure: '#FFFEFA',
          DEFAULT: '#FAF4E6',
          warm: '#F2E7CF',
        },
        ink: '#2A1810',
        clay: {
          DEFAULT: '#D97757',
          light: '#EBA28A',
          deep: '#B5553A',
        },
      },
      fontFamily: {
        display: ['Cinzel', 'serif'],
        serif: ['"Cormorant Garamond"', 'serif'],
        body: ['Mukta', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
