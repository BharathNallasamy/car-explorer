import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fff5f2',
          100: '#ffe6de',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
        },
        carbon: {
          950: '#0a0d12',
          900: '#111621',
          800: '#1a2232',
          700: '#273248',
        },
      },
    },
  },
  plugins: [],
};

export default config;
