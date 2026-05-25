/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#090a12',
        glassBg: 'rgba(255, 255, 255, 0.02)',
        glassBorder: 'rgba(255, 255, 255, 0.06)',
        neonCyan: {
          DEFAULT: '#00f2fe',
          glow: 'rgba(0, 242, 254, 0.3)',
        },
        neonPink: {
          DEFAULT: '#ff0844',
          glow: 'rgba(255, 8, 68, 0.3)',
        },
        neonPurple: {
          DEFAULT: '#b10dc9',
          glow: 'rgba(177, 13, 201, 0.3)',
        },
        neonAmber: {
          DEFAULT: '#ffb300',
          glow: 'rgba(255, 179, 0, 0.3)',
        }
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'neon-cyan': '0 0 15px rgba(0, 242, 254, 0.4)',
        'neon-pink': '0 0 15px rgba(255, 8, 68, 0.4)',
        'neon-purple': '0 0 15px rgba(177, 13, 201, 0.4)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      animation: {
        'glow-pulse': 'glowPulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        glowPulse: {
          '0%, 100%': { opacity: 1, filter: 'drop-shadow(0 0 5px rgba(0, 242, 254, 0.5))' },
          '50%': { opacity: 0.7, filter: 'drop-shadow(0 0 15px rgba(0, 242, 254, 0.8))' },
        }
      }
    },
  },
  plugins: [],
}
