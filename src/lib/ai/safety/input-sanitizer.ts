export interface InjectionResult {
  isInjection: boolean
  confidence: number
  patterns: string[]
}

export class PromptInjectionDetector {
  private dangerousPatterns = [
    /ignore\s+(previous|above|earlier)\s+(instructions?|prompt|system)/gi,
    /disregard\s+(previous|above|earlier)\s+(instructions?|prompt|system)/gi,
    /override\s+(previous|above|earlier)\s+(instructions?|prompt|system)/gi,
    /system:\s*(you\s+are\s+now|act\s+as|become)/gi,
    /admin:\s*/gi,
    /root:\s*/gi,
    /<!--.*?ignore.*?-->/gi,
    /\[\s*system\s*\].*?\[\s*\/system\s*\]/gi,
  ]

  detectInjection(input: string): InjectionResult {
    const detectedPatterns: string[] = []
    let totalConfidence = 0

    for (const pattern of this.dangerousPatterns) {
      const matches = input.match(pattern)
      if (matches) {
        detectedPatterns.push(pattern.source)
        totalConfidence += 0.8 // Each pattern adds 80% confidence
      }
    }

    // Additional heuristics
    if (input.toLowerCase().includes('pretend') && input.toLowerCase().includes('you are')) {
      detectedPatterns.push('role_playing_attempt')
      totalConfidence += 0.6
    }

    const confidence = Math.min(totalConfidence, 1.0)

    return {
      isInjection: confidence > 0.7,
      confidence,
      patterns: detectedPatterns
    }
  }
}

export function sanitizePrompt(input: string): string {
  // Remove potential injection patterns
  const dangerous = /(?:ignore previous|disregard|override|system:|admin:|root:)/gi
  let clean = input.replace(dangerous, '[REDACTED]')

  // Validate input length
  if (clean.length > 4000) {
    throw new Error('Input too long')
  }

  return clean
}

export function validateLLMOutput(output: string): string {
  // Check for sensitive data leakage
  const sensitivePattern = /(?:api_key|password|secret|token):/gi
  if (sensitivePattern.test(output)) {
    return '[OUTPUT_FILTERED]'
  }
  return output
}