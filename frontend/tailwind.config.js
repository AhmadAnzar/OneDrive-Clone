/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6f4ff',
          100: '#b3deff',
          200: '#80c9ff',
          300: '#4db3ff',
          400: '#1a9dff',
          500: '#0078d4',
          600: '#0063b1',
          700: '#004e8c',
          800: '#003a66',
          900: '#002641',
        },
        onedrive: {
          blue: '#0078D4',
          lightBlue: '#50E6FF',
          darkBlue: '#003D7A',
        },
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
      }
    },
  },
  plugins: [],
}
