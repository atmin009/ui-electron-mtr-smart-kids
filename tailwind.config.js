/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      // Smart TV friendly
      screens: {
        'tv-hd': '1920px',
        'tv-fhd': '1920px',
        'tv-4k': '3840px',
      },
      fontFamily: {
        sans: ['Sarabun', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'tv-sm': ['1.125rem', { lineHeight: '1.6' }],
        'tv-base': ['1.35rem', { lineHeight: '1.6' }],
        'tv-lg': ['1.65rem', { lineHeight: '1.4' }],
        'tv-xl': ['2rem', { lineHeight: '1.3' }],
        'tv-2xl': ['2.5rem', { lineHeight: '1.2' }],
        'tv-3xl': ['3.25rem', { lineHeight: '1.2' }],
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '30': '7.5rem',
      },
      borderRadius: {
        'kids': '1rem',
        'kids-lg': '1.5rem',
        'kids-xl': '2rem',
      },
      colors: {
        kids: {
          cream: '#FDF8F3',
          surface: '#FFFFFF',
          paper: '#FFFBF7',
          ink: '#4A4540',
          inkSoft: '#6B6560',
          sky: '#5B9BD5',
          skyDark: '#4A8AC4',
          coral: '#F4A261',
          coralDark: '#E8924D',
          mint: '#52B788',
          butter: '#F9E07F',
          cloud: '#E8E2DC',
          cloudDark: '#D4CFC8',
        },
      },
      boxShadow: {
        'kids': '0 2px 12px rgba(74, 69, 64, 0.08)',
        'kids-lg': '0 4px 20px rgba(74, 69, 64, 0.1)',
        'kids-card': '0 4px 16px rgba(74, 69, 64, 0.06)',
      },
    },
  },
  plugins: [],
};
