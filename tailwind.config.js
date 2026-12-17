/** @type {import('tailwindcss').Config} */
// Конфігурація перенесена з inline-скрипта Tailwind Play CDN без змін.
export default {
  // Усі HTML-сторінки в корені: index, projects, services, blog, privacy, terms.
  content: ['./*.html', './js/**/*.js'],
  theme: {
    extend: {
      colors: {
        primary: '#2e8b8b',
        'primary-dark': '#277a7a',
        accent: '#e8a13a',
        secondary: '#b85c72',
        'secondary-dark': '#ad5269',
        dark: '#1b1f1f',
        muted: '#4d5151',
        light: '#f2f2f2',
        black: '#211e1e',
        brown: '#24201c',
        gray: '#b3b4b4',
        white: '#fff'
      },
      fontFamily: {
        heading: ['Montserrat', 'Arial', 'sans-serif'],
        body: ['Inter', 'Segoe UI', 'sans-serif'],
        mono: ['Roboto Mono', 'Courier New', 'monospace']
      }
    }
  }
};
