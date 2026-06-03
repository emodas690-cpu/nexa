module.exports = {
  content: ['./index.html', './src/**/*.{vue,ts,js}'],
  theme: {
    extend: {
      colors: {
        dark: '#0B0E1A',
        surface: '#111827',
        panel: '#141b2d',
        primary: '#4F46E5',
        accent: '#06B6D4'
      },
      fontFamily: {
        sans: ['DM Sans', 'ui-sans-serif', 'system-ui'],
        display: ['Space Grotesk', 'ui-sans-serif', 'system-ui']
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0, 0, 0, 0.3)'
      },
      borderRadius: {
        '4xl': '2rem'
      }
    }
  },
  plugins: []
}
