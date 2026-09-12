/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rpg: {
          dark: "#0b0e14",
          surface: "#121824",
          border: "#1f293d",
          gold: "#f59e0b",
          goldGlow: "#fbbf24",
          xp: "#8b5cf6",
          xpGlow: "#a855f7",
          intellect: "#3b82f6",
          strength: "#ef4444",
          health: "#10b981",
          discipline: "#f97316",
        }
      },
      fontFamily: {
        rpg: ['Cinzel', 'Cinzel Decorative', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-gold': '0 0 20px rgba(245, 158, 11, 0.35)',
        'glow-purple': '0 0 20px rgba(168, 85, 247, 0.35)',
        'glow-blue': '0 0 20px rgba(59, 130, 246, 0.35)',
      }
    },
  },
  plugins: [],
}
