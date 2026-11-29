/** Tema de Tailwind con los colores y tipografías de la guía de estilos de AnCap */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        tinta: '#000000',
        gris: '#5B5F5A',
        piedra: '#F1F2EF',
        linea: '#E2E4DF',
        verde: { DEFAULT: '#1D5C45', suave: '#E4EFE9' },
        alerta: { DEFAULT: '#B3261E', suave: '#FBEAE9' },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['"Archivo Black"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
