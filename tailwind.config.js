/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: {
          DEFAULT: '#17191C',
          deep: '#111214',
          soft: '#1F2227',
          border: '#2B2E35',
        },
        ivory: {
          DEFAULT: '#F3F0E9',
          warm: '#ECE7DC',
          soft: '#F8F6F1',
        },
        gold: {
          DEFAULT: '#C5A16B',
          light: '#D8BC8E',
          dark: '#A3814F',
          muted: 'rgba(197, 161, 107, 0.16)',
        },
        concrete: '#A5A39D',
        taupe: '#8A7B6A',
      },
      fontFamily: {
        sans: ['"Vazirmatn"', '"Estedad"', 'Tahoma', 'sans-serif'],
        display: ['"Vazirmatn"', '"Estedad"', 'Tahoma', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        editorial: '0 24px 60px -20px rgba(23, 25, 28, 0.25)',
        goldGlow: '0 0 0 1px rgba(197, 161, 107, 0.35), 0 16px 40px -16px rgba(197, 161, 107, 0.3)',
      },
    },
  },
  plugins: [],
}
