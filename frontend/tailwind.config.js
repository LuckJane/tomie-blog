/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}"
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace']
      },
      colors: {
        theme: {
          bg: 'var(--bg-primary)',
          'bg-alt': 'var(--bg-secondary)',
          card: 'var(--bg-card)',
          input: 'var(--bg-input)',
          code: 'var(--bg-code)',
          text: 'var(--text-primary)',
          'text-sec': 'var(--text-secondary)',
          muted: 'var(--text-muted)',
          accent: 'var(--accent-primary)',
          'accent-sec': 'var(--accent-secondary)',
          border: 'var(--border-color)',
          'border-hover': 'var(--border-hover)',
          danger: 'var(--danger)',
          success: 'var(--success)'
        }
      },
      boxShadow: {
        'card': 'var(--shadow-md)',
        'card-hover': 'var(--shadow-lg)',
        'accent': 'var(--shadow-accent)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'shimmer': 'shimmerIn 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        shimmerIn: {
          '0%': { filter: 'brightness(1) saturate(1)', transform: 'translate(0,0)' },
          '15%': { filter: 'brightness(1.03) saturate(1.05)', transform: 'translate(-0.5px,0.3px)' },
          '30%': { filter: 'brightness(0.98) saturate(0.98)', transform: 'translate(0.4px,-0.2px)' },
          '50%': { filter: 'brightness(1.02) saturate(1.02)', transform: 'translate(-0.2px,0.4px)' },
          '100%': { filter: 'brightness(1) saturate(1)', transform: 'translate(0,0)' }
        }
      }
    }
  },
  plugins: []
}
