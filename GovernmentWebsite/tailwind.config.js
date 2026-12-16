/** Tailwind config for the Barangay e-Services portal (design tokens come from the Stitch design). */
/** @type {import('tailwindcss').Config} */
module.exports = {
  // Every file that contains Tailwind class names must be listed here.
  // Classes are written out in full (no string concatenation) so they are detected.
  content: [
    './Views/**/*.cshtml',
    './Models/**/*.cs',
    './wwwroot/js/**/*.js'
  ],
  theme: {
    extend: {
      colors: {
        // Primary action colour. The Stitch mock-up uses deep slate; DESIGN.md names civic blue (#1e3a8a).
        // To re-brand every primary button / focus ring at once, change these two values and run `npm run build:css`.
        brand: { DEFAULT: '#0f172a', hover: '#1e293b' }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif']
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 23, 42, 0.05), 0 1px 2px rgba(15, 23, 42, 0.02)',
        lift: '0 4px 6px -1px rgba(15, 23, 42, 0.07), 0 2px 4px -2px rgba(15, 23, 42, 0.05)',
        overlay: '0 20px 25px -5px rgba(15, 23, 42, 0.12), 0 8px 10px -6px rgba(15, 23, 42, 0.06)'
      }
    }
  },
  plugins: []
};
