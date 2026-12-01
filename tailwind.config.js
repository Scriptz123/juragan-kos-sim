/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Nunito"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        cream: {
          50: '#FFFDF9',
          100: '#FFF7ED',
          200: '#FDECD8',
          300: '#F9D8B4',
        },
        terracotta: {
          400: '#E88565',
          500: '#D96B4B',
          600: '#C05336',
        },
        sage: {
          100: '#ECF5EE',
          200: '#D3E8D8',
          400: '#7CB38B',
          500: '#5C986E',
          600: '#457D56',
        },
        cocoa: {
          700: '#5C4638',
          800: '#443227',
          900: '#2E2119',
        },
      },
      boxShadow: {
        cozy: '0 6px 20px -4px rgba(68, 50, 39, 0.14), 0 2px 6px -2px rgba(68, 50, 39, 0.08)',
        'cozy-lg': '0 14px 32px -6px rgba(68, 50, 39, 0.2), 0 4px 12px -2px rgba(68, 50, 39, 0.1)',
      },
    },
  },
  plugins: [],
};
