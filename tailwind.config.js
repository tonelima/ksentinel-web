/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        display: ['Syne', 'sans-serif'],
      },
      colors: {
        bg: {
          base:    '#0a0c10',
          surface: '#111318',
          raised:  '#181c24',
          border:  '#1e2330',
        },
        brand: {
          DEFAULT: '#00e5a0',
          dim:     '#00b87e',
          glow:    'rgba(0,229,160,0.15)',
        },
        status: {
          up:       '#00e5a0',
          down:     '#ff4d6d',
          degraded: '#ffb547',
          timeout:  '#9b8afb',
          unknown:  '#6b7280',
        },
      },
      keyframes: {
        'pulse-ring': {
          '0%':   { transform: 'scale(1)',   opacity: '1' },
          '100%': { transform: 'scale(2.2)', opacity: '0' },
        },
        'slide-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
      },
      animation: {
        'pulse-ring': 'pulse-ring 1.5s ease-out infinite',
        'slide-in':   'slide-in 0.3s ease forwards',
        'fade-in':    'fade-in 0.4s ease forwards',
      },
    },
  },
  plugins: [],
}
