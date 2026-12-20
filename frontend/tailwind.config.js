/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FAF9F7',
        surface: '#FFFFFF',
        stone: {
          150: '#F3F1ED',
        },
        ink: '#18181B',
        accent: {
          DEFAULT: '#0F766E',
          hover: '#0D5E58',
          soft: '#ECFDF5',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(24,24,27,0.04), 0 6px 20px rgba(24,24,27,0.03)',
        'card-hover': '0 4px 12px rgba(24,24,27,0.06), 0 16px 32px rgba(24,24,27,0.06)',
        drawer: '-12px 0 40px rgba(24,24,27,0.12)',
      },
    },
  },
  plugins: [],
};
