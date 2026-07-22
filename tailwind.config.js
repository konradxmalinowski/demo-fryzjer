/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        salon: {
          cream: '#FAF8F5',
          warm: '#F5F0EA',
          taupe: {
            DEFAULT: '#C4B5A0',
            'light-text': '#6B5D4C',
            'dark-text': '#C4B5A0',
          },
          brown: '#8B6F5E',
          espresso: '#3D2B1F',
          gold: {
            DEFAULT: '#C9A96E',
            'light-text': '#7A5C28',
            'dark-text': '#C9A96E',
          },
          charcoal: '#2C2C2C',
          ink: '#1B120C',
          sage: {
            light: '#E8EDDF',
            'light-text': '#3F5233',
            dark: '#37432E',
            'dark-text': '#B8CBA8',
          },
          wine: {
            light: '#F2E1E4',
            'light-text': '#6B2A3A',
            dark: '#45222B',
            'dark-text': '#E3B3C0',
          },
        },
      },
    },
  },
  plugins: [],
}
