import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--bg-rgb) / <alpha-value>)',
        sidebar: 'rgb(var(--sidebar-rgb) / <alpha-value>)',
        surface: 'rgb(var(--surface-rgb) / <alpha-value>)',
        elevated: 'rgb(var(--elevated-rgb) / <alpha-value>)',
        muted: 'rgb(var(--muted-rgb) / <alpha-value>)',
        ink: 'rgb(var(--text-rgb) / <alpha-value>)',
        subink: 'rgb(var(--subtext-rgb) / <alpha-value>)',
        win: 'rgb(var(--win-rgb) / <alpha-value>)',
        winfill: 'rgb(var(--win-fill-rgb) / <alpha-value>)',
        accent: 'rgb(var(--accent-rgb) / <alpha-value>)',
        accentfill: 'rgb(var(--accent-fill-rgb) / <alpha-value>)',
        danger: 'rgb(var(--danger-rgb) / <alpha-value>)',
        line: 'var(--separator)',
        separator: 'var(--separator)',
      },
      fontFamily: {
        sans: [
          '"Nunito"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Text"',
          'system-ui',
          'sans-serif',
        ],
        serif: ['"Playfair Display"', '"New York"', 'Georgia', 'serif'],
      },
      boxShadow: {
        paper: 'var(--card-shadow)',
        elevate: '0 16px 40px rgba(0, 0, 0, 0.14), 0 2px 8px rgba(0, 0, 0, 0.06)',
        dock: 'var(--glass-shadow)',
      },
    },
  },
  plugins: [],
};

export default config;
