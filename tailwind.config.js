/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          burgundy: '#800020',
          deep: '#4A001F',
          pink: '#F8DCE5',
          blush: '#FFF0F4',
          ink: '#171717',
          white: '#FFFFFF',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'Poppins', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 14px 40px -12px rgba(74, 0, 31, 0.14)',
        soft: '0 6px 24px -8px rgba(23, 23, 23, 0.08)',
      },
    },
  },
  plugins: [],
};
