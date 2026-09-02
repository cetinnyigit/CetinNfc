import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#14110E',
          800: '#241F19',
          600: '#3D362C',
          400: '#6B6255',
        },
        paper: {
          DEFAULT: '#F7F4EE',
          200: '#EFEAE0',
          300: '#E6E0D2',
        },
        brass: {
          DEFAULT: '#A97B2E',
          light: '#E2C486',
          dark: '#8A6224',
        },
        verd: {
          DEFAULT: '#1E4A3C',
          light: '#2F6E58',
        },
        rule: '#D9D1C0',
        'rule-dark': '#3A342A',
      },
      fontFamily: {
        display: ['var(--font-display)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        // Yuvarlak "SaaS kart" görünümünden kaçınmak için köşeler bilinçli olarak keskin.
        none: '0px',
        sm: '2px',
        DEFAULT: '3px',
        md: '4px',
        lg: '4px',
        xl: '4px',
      },
      maxWidth: {
        prose: '62ch',
      },
      letterSpacing: {
        label: '0.14em',
      },
      keyframes: {
        'rise-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'rise-in': 'rise-in 260ms ease-out both',
      },
    },
  },
  plugins: [],
}

export default config
