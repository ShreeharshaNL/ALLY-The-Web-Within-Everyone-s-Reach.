/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      // ── DayNight Studio Palette ──────────────────────────────────────────
      colors: {
        // Brand – Emerald accent (primary CTA, focus rings)
        brand: {
          50:  '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
          950: '#022c22',
        },
        // Surface – deep zinc darks as primary backgrounds
        surface: {
          950: '#09090b',   // deepest — page bg
          900: '#0f0f11',   // card bg
          800: '#18181b',   // panel bg
          700: '#27272a',   // border / divider
          600: '#3f3f46',   // input bg hover
          500: '#52525b',   // muted icon
          400: '#71717a',   // placeholder text
        },
        // Regional brand colours
        kannada: {
          red:    '#c8102e',
          yellow: '#ffd100',
        },
      },

      // ── Typography ───────────────────────────────────────────────────────
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },

      // ── Box-shadows (spec §4 glow) ───────────────────────────────────────
      boxShadow: {
        'glow-emerald': '0 0 15px rgba(5, 150, 105, 0.3)',
        'glow-emerald-lg': '0 0 30px rgba(5, 150, 105, 0.4)',
        'glow-amber': '0 0 15px rgba(245, 158, 11, 0.3)',
        'panel': '0 20px 60px -12px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.06)',
      },

      // ── Backdrop-blur shortcuts ──────────────────────────────────────────
      backdropBlur: {
        xs: '2px',
      },

      // ── Keyframe animations ──────────────────────────────────────────────
      keyframes: {
        'fade-in': {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%':   { opacity: '0', transform: 'scale(0.92)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 15px rgba(16, 185, 129, 0.4)' },
          '50%':       { boxShadow: '0 0 28px rgba(16, 185, 129, 0.75)' },
        },
        'mic-pulse': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%':       { transform: 'scale(1.12)', opacity: '0.8' },
        },
      },
      animation: {
        'fade-in':    'fade-in 0.2s ease-out',
        'scale-in':   'scale-in 0.2s ease-out',
        'pulse-glow': 'pulse-glow 2.5s ease-in-out infinite',
        'mic-pulse':  'mic-pulse 1.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
