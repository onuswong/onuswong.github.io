/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          '"PingFang HK"',
          '"Noto Sans TC"',
          '"Microsoft JhengHei"',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Consolas',
          'monospace',
        ],
      },
      boxShadow: {
        glass: '0 10px 35px -10px rgba(15, 23, 42, 0.18), 0 1px 2px rgba(15, 23, 42, 0.06)',
        'glass-dark': '0 14px 40px -10px rgba(2, 6, 23, 0.55), 0 1px 2px rgba(255, 255, 255, 0.05)',
      },
    },
  },
  plugins: [],
};
