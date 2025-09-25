import winston from 'winston'

// PII-safe logging - redact sensitive information
const redactSensitiveData = (info: any) => {
  const sensitiveKeys = ['password', 'token', 'key', 'secret', 'auth', 'session', 'email']

  if (typeof info === 'object' && info !== null) {
    const sanitized = { ...info }

    // Recursively sanitize object
    const sanitizeObject = (obj: any): any => {
      if (typeof obj !== 'object' || obj === null) return obj

      const result: any = Array.isArray(obj) ? [] : {}

      for (const [key, value] of Object.entries(obj)) {
        const lowercaseKey = key.toLowerCase()
        const isSensitive = sensitiveKeys.some(sensitive => lowercaseKey.includes(sensitive))

        if (isSensitive) {
          result[key] = '[REDACTED]'
        } else if (typeof value === 'object' && value !== null) {
          result[key] = sanitizeObject(value)
        } else {
          result[key] = value
        }
      }

      return result
    }

    return sanitizeObject(sanitized)
  }

  return info
}

// Custom format for structured logging
const structuredFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf((info) => {
    const sanitized = redactSensitiveData(info)
    return JSON.stringify(sanitized)
  })
)

// Create logger instance
export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: structuredFormat,
  defaultMeta: {
    service: 'jessicaai',
    environment: process.env.NODE_ENV || 'development',
    version: process.env.npm_package_version || '1.0.0'
  },
  transports: [
    // Console transport for development
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
  ],
})

// Add production transports
if (process.env.NODE_ENV === 'production') {
  // File transport for production logs
  logger.add(new winston.transports.File({
    filename: 'logs/error.log',
    level: 'error'
  }))

  logger.add(new winston.transports.File({
    filename: 'logs/combined.log'
  }))
}

// Utility functions for common logging patterns
export const logLLMRequest = (provider: string, model: string, tokens: number, latency: number, cost?: number) => {
  logger.info('LLM request completed', {
    type: 'llm_request',
    provider,
    model,
    tokens,
    latency,
    cost,
    timestamp: new Date().toISOString(),
  })
}

export const logSecurityEvent = (eventType: string, userId: string, details: any) => {
  logger.warn('Security event detected', {
    type: 'security_event',
    eventType,
    userId,
    details: redactSensitiveData(details),
    timestamp: new Date().toISOString(),
  })
}

export const logAgentAction = (userId: string, action: string, approved: boolean, riskLevel: string) => {
  logger.info('Agent action', {
    type: 'agent_action',
    userId,
    action,
    approved,
    riskLevel,
    timestamp: new Date().toISOString(),
  })
}

export const logPerformanceMetric = (metric: string, value: number, unit: string, tags?: Record<string, string>) => {
  logger.info('Performance metric', {
    type: 'performance',
    metric,
    value,
    unit,
    tags,
    timestamp: new Date().toISOString(),
  })
}
