/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bd: {
          dark: '#070b12',
          card: '#0e1522',
          emerald: '#0f8a5f',
          gold: '#f5b81d',
          crimson: '#c4272d'
        }
      },
      fontFamily: {
        display: ['Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
