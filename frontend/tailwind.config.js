/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#18385B',
          dark: '#102740',
          light: '#244F7E',
        },
        gold: {
          DEFAULT: '#C49A2A',
          light: '#D9B652',
          soft: '#F7EFE0',
        },
        ivory: '#F7F5EF',
        charcoal: '#273747',
        beige: '#E5E0D6',
        status: {
          delivered: '#2E7D52',
          transit: '#245B9A',
          pending: '#A96B12',
          failed: '#B42318',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
        sans: ['"Segoe UI"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['Consolas', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
