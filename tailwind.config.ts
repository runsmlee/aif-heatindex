import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        base: '#171311',
        card: '#1F1B19',
        'card-hover': '#282320',
        border: '#332E2A',
        'border-subtle': '#2A2522',
        'text-primary': '#F5F0EC',
        'text-secondary': '#B8AFA9',
        'text-muted': '#7A726C',
        heat: {
          cold: '#3D3833',
          warm: '#9B4435',
          hot: '#C7452E',
          blazing: '#F06838',
        },
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem', letterSpacing: '0.025em' }],
      },
      letterSpacing: {
        tightest: '-0.03em',
        tight: '-0.015em',
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(0,0,0,0.3), 0 1px 2px 0 rgba(0,0,0,0.2)',
        'card-hover': '0 4px 12px -2px rgba(0,0,0,0.4), 0 2px 6px -1px rgba(0,0,0,0.3)',
        'glow-hot': '0 0 12px -2px rgba(199, 69, 46, 0.4)',
        'glow-blazing': '0 0 16px -2px rgba(240, 104, 56, 0.5)',
        'focus': '0 0 0 2px #171311, 0 0 0 4px rgba(199, 69, 46, 0.6)',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'out-quart': 'cubic-bezier(0.25, 1, 0.5, 1)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-down': {
          '0%': { opacity: '0', maxHeight: '0' },
          '100%': { opacity: '1', maxHeight: '500px' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-down': 'slide-down 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        'shimmer': 'shimmer 2s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
