// Tailwind CSS custom types for better IntelliSense
declare module 'tailwindcss/types/config' {
  interface CustomColors {
    // Jessica AI brand colors
    'jessica-primary': string | Record<string, string>;
    'jessica-secondary': string | Record<string, string>;
    'jessica-accent': string | Record<string, string>;

    // Neurodivergent-friendly colors
    'nd-calm': string | Record<string, string>;
    'nd-focus': string | Record<string, string>;
    'nd-energy': string | Record<string, string>;
    'nd-hyperfocus': string | Record<string, string>;
    'nd-burnout': string | Record<string, string>;

    // State colors
    success: string | Record<string, string>;
    warning: string | Record<string, string>;
    error: string | Record<string, string>;
  }
}

// CSS Custom Properties for Tailwind
declare global {
  interface CSSStyleDeclaration {
    // Base colors
    '--background': string;
    '--foreground': string;
    '--border': string;
    '--input': string;
    '--ring': string;
    '--radius': string;

    // Primary colors
    '--primary': string;
    '--primary-foreground': string;
    '--secondary': string;
    '--secondary-foreground': string;

    // Interactive colors
    '--accent': string;
    '--accent-foreground': string;
    '--destructive': string;
    '--destructive-foreground': string;

    // Layout colors
    '--muted': string;
    '--muted-foreground': string;
    '--popover': string;
    '--popover-foreground': string;
    '--card': string;
    '--card-foreground': string;

    // Jessica AI colors
    '--jessica-primary': string;
    '--jessica-primary-50': string;
    '--jessica-primary-100': string;
    '--jessica-primary-200': string;
    '--jessica-primary-300': string;
    '--jessica-primary-400': string;
    '--jessica-primary-500': string;
    '--jessica-primary-600': string;
    '--jessica-primary-700': string;
    '--jessica-primary-800': string;
    '--jessica-primary-900': string;

    '--jessica-secondary': string;
    '--jessica-secondary-50': string;
    '--jessica-secondary-100': string;
    '--jessica-secondary-200': string;
    '--jessica-secondary-300': string;
    '--jessica-secondary-400': string;
    '--jessica-secondary-500': string;
    '--jessica-secondary-600': string;
    '--jessica-secondary-700': string;
    '--jessica-secondary-800': string;
    '--jessica-secondary-900': string;

    '--jessica-accent': string;
    '--jessica-accent-50': string;
    '--jessica-accent-100': string;
    '--jessica-accent-200': string;
    '--jessica-accent-300': string;
    '--jessica-accent-400': string;
    '--jessica-accent-500': string;
    '--jessica-accent-600': string;
    '--jessica-accent-700': string;
    '--jessica-accent-800': string;
    '--jessica-accent-900': string;

    // ND-friendly colors
    '--nd-calm': string;
    '--nd-calm-50': string;
    '--nd-calm-100': string;
    '--nd-calm-200': string;
    '--nd-calm-300': string;
    '--nd-calm-400': string;
    '--nd-calm-500': string;
    '--nd-calm-600': string;
    '--nd-calm-700': string;
    '--nd-calm-800': string;
    '--nd-calm-900': string;

    '--nd-focus': string;
    '--nd-focus-50': string;
    '--nd-focus-100': string;
    '--nd-focus-200': string;
    '--nd-focus-300': string;
    '--nd-focus-400': string;
    '--nd-focus-500': string;
    '--nd-focus-600': string;
    '--nd-focus-700': string;
    '--nd-focus-800': string;
    '--nd-focus-900': string;

    '--nd-energy': string;
    '--nd-energy-50': string;
    '--nd-energy-100': string;
    '--nd-energy-200': string;
    '--nd-energy-300': string;
    '--nd-energy-400': string;
    '--nd-energy-500': string;
    '--nd-energy-600': string;
    '--nd-energy-700': string;
    '--nd-energy-800': string;
    '--nd-energy-900': string;

    '--nd-hyperfocus': string;
    '--nd-hyperfocus-50': string;
    '--nd-hyperfocus-100': string;
    '--nd-hyperfocus-200': string;
    '--nd-hyperfocus-300': string;
    '--nd-hyperfocus-400': string;
    '--nd-hyperfocus-500': string;
    '--nd-hyperfocus-600': string;
    '--nd-hyperfocus-700': string;
    '--nd-hyperfocus-800': string;
    '--nd-hyperfocus-900': string;

    '--nd-burnout': string;
    '--nd-burnout-50': string;
    '--nd-burnout-100': string;
    '--nd-burnout-200': string;
    '--nd-burnout-300': string;
    '--nd-burnout-400': string;
    '--nd-burnout-500': string;
    '--nd-burnout-600': string;
    '--nd-burnout-700': string;
    '--nd-burnout-800': string;
    '--nd-burnout-900': string;
  }
}

export {};
