/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      screens: {
        'xs': '375px',
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
        '3xl': '1920px',
        // Custom breakpoints for better control
        'mobile': {'max': '639px'},
        'tablet': {'min': '640px', 'max': '1023px'},
        'laptop': {'min': '1024px', 'max': '1439px'},
        'desktop': {'min': '1440px', 'max': '1919px'},
        'large-desktop': {'min': '1920px'},
      },
      colors: {
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#3b82f6',
          600: '#2563eb',
        },
        // Gemini-inspired Chat Page colors
        'gemini-bg': '#131314',
        'gemini-surface': '#1E1F20',
        'gemini-hover': '#28292A',
        'gemini-active': '#004A77',
        'gemini-text': '#E3E3E3',
        'gemini-subtext': '#C4C7C5',
        'gemini-border': '#3C4043',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      spacing: {
        'safe-top': 'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
        'safe-left': 'env(safe-area-inset-left)',
        'safe-right': 'env(safe-area-inset-right)',
      },
    },
  },
  plugins: [],
};








