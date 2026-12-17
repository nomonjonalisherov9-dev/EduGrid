/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        light: {
          bg: '#F7F9FC',
          card: '#FFFFFF',
          text: '#0F172A',
          primary: '#4F46E5',
          secondary: '#0D9488',
        },
        dark: {
          bg: '#0B1120',
          card: '#131C31',
          text: '#E2E8F0',
          primary: '#818CF8',
          secondary: '#2DD4BF',
        },
        status: {
          success: '#10B981',
          warning: '#F59E0B',
          danger: '#EF4444',
        },
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(15, 23, 42, 0.06), 0 2px 8px -2px rgba(15, 23, 42, 0.04)',
        'soft-dark': '0 8px 30px -6px rgba(0, 0, 0, 0.45)',
      },
    },
  },
  plugins: [],
};
