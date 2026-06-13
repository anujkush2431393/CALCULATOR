/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: 'var(--color-surface)',
        'surface-variant': 'var(--color-surface-variant)',
        'surface-container-highest': 'var(--color-surface-container-highest)',
        'surface-container-high': 'var(--color-surface-container-high)',
        'surface-container': 'var(--color-surface-container)',
        'surface-container-low': 'var(--color-surface-container-low)',
        'surface-container-lowest': 'var(--color-surface-container-lowest)',
        'on-surface': 'var(--color-on-surface)',
        'on-surface-variant': 'var(--color-on-surface-variant)',
        primary: 'var(--color-primary)',
        'on-primary': 'var(--color-on-primary)',
        'primary-container': 'var(--color-primary-container)',
        'on-primary-container': 'var(--color-on-primary-container)',
        secondary: 'var(--color-secondary)',
        'on-secondary': 'var(--color-on-secondary)',
        'secondary-container': 'var(--color-secondary-container)',
        'on-secondary-container': 'var(--color-on-secondary-container)',
      },
      fontFamily: {
        inter: ['var(--font-inter)'],
        geist: ['var(--font-geist)'],
      },
      spacing: {
        edge: 'var(--spacing-edge)',
        keypad: 'var(--spacing-keypad)',
        'display-pb': 'var(--spacing-display-pb)',
        touch: 'var(--spacing-touch)',
      },
      fontSize: {
        'label-caps': 'var(--text-label-caps)',
        'history-item': 'var(--text-history-item)',
        'display-lg': 'var(--text-display-lg)',
        'display-sm': 'var(--text-display-sm)',
        'keypad-num': 'var(--text-keypad-num)',
        'keypad-op': 'var(--text-keypad-op)',
      }
    },
  },
  plugins: [],
}
