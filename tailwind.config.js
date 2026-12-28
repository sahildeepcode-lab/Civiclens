/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        'off-white': '#F4F7FB',
        navy: {
          DEFAULT: '#101D36',
          50: '#F4F7FB',
          100: '#E4EAF4',
          200: '#C6D2E6',
          400: '#5A6E93',
          600: '#2A3B5E',
          700: '#1C2C4E',
          800: '#162441',
          900: '#101D36',
        },
        royal: {
          DEFAULT: '#2563EB',
          light: '#60A5FA',
          dark: '#1D4ED8',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 29, 54, 0.04), 0 4px 16px rgba(16, 29, 54, 0.06)',
        'card-hover': '0 2px 4px rgba(16, 29, 54, 0.06), 0 12px 32px rgba(16, 29, 54, 0.12)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-fast': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
        'ping-slow': {
          '0%': { transform: 'scale(1)', opacity: '0.6' },
          '80%, 100%': { transform: 'scale(2.4)', opacity: '0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out both',
        'fade-in-fast': 'fade-in-fast 0.2s ease-out both',
        'slide-up': 'slide-up 0.5s ease-out both',
        float: 'float 5s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 1.6s ease-in-out infinite',
        'ping-slow': 'ping-slow 2.2s cubic-bezier(0,0,0.2,1) infinite',
      },
    },
  },
  plugins: [],
};
