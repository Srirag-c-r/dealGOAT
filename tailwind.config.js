/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          red: '#DC2626',
          black: '#000000',
          grey: '#6B7280',
          green: '#10B981',
          darkGrey: '#1F2937',
          lightGrey: '#9CA3AF',
        },
        executive: {
          950: '#020617', // Main Background (Deep Slate)
          900: '#0f172a', // Surface / Card Background
          800: '#1e293b', // Secondary Surface
          700: '#334155', // Borders / Dividers
          600: '#475569', // Muted Text
          500: '#64748b', // Icon / Meta Text
          400: '#94a3b8', // Body Text
          300: '#cbd5e1', // Light Text
          200: '#e2e8f0', // High Contrast Text
          primary: '#3b82f6', // Brand Blue (Primary Action)
          primaryHover: '#2563eb', // Brand Blue Hover
          accent: '#38bdf8', // Light Blue Accent
        }
      },
      fontFamily: {
        heading: ['Inter', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-up': 'slideUp 0.5s ease-out',
        'fade-in': 'fadeIn 0.8s ease-in',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(30px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

