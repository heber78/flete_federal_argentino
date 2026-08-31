/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        federal: {
          50: '#eef4fb',
          100: '#d7e6f6',
          200: '#a9c8e8',
          300: '#75aadb', // celeste bandera
          400: '#3f7cb5',
          500: '#1f5e97',
          600: '#164a7c',
          700: '#123c66',
          800: '#0f3253',
          900: '#0b2440',
        },
        sol: {
          400: '#f5c451',
          500: '#f0b429',
          600: '#d99b12',
        },
        arena: '#f5f3ee',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
