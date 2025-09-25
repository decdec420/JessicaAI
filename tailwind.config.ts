import type { Config } from "tailwindcss"

const config: Config = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
    './stories/**/*.{js,jsx,ts,tsx,mdx}', // Storybook support
    './docs/**/*.{md,mdx}', // Documentation
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        // Base shadcn/ui colors with CSS custom properties
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },

        // Jessica AI brand colors
        "jessica-primary": {
          50: "hsl(var(--jessica-primary-50))",
          100: "hsl(var(--jessica-primary-100))",
          200: "hsl(var(--jessica-primary-200))",
          300: "hsl(var(--jessica-primary-300))",
          400: "hsl(var(--jessica-primary-400))",
          500: "hsl(var(--jessica-primary-500))",
          600: "hsl(var(--jessica-primary-600))",
          700: "hsl(var(--jessica-primary-700))",
          800: "hsl(var(--jessica-primary-800))",
          900: "hsl(var(--jessica-primary-900))",
          DEFAULT: "hsl(var(--jessica-primary))",
        },
        "jessica-secondary": {
          50: "hsl(var(--jessica-secondary-50))",
          100: "hsl(var(--jessica-secondary-100))",
          200: "hsl(var(--jessica-secondary-200))",
          300: "hsl(var(--jessica-secondary-300))",
          400: "hsl(var(--jessica-secondary-400))",
          500: "hsl(var(--jessica-secondary-500))",
          600: "hsl(var(--jessica-secondary-600))",
          700: "hsl(var(--jessica-secondary-700))",
          800: "hsl(var(--jessica-secondary-800))",
          900: "hsl(var(--jessica-secondary-900))",
          DEFAULT: "hsl(var(--jessica-secondary))",
        },
        "jessica-accent": {
          50: "hsl(var(--jessica-accent-50))",
          100: "hsl(var(--jessica-accent-100))",
          200: "hsl(var(--jessica-accent-200))",
          300: "hsl(var(--jessica-accent-300))",
          400: "hsl(var(--jessica-accent-400))",
          500: "hsl(var(--jessica-accent-500))",
          600: "hsl(var(--jessica-accent-600))",
          700: "hsl(var(--jessica-accent-700))",
          800: "hsl(var(--jessica-accent-800))",
          900: "hsl(var(--jessica-accent-900))",
          DEFAULT: "hsl(var(--jessica-accent))",
        },

        // Neurodivergent-friendly color system
        "nd-calm": {
          50: "hsl(var(--nd-calm-50))",
          100: "hsl(var(--nd-calm-100))",
          200: "hsl(var(--nd-calm-200))",
          300: "hsl(var(--nd-calm-300))",
          400: "hsl(var(--nd-calm-400))",
          500: "hsl(var(--nd-calm-500))",
          600: "hsl(var(--nd-calm-600))",
          700: "hsl(var(--nd-calm-700))",
          800: "hsl(var(--nd-calm-800))",
          900: "hsl(var(--nd-calm-900))",
          DEFAULT: "hsl(var(--nd-calm))",
        },
        "nd-focus": {
          50: "hsl(var(--nd-focus-50))",
          100: "hsl(var(--nd-focus-100))",
          200: "hsl(var(--nd-focus-200))",
          300: "hsl(var(--nd-focus-300))",
          400: "hsl(var(--nd-focus-400))",
          500: "hsl(var(--nd-focus-500))",
          600: "hsl(var(--nd-focus-600))",
          700: "hsl(var(--nd-focus-700))",
          800: "hsl(var(--nd-focus-800))",
          900: "hsl(var(--nd-focus-900))",
          DEFAULT: "hsl(var(--nd-focus))",
        },
        "nd-energy": {
          50: "hsl(var(--nd-energy-50))",
          100: "hsl(var(--nd-energy-100))",
          200: "hsl(var(--nd-energy-200))",
          300: "hsl(var(--nd-energy-300))",
          400: "hsl(var(--nd-energy-400))",
          500: "hsl(var(--nd-energy-500))",
          600: "hsl(var(--nd-energy-600))",
          700: "hsl(var(--nd-energy-700))",
          800: "hsl(var(--nd-energy-800))",
          900: "hsl(var(--nd-energy-900))",
          DEFAULT: "hsl(var(--nd-energy))",
        },
        "nd-hyperfocus": {
          50: "hsl(var(--nd-hyperfocus-50))",
          100: "hsl(var(--nd-hyperfocus-100))",
          200: "hsl(var(--nd-hyperfocus-200))",
          300: "hsl(var(--nd-hyperfocus-300))",
          400: "hsl(var(--nd-hyperfocus-400))",
          500: "hsl(var(--nd-hyperfocus-500))",
          600: "hsl(var(--nd-hyperfocus-600))",
          700: "hsl(var(--nd-hyperfocus-700))",
          800: "hsl(var(--nd-hyperfocus-800))",
          900: "hsl(var(--nd-hyperfocus-900))",
          DEFAULT: "hsl(var(--nd-hyperfocus))",
        },
        "nd-burnout": {
          50: "hsl(var(--nd-burnout-50))",
          100: "hsl(var(--nd-burnout-100))",
          200: "hsl(var(--nd-burnout-200))",
          300: "hsl(var(--nd-burnout-300))",
          400: "hsl(var(--nd-burnout-400))",
          500: "hsl(var(--nd-burnout-500))",
          600: "hsl(var(--nd-burnout-600))",
          700: "hsl(var(--nd-burnout-700))",
          800: "hsl(var(--nd-burnout-800))",
          900: "hsl(var(--nd-burnout-900))",
          DEFAULT: "hsl(var(--nd-burnout))",
        },

        // Success, warning, error states
        success: {
          50: "hsl(142, 76%, 95%)",
          100: "hsl(142, 85%, 85%)",
          500: "hsl(142, 76%, 36%)",
          600: "hsl(142, 72%, 29%)",
          DEFAULT: "hsl(142, 76%, 36%)",
        },
        warning: {
          50: "hsl(43, 96%, 89%)",
          100: "hsl(43, 100%, 78%)",
          500: "hsl(43, 96%, 56%)",
          600: "hsl(43, 87%, 45%)",
          DEFAULT: "hsl(43, 96%, 56%)",
        },
        error: {
          50: "hsl(0, 86%, 97%)",
          100: "hsl(0, 93%, 94%)",
          500: "hsl(0, 84%, 60%)",
          600: "hsl(0, 72%, 51%)",
          DEFAULT: "hsl(0, 84%, 60%)",
        },
      },
      animation: {
        // Jessica AI animations
        "jessica-pulse": "jessica-pulse 2s ease-in-out infinite",
        "jessica-breathe": "jessica-breathe 3s ease-in-out infinite",
        "jessica-thinking": "jessica-thinking 1.5s ease-in-out infinite",

        // ND-friendly animations (subtle, respectful of motion sensitivity)
        "nd-gentle-fade": "nd-gentle-fade 0.3s ease-out",
        "nd-soft-scale": "nd-soft-scale 0.2s ease-out",
        "nd-calm-pulse": "nd-calm-pulse 4s ease-in-out infinite",

        // UI animations
        "slide-in": "slide-in 0.2s ease-out",
        "slide-out": "slide-out 0.2s ease-in",
        "fade-in": "fade-in 0.15s ease-out",
        "fade-out": "fade-out 0.15s ease-in",

        // Accessibility-respecting animations
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "collapsible-down": "collapsible-down 0.2s ease-out",
        "collapsible-up": "collapsible-up 0.2s ease-in",
      },
      keyframes: {
        "jessica-pulse": {
          "0%, 100%": {
            opacity: "1",
            transform: "scale(1)"
          },
          "50%": {
            opacity: "0.8",
            transform: "scale(1.02)"
          },
        },
        "jessica-breathe": {
          "0%, 100%": {
            transform: "scale(1)",
            opacity: "1"
          },
          "50%": {
            transform: "scale(1.05)",
            opacity: "0.9"
          },
        },
        "jessica-thinking": {
          "0%, 100%": {
            transform: "rotate(0deg)"
          },
          "25%": {
            transform: "rotate(1deg)"
          },
          "75%": {
            transform: "rotate(-1deg)"
          },
        },
        "nd-gentle-fade": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "nd-soft-scale": {
          from: {
            opacity: "0",
            transform: "scale(0.98)"
          },
          to: {
            opacity: "1",
            transform: "scale(1)"
          },
        },
        "nd-calm-pulse": {
          "0%, 100%": {
            opacity: "0.6"
          },
          "50%": {
            opacity: "0.8"
          },
        },
        "slide-in": {
          from: {
            transform: "translateX(-100%)"
          },
          to: {
            transform: "translateX(0)"
          },
        },
        "slide-out": {
          from: {
            transform: "translateX(0)"
          },
          to: {
            transform: "translateX(-100%)"
          },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-out": {
          from: { opacity: "1" },
          to: { opacity: "0" },
        },
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "collapsible-down": {
          from: { height: "0" },
          to: { height: "var(--radix-collapsible-content-height)" },
        },
        "collapsible-up": {
          from: { height: "var(--radix-collapsible-content-height)" },
          to: { height: "0" },
        },
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "Noto Sans",
          "sans-serif",
          "Apple Color Emoji",
          "Segoe UI Emoji",
          "Segoe UI Symbol",
          "Noto Color Emoji"
        ],
        mono: [
          "var(--font-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "Liberation Mono",
          "Courier New",
          "monospace"
        ],
        display: [
          "var(--font-display)",
          "ui-sans-serif",
          "system-ui"
        ],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      },
      borderRadius: {
        'lg': 'var(--radius)',
        'md': 'calc(var(--radius) - 2px)',
        'sm': 'calc(var(--radius) - 4px)',
      },
      boxShadow: {
        'nd-soft': '0 2px 8px rgba(0, 0, 0, 0.06)',
        'nd-medium': '0 4px 16px rgba(0, 0, 0, 0.08)',
        'nd-strong': '0 8px 32px rgba(0, 0, 0, 0.12)',
        'jessica-glow': '0 0 20px rgba(var(--jessica-primary), 0.3)',
      },
      backdropBlur: {
        'xs': '2px',
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    require("@tailwindcss/typography"),
  ],
}

export default config
