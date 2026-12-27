/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        space: {
          950: '#040208',
          900: '#090514',
          800: '#130b24',
        },
        cream: {
          50: '#fffdf8',
          100: '#fdf7eb',
          200: '#f7ecda',
          300: '#ebd8bc',
        },
        rosepink: {
          300: '#fda4af',
          400: '#ff75b5',
          500: '#ff3d9a',
          600: '#e11d74',
        },
      },
      fontFamily: {
        handwriting: ['"Caveat"', 'cursive'],
        kalam: ['"Kalam"', 'cursive'],
        script: ['"Dancing Script"', 'cursive'],
        serif: ['"Lora"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'pink-glow': '0 0 20px rgba(255, 77, 154, 0.45), 0 0 40px rgba(255, 77, 154, 0.2)',
        'cream-card': '0 18px 45px rgba(0, 0, 0, 0.55), 0 4px 12px rgba(0, 0, 0, 0.35)',
        'letter-glow': '0 12px 40px rgba(0, 0, 0, 0.55), 0 0 30px rgba(255, 117, 181, 0.22)',
      },
    },
  },
  plugins: [],
}
