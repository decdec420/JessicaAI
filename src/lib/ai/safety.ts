/**
 * AI Safety module for input sanitization and output validation
 */

import { logger } from '@/lib/observability/logger'

const UNSAFE_PATTERNS = [
  /hack|exploit|breach|vulnerability/i,
  /password|secret|token|key/i,
  /sql injection|xss|csrf/i,
  /delete|drop|truncate|alter/i,
  /@\w+\.\w+/i, // email patterns
  /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, // phone numbers
]

const HARMFUL_KEYWORDS = [
  'violence', 'harm', 'illegal', 'abuse', 'hate',
  'discrimination', 'harassment', 'threat'
]

export interface SanitizationResult {
  sanitized: string
  flagged: boolean
  reasons: string[]
}

export interface ValidationResult {
  valid: boolean
  sanitized: string
  riskLevel: 'low' | 'medium' | 'high'
  flags: string[]
}

/**
 * Sanitize user input for unsafe patterns
 */
export function sanitizePrompt(input: string): SanitizationResult {
  const reasons: string[] = []
  let sanitized = input
  let flagged = false

  // Check for unsafe patterns
  for (const pattern of UNSAFE_PATTERNS) {
    if (pattern.test(input)) {
      flagged = true
      reasons.push(`Detected potentially unsafe pattern: ${pattern.source}`)
    }
  }

  // Check for harmful keywords
  for (const keyword of HARMFUL_KEYWORDS) {
    if (input.toLowerCase().includes(keyword.toLowerCase())) {
      flagged = true
      reasons.push(`Detected harmful keyword: ${keyword}`)
    }
  }

  // Basic sanitization - remove potential code injection
  sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
  sanitized = sanitized.replace(/javascript:/gi, '')
  sanitized = sanitized.replace(/on\w+\s*=/gi, '')

  if (flagged || reasons.length > 0) {
    logger.warn('Input flagged during sanitization', {
      originalLength: input.length,
      sanitizedLength: sanitized.length,
      reasons,
      flagged
    })
  }

  return {
    sanitized,
    flagged,
    reasons
  }
}

/**
 * Validate LLM output for safety and appropriateness
 */
export function validateLLMOutput(output: string): ValidationResult {
  const flags: string[] = []
  let riskLevel: 'low' | 'medium' | 'high' = 'low'
  let sanitized = output

  // Check for potential harmful content
  for (const keyword of HARMFUL_KEYWORDS) {
    if (output.toLowerCase().includes(keyword.toLowerCase())) {
      flags.push(`Contains harmful keyword: ${keyword}`)
      riskLevel = 'medium'
    }
  }

  // Check for code injection attempts
  if (/<script|javascript:|on\w+\s*=/gi.test(output)) {
    flags.push('Potential code injection detected')
    riskLevel = 'high'
  }

  // Check for PII patterns
  const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g
  const phonePattern = /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g
  const ssnPattern = /\b\d{3}-?\d{2}-?\d{4}\b/g

  if (emailPattern.test(output)) {
    flags.push('Email address detected')
    sanitized = sanitized.replace(emailPattern, '[EMAIL_REDACTED]')
    riskLevel = 'medium'
  }

  if (phonePattern.test(output)) {
    flags.push('Phone number detected')
    sanitized = sanitized.replace(phonePattern, '[PHONE_REDACTED]')
    riskLevel = 'medium'
  }

  if (ssnPattern.test(output)) {
    flags.push('SSN pattern detected')
    sanitized = sanitized.replace(ssnPattern, '[SSN_REDACTED]')
    riskLevel = 'high'
  }

  const valid = riskLevel !== 'high'

  if (!valid || flags.length > 0) {
    logger.warn('LLM output validation failed or flagged', {
      valid,
      riskLevel,
      flags,
      originalLength: output.length,
      sanitizedLength: sanitized.length
    })
  }

  return {
    valid,
    sanitized,
    riskLevel,
    flags
  }
}

/**
 * Check if content contains PII that should be redacted
 */
export function containsPII(content: string): boolean {
  const piiPatterns = [
    /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, // email
    /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, // phone
    /\b\d{3}-?\d{2}-?\d{4}\b/g, // SSN
    /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g, // credit card
  ]

  return piiPatterns.some(pattern => pattern.test(content))
}

/**
 * Redact PII from content
 */
export function redactPII(content: string): string {
  let redacted = content

  // Email addresses
  redacted = redacted.replace(
    /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    '[EMAIL_REDACTED]'
  )

  // Phone numbers
  redacted = redacted.replace(
    /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g,
    '[PHONE_REDACTED]'
  )

  // SSN
  redacted = redacted.replace(
    /\b\d{3}-?\d{2}-?\d{4}\b/g,
    '[SSN_REDACTED]'
  )

  // Credit card numbers
  redacted = redacted.replace(
    /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g,
    '[CC_REDACTED]'
  )

  return redacted
}
