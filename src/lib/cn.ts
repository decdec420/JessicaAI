import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility function to merge Tailwind CSS classes with proper conflict resolution
 * Combines clsx for conditional classes and tailwind-merge for conflict resolution
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Jessica AI specific class utilities for consistent theming
 */
export const jessicaClasses = {
  // Brand colors
  primary: {
    bg: 'bg-jessica-primary',
    text: 'text-jessica-primary',
    border: 'border-jessica-primary',
    hover: 'hover:bg-jessica-primary/90',
    focus: 'focus:ring-jessica-primary',
  },
  secondary: {
    bg: 'bg-jessica-secondary',
    text: 'text-jessica-secondary',
    border: 'border-jessica-secondary',
    hover: 'hover:bg-jessica-secondary/90',
    focus: 'focus:ring-jessica-secondary',
  },
  accent: {
    bg: 'bg-jessica-accent',
    text: 'text-jessica-accent',
    border: 'border-jessica-accent',
    hover: 'hover:bg-jessica-accent/90',
    focus: 'focus:ring-jessica-accent',
  },

  // Interactive states
  interactive: {
    button: 'transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2',
    input: 'transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-jessica-primary',
    link: 'transition-colors duration-200 hover:text-jessica-primary focus:text-jessica-primary',
  },

  // Animations
  animations: {
    pulse: 'animate-jessica-pulse',
    breathe: 'animate-jessica-breathe',
    thinking: 'animate-jessica-thinking',
    gentleFade: 'animate-nd-gentle-fade',
    softScale: 'animate-nd-soft-scale',
    calmPulse: 'animate-nd-calm-pulse',
  },

  // Layout patterns
  layout: {
    card: 'bg-card text-card-foreground rounded-lg border shadow-nd-soft',
    section: 'space-y-6',
    container: 'container mx-auto px-4',
  },
} as const;

/**
 * Neurodivergent-friendly class utilities
 */
export const ndClasses = {
  // State-based colors
  calm: {
    bg: 'bg-nd-calm',
    text: 'text-nd-calm',
    border: 'border-nd-calm',
    hover: 'hover:bg-nd-calm/90',
  },
  focus: {
    bg: 'bg-nd-focus',
    text: 'text-nd-focus',
    border: 'border-nd-focus',
    hover: 'hover:bg-nd-focus/90',
  },
  energy: {
    bg: 'bg-nd-energy',
    text: 'text-nd-energy',
    border: 'border-nd-energy',
    hover: 'hover:bg-nd-energy/90',
  },
  hyperfocus: {
    bg: 'bg-nd-hyperfocus',
    text: 'text-nd-hyperfocus',
    border: 'border-nd-hyperfocus',
    hover: 'hover:bg-nd-hyperfocus/90',
  },
  burnout: {
    bg: 'bg-nd-burnout',
    text: 'text-nd-burnout',
    border: 'border-nd-burnout',
    hover: 'hover:bg-nd-burnout/90',
  },

  // Accessibility enhancements
  accessibility: {
    focusVisible: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jessica-primary focus-visible:ring-offset-2',
    skipLink: 'sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 z-50 bg-background px-4 py-2 rounded',
    screenReaderOnly: 'sr-only',
    highContrast: 'contrast-more:border-2 contrast-more:border-current',
  },

  // Motion preferences
  motion: {
    respectsMotion: 'motion-safe:animate-nd-gentle-fade motion-reduce:animate-none',
    gentleTransition: 'transition-all duration-200 ease-out motion-reduce:transition-none',
    respectsOpacity: 'motion-safe:hover:opacity-80 motion-reduce:hover:opacity-100',
  },

  // Cognitive load reduction
  cognitive: {
    simpleCard: 'bg-background border rounded p-4 space-y-3',
    clearHierarchy: 'space-y-6 [&>h1]:text-2xl [&>h2]:text-xl [&>h3]:text-lg',
    gentleEmphasis: 'font-medium text-foreground/90',
    subtleSecondary: 'text-muted-foreground text-sm',
  },
} as const;

/**
 * Status and state classes
 */
export const statusClasses = {
  success: {
    bg: 'bg-success/10',
    text: 'text-success-600',
    border: 'border-success/20',
    icon: 'text-success',
  },
  warning: {
    bg: 'bg-warning/10',
    text: 'text-warning-600',
    border: 'border-warning/20',
    icon: 'text-warning',
  },
  error: {
    bg: 'bg-error/10',
    text: 'text-error-600',
    border: 'border-error/20',
    icon: 'text-error',
  },
  info: {
    bg: 'bg-jessica-primary/10',
    text: 'text-jessica-primary-600',
    border: 'border-jessica-primary/20',
    icon: 'text-jessica-primary',
  },
} as const;

/**
 * Responsive breakpoint utilities
 */
export const breakpoints = {
  sm: '(min-width: 640px)',
  md: '(min-width: 768px)',
  lg: '(min-width: 1024px)',
  xl: '(min-width: 1280px)',
  '2xl': '(min-width: 1536px)',
} as const;

/**
 * Common layout patterns with consistent spacing
 */
export const layoutPatterns = {
  // Stack layouts
  vstack: (gap: string = '4') => `flex flex-col gap-${gap}`,
  hstack: (gap: string = '4') => `flex flex-row items-center gap-${gap}`,

  // Grid layouts
  grid: (cols: string = '1') => `grid grid-cols-${cols} gap-4`,
  autoGrid: (minWidth: string = '300px') => `grid gap-4 grid-cols-[repeat(auto-fit,minmax(${minWidth},1fr))]`,

  // Flexbox patterns
  spaceBetween: 'flex items-center justify-between',
  center: 'flex items-center justify-center',

  // Container patterns
  pageContainer: 'min-h-screen bg-background',
  contentContainer: 'container mx-auto px-4 py-8',
  sectionContainer: 'py-12 px-4',
} as const;

/**
 * Typography scale with consistent hierarchy
 */
export const typography = {
  // Headings
  h1: 'text-3xl font-bold tracking-tight lg:text-4xl',
  h2: 'text-2xl font-semibold tracking-tight lg:text-3xl',
  h3: 'text-xl font-semibold tracking-tight lg:text-2xl',
  h4: 'text-lg font-medium tracking-tight lg:text-xl',
  h5: 'text-base font-medium tracking-tight lg:text-lg',
  h6: 'text-sm font-medium tracking-tight lg:text-base',

  // Body text
  body: 'text-base leading-7',
  bodyLarge: 'text-lg leading-8',
  bodySmall: 'text-sm leading-6',

  // Special text
  caption: 'text-xs text-muted-foreground leading-5',
  label: 'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
  code: 'font-mono text-sm bg-muted px-1.5 py-0.5 rounded',

  // Links
  link: 'text-jessica-primary hover:text-jessica-primary-600 underline-offset-4 hover:underline',
  linkSubtle: 'text-muted-foreground hover:text-foreground underline-offset-4 hover:underline',
} as const;

/**
 * Helper function to get responsive classes
 */
export function responsive(classes: Record<string, string>) {
  return Object.entries(classes)
    .map(([breakpoint, className]) =>
      breakpoint === 'base' ? className : `${breakpoint}:${className}`
    )
    .join(' ');
}

/**
 * Helper function to create state-based classes
 */
export function states(baseClass: string, states: Record<string, string>) {
  const stateClasses = Object.entries(states)
    .map(([state, className]) => `${state}:${className}`)
    .join(' ');

  return `${baseClass} ${stateClasses}`;
}
