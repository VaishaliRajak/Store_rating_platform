/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: '#F7F6F3',
        surface: '#FFFFFF',
        borderline: '#E5E4DF',
        ink: '#18181B',
        accent: {
          DEFAULT: '#166534',
          hover: '#14532D',
        },
      },
    },
  },
  plugins: [],
};
