import type { Config } from 'tailwindcss';

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: token('background'),
        foreground: token('foreground'),
        card: token('card'),
        border: token('border'),
        ring: token('ring'),
        muted: { DEFAULT: token('muted'), foreground: token('muted-foreground') },
        primary: {
          DEFAULT: token('primary'),
          hover: token('primary-hover'),
          foreground: token('primary-foreground'),
        },
        success: token('success'),
        warning: token('warning'),
        danger: token('danger'),
        info: token('info'),
        // Deep brand blue surface and blue used as text.
        brand: { DEFAULT: token('brand'), foreground: token('brand-foreground'), ink: token('brand-ink') },
        // The always-dark hero and band surfaces of the public site.
        hero: { DEFAULT: token('hero'), foreground: token('hero-foreground') },
        chrome: token('chrome'),
      },
      borderColor: { DEFAULT: token('border') },
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgb(0 8 30 / 0.06), 0 6px 20px rgb(0 8 30 / 0.10)',
        lift: '0 4px 8px rgb(0 8 30 / 0.10), 0 24px 48px rgb(0 8 30 / 0.28)',
        glow: '0 12px 32px -10px rgb(var(--primary) / 0.65)',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        kenburns: { from: { transform: 'scale(1.04)' }, to: { transform: 'scale(1.16)' } },
        sweep: {
          from: { transform: 'translateX(-160%) skewX(-20deg)' },
          to: { transform: 'translateX(260%) skewX(-20deg)' },
        },
        shimmer: { from: { backgroundPosition: '200% 0' }, to: { backgroundPosition: '-200% 0' } },
        rise: {
          from: { opacity: '0', transform: 'translateY(26px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'light-pulse': {
          '0%, 100%': { opacity: '0.55', filter: 'drop-shadow(0 0 3px rgb(40 120 255 / 0.7))' },
          '50%': { opacity: '1', filter: 'drop-shadow(0 0 16px rgb(70 150 255 / 1))' },
        },
        drift: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '50%': { transform: 'translate3d(0, -10px, 0)' },
        },
        road: { from: { backgroundPosition: '0 0' }, to: { backgroundPosition: '-160px 0' } },
        'slash-in': {
          from: { opacity: '0', transform: 'translateX(-60px) skewX(-18deg)' },
          to: { opacity: '1', transform: 'translateX(0) skewX(-18deg)' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 18px rgb(var(--primary) / 0.35)' },
          '50%': { boxShadow: '0 0 38px rgb(var(--primary) / 0.65)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 150ms ease-out',
        'slide-up': 'slide-up 200ms ease-out',
        'slide-in-right': 'slide-in-right 200ms ease-out',
        marquee: 'marquee 36s linear infinite',
        kenburns: 'kenburns 26s ease-in-out infinite alternate',
        sweep: 'sweep 7s ease-in-out infinite',
        shimmer: 'shimmer 7s linear infinite',
        rise: 'rise 800ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'glow-pulse': 'glow-pulse 3s ease-in-out infinite',
        'light-pulse': 'light-pulse 3.2s ease-in-out infinite',
        drift: 'drift 7s ease-in-out infinite',
        road: 'road 2.4s linear infinite',
        'slash-in': 'slash-in 900ms cubic-bezier(0.16, 1, 0.3, 1) both',
      },
    },
  },
  plugins: [],
};

export default config;
