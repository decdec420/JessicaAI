import React from 'react';
import { cn, jessicaClasses, ndClasses, typography, layoutPatterns } from '@/lib/cn';

/**
 * Example component demonstrating Tailwind CSS IntelliSense features
 * This component showcases:
 * - Custom Jessica AI colors
 * - Neurodivergent-friendly design patterns
 * - Accessibility features
 * - Responsive design
 * - Animation support
 * - Type-safe class utilities
 */
export function TailwindShowcase() {
  return (
    <div className={cn(
      layoutPatterns.pageContainer,
      "text-foreground"
    )}>
      <div className={layoutPatterns.contentContainer}>

        {/* Header Section */}
        <header className={cn(
          layoutPatterns.sectionContainer,
          "text-center"
        )}>
          <h1 className={cn(
            typography.h1,
            jessicaClasses.primary.text,
            jessicaClasses.animations.gentleFade
          )}>
            Jessica AI Design System
          </h1>
          <p className={cn(
            typography.body,
            "text-muted-foreground",
            "max-w-2xl mx-auto mt-4"
          )}>
            A comprehensive design system built for neurodivergent users with
            accessibility, cognitive load management, and beautiful aesthetics in mind.
          </p>
        </header>

        {/* Color Palette Section */}
        <section className={layoutPatterns.sectionContainer}>
          <h2 className={typography.h2}>Color Palette</h2>

          {/* Jessica Brand Colors */}
          <div className="mb-8">
            <h3 className={typography.h3}>Jessica Brand Colors</h3>
            <div className={layoutPatterns.autoGrid('200px')}>
              <div className={cn(
                "p-6 rounded-lg shadow-nd-soft",
                jessicaClasses.primary.bg,
                "text-white"
              )}>
                <div className={typography.h4}>Primary</div>
                <div className="text-sm opacity-90">jessica-primary</div>
              </div>
              <div className={cn(
                "p-6 rounded-lg shadow-nd-soft",
                jessicaClasses.secondary.bg,
                "text-white"
              )}>
                <div className={typography.h4}>Secondary</div>
                <div className="text-sm opacity-90">jessica-secondary</div>
              </div>
              <div className={cn(
                "p-6 rounded-lg shadow-nd-soft",
                jessicaClasses.accent.bg,
                "text-white"
              )}>
                <div className={typography.h4}>Accent</div>
                <div className="text-sm opacity-90">jessica-accent</div>
              </div>
            </div>
          </div>

          {/* ND-Friendly Colors */}
          <div className="mb-8">
            <h3 className={typography.h3}>Neurodivergent-Friendly States</h3>
            <div className={layoutPatterns.autoGrid('200px')}>
              <div className={cn(
                "p-6 rounded-lg shadow-nd-soft",
                ndClasses.calm.bg,
                "text-white"
              )}>
                <div className={typography.h4}>Calm</div>
                <div className="text-sm opacity-90">nd-calm</div>
              </div>
              <div className={cn(
                "p-6 rounded-lg shadow-nd-soft",
                ndClasses.focus.bg,
                "text-white"
              )}>
                <div className={typography.h4}>Focus</div>
                <div className="text-sm opacity-90">nd-focus</div>
              </div>
              <div className={cn(
                "p-6 rounded-lg shadow-nd-soft",
                ndClasses.energy.bg,
                "text-white"
              )}>
                <div className={typography.h4}>Energy</div>
                <div className="text-sm opacity-90">nd-energy</div>
              </div>
              <div className={cn(
                "p-6 rounded-lg shadow-nd-soft",
                ndClasses.hyperfocus.bg,
                "text-white"
              )}>
                <div className={typography.h4}>Hyperfocus</div>
                <div className="text-sm opacity-90">nd-hyperfocus</div>
              </div>
              <div className={cn(
                "p-6 rounded-lg shadow-nd-soft",
                ndClasses.burnout.bg,
                "text-white"
              )}>
                <div className={typography.h4}>Burnout</div>
                <div className="text-sm opacity-90">nd-burnout</div>
              </div>
            </div>
          </div>
        </section>

        {/* Typography Section */}
        <section className={layoutPatterns.sectionContainer}>
          <h2 className={typography.h2}>Typography Scale</h2>
          <div className="space-y-4">
            <div className={typography.h1}>Heading 1 - Main page title</div>
            <div className={typography.h2}>Heading 2 - Section title</div>
            <div className={typography.h3}>Heading 3 - Subsection title</div>
            <div className={typography.h4}>Heading 4 - Component title</div>
            <div className={typography.h5}>Heading 5 - Small title</div>
            <div className={typography.h6}>Heading 6 - Micro title</div>
            <div className={typography.bodyLarge}>Large body text for emphasis</div>
            <div className={typography.body}>Regular body text for content</div>
            <div className={typography.bodySmall}>Small body text for details</div>
            <div className={typography.caption}>Caption text for metadata</div>
            <div className={typography.label}>Label text for forms</div>
            <span className={typography.code}>Code text for inline code</span>
          </div>
        </section>

        {/* Interactive Elements */}
        <section className={layoutPatterns.sectionContainer}>
          <h2 className={typography.h2}>Interactive Elements</h2>

          <div className={layoutPatterns.autoGrid('250px')}>
            {/* Primary Button */}
            <button className={cn(
              "px-6 py-3 rounded-lg font-medium",
              jessicaClasses.primary.bg,
              "text-white",
              jessicaClasses.primary.hover,
              jessicaClasses.interactive.button,
              ndClasses.accessibility.focusVisible
            )}>
              Primary Button
            </button>

            {/* Secondary Button */}
            <button className={cn(
              "px-6 py-3 rounded-lg font-medium border",
              jessicaClasses.secondary.border,
              jessicaClasses.secondary.text,
              "hover:bg-jessica-secondary/10",
              jessicaClasses.interactive.button,
              ndClasses.accessibility.focusVisible
            )}>
              Secondary Button
            </button>

            {/* ND-Friendly Button */}
            <button className={cn(
              "px-6 py-3 rounded-lg font-medium",
              ndClasses.calm.bg,
              "text-white",
              ndClasses.calm.hover,
              ndClasses.motion.gentleTransition,
              ndClasses.accessibility.focusVisible,
              ndClasses.accessibility.highContrast
            )}>
              ND-Friendly Button
            </button>
          </div>
        </section>

        {/* Animation Examples */}
        <section className={layoutPatterns.sectionContainer}>
          <h2 className={typography.h2}>Animations</h2>
          <div className={layoutPatterns.hstack('8')}>
            <div className={cn(
              "w-16 h-16 rounded-full",
              jessicaClasses.primary.bg,
              jessicaClasses.animations.pulse
            )} />
            <div className={cn(
              "w-16 h-16 rounded-full",
              jessicaClasses.secondary.bg,
              jessicaClasses.animations.breathe
            )} />
            <div className={cn(
              "w-16 h-16 rounded-full",
              ndClasses.calm.bg,
              jessicaClasses.animations.calmPulse
            )} />
          </div>
        </section>

        {/* Form Elements */}
        <section className={layoutPatterns.sectionContainer}>
          <h2 className={typography.h2}>Form Elements</h2>
          <form className="max-w-md space-y-6">
            <div>
              <label className={cn(typography.label, "block mb-2")}>
                Email Address
              </label>
              <input
                type="email"
                className={cn(
                  "w-full px-4 py-2 rounded-lg border",
                  "bg-background border-input",
                  jessicaClasses.interactive.input,
                  ndClasses.accessibility.focusVisible,
                  ndClasses.accessibility.highContrast
                )}
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label className={cn(typography.label, "block mb-2")}>
                Message
              </label>
              <textarea
                rows={4}
                className={cn(
                  "w-full px-4 py-2 rounded-lg border",
                  "bg-background border-input",
                  jessicaClasses.interactive.input,
                  ndClasses.accessibility.focusVisible,
                  ndClasses.accessibility.highContrast
                )}
                placeholder="What can Jessica help you with today?"
              />
            </div>

            <button
              type="submit"
              className={cn(
                "w-full px-6 py-3 rounded-lg font-medium",
                jessicaClasses.primary.bg,
                "text-white",
                jessicaClasses.primary.hover,
                jessicaClasses.interactive.button,
                ndClasses.accessibility.focusVisible
              )}
            >
              Send Message
            </button>
          </form>
        </section>

        {/* Accessibility Features */}
        <section className={layoutPatterns.sectionContainer}>
          <h2 className={typography.h2}>Accessibility Features</h2>

          {/* Skip Link Example */}
          <a
            href="#main-content"
            className={ndClasses.accessibility.skipLink}
          >
            Skip to main content
          </a>

          {/* Screen Reader Only Text */}
          <span className={ndClasses.accessibility.screenReaderOnly}>
            This text is only visible to screen readers
          </span>

          {/* High Contrast Example */}
          <div className={cn(
            "p-4 rounded-lg border",
            jessicaClasses.layout.card,
            ndClasses.accessibility.highContrast
          )}>
            <p>This card adapts to high contrast preferences</p>
          </div>
        </section>

        {/* Responsive Grid Example */}
        <section className={layoutPatterns.sectionContainer}>
          <h2 className={typography.h2}>Responsive Layout</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  jessicaClasses.layout.card,
                  "p-6",
                  jessicaClasses.animations.gentleFade
                )}
              >
                <h3 className={typography.h4}>Card {i + 1}</h3>
                <p className={cn(typography.body, "mt-2")}>
                  This card demonstrates responsive grid layouts with
                  consistent spacing and styling.
                </p>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
