import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-space-grotesk)', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#F2753D',
          50: '#FEF3EC',
          100: '#FCE2D1',
          200: '#F9C2A0',
          300: '#F69D6B',
          400: '#F4843F',
          500: '#F2753D',
          600: '#D85E26',
          700: '#A8481D',
          800: '#7A3415',
          900: '#4D210D',
        },
        ink: {
          DEFAULT: '#0B0B0C',
          900: '#0B0B0C',
          800: '#1A1A1C',
          700: '#2A2A2D',
          600: '#4A4A4F',
          500: '#6B6B70',
          400: '#9A9AA0',
          300: '#C8C8CC',
          200: '#E4E4E7',
          100: '#F2F2F4',
          50: '#FAFAFB',
        },
        status: {
          success: '#16A34A',
          successBg: '#DCFCE7',
          warning: '#D97706',
          warningBg: '#FEF3C7',
          danger: '#DC2626',
          dangerBg: '#FEE2E2',
          info: '#2563EB',
          infoBg: '#DBEAFE',
        },
      },
      borderRadius: {
        lg: '0.5rem',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-up': { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'slide-in-left': { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(0)' } },
      },
      animation: {
        'fade-in': 'fade-in 200ms ease-out',
        'slide-up': 'slide-up 200ms ease-out',
        'slide-in-left': 'slide-in-left 200ms ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
export default config;
