module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        darkPurple: '#0f0a1a',
        neonPurple: '#bc13fe',
        glassPurple: 'rgba(20, 12, 35, 0.7)',
      },
      backgroundImage: {
        'gradient-purple': 'linear-gradient(135deg, #0f0a1a 0%, #2a1b4d 100%)',
      }
    },
  },
  plugins: [],
}
