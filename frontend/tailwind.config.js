/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        abyssal: {
          950: '#050B14',
          900: '#090D16',
          800: '#111827',
          700: '#1E293B',
        },
        slate: {
          900: '#111827',
          800: '#1E293B',
          700: '#334155',
        },
        sky: {
          600: '#0284C7',
          500: '#0ea5e9',
        },
        wqi: {
          excellent: '#10B981', // Emerald
          good: '#84CC16',       // Lime-Green
          fair: '#F59E0B',       // Amber
          poor: '#EF4444',       // Crimson Red
          offline: '#64748B',    // Slate
        },
      },
      backgroundColor: {
        canvas: '#050B14',
        card: '#111827',
        elevated: '#1E293B',
      },
      borderColor: {
        subtle: 'rgba(148, 163, 184, 0.14)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1rem' }],
        sm: ['0.875rem', { lineHeight: '1.25rem' }],
        base: ['1rem', { lineHeight: '1.5rem' }],
        lg: ['1.125rem', { lineHeight: '1.75rem' }],
        xl: ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
      },
      boxShadow: {
        card: '0 8px 32px rgba(0, 0, 0, 0.45)',
        glow: '0 12px 40px rgba(14, 165, 233, 0.12)',
      },
      animation: {
        'sonar-ripple': 'sonarRipple 2.5s cubic-bezier(0, 0.2, 0.8, 1) infinite',
        'flow-dash': 'flowDash 25s linear infinite',
        'float-slow': 'floatSlow 6s ease-in-out infinite',
      },
      keyframes: {
        sonarRipple: {
          '0%': { transform: 'scale(0.8)', opacity: '0.8' },
          '100%': { transform: 'scale(2.4)', opacity: '0' },
        },
        flowDash: {
          '0%': { strokeDashoffset: '1000' },
          '100%': { strokeDashoffset: '0' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
}
