/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#e86f56',
          hover: '#cf5942',
          soft: '#fff0eb',
        },
        ink: {
          DEFAULT: '#1c2421',
          strong: '#17201c',
          muted: '#59635e',
          subtle: '#87908a',
        },
        surface: {
          DEFAULT: '#ffffff',
          soft: '#f7f7f4',
          muted: '#eef0ea',
        },
        line: '#e4e6e1',
        success: '#27876b',
        warning: '#b77a1b',
        danger: '#c64f4b',
        dark: {
          900: '#080c14',
          850: '#0b0f19',
          800: '#0f172a',
          700: '#111827',
          600: '#1e293b',
        },
        primary: {
          DEFAULT: '#6366f1',
          hover: '#4f46e5',
          light: '#818cf8',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        display: ['Outfit', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      boxShadow: {
        premium: '0 14px 30px rgba(29, 37, 32, 0.1)',
        elevated: '0 24px 60px rgba(29, 37, 32, 0.15)',
        glow: '0 0 25px rgba(99, 102, 241, 0.35)',
        'glow-sm': '0 0 15px rgba(99, 102, 241, 0.25)',
      },
    },
  },
  plugins: [],
}
