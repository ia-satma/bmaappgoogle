import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}', // Ensure this covers all potential source files
  ],
  theme: {
    extend: {
      colors: {
        'primary-brand': '#007BFF', // Exact blue from "Comprar Boletos" button on congresobma2026.com
        'accent-brand': '#B4905A', // Gold/beige accent from congresobma2026.com (e.g., in logo)
        'secondary-gray': '#4A5568', // Keep as general purpose gray
        'background-light': '#F8F9FA', // Light background, common for content areas
        'background-dark': '#1A202C', // Keep current dark background
        'text-light': '#343A40', // Dark grey for text on light backgrounds
        'text-dark': '#E2E8F0',
        'border-light': '#CED4DA', // Subtle light grey border (closer to BMA site's subtle lines)
        'border-dark': '#2D3748',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Avenir', 'Helvetica', 'Arial', 'sans-serif'],
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;