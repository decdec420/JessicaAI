import { LLMProvider, ProviderConfig, CircuitBreakerState } from './types'
import { logger } from '../observability/logger'

export class CircuitBreaker {
  private state: CircuitBreakerState = {
    isOpen: false,
    failureCount: 0,
  }

  constructor(
    private provider: LLMProvider,
    private failureThreshold: number = 5,
    private recoveryTimeMs: number = 60000
  ) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state.isOpen) {
      if (this.canAttemptReset()) {
        logger.info(`Attempting to reset circuit breaker for ${this.provider}`)
        return this.attemptReset(fn)
      }
      throw new Error(`Circuit breaker is OPEN for provider: ${this.provider}`)
    }

    try {
      const result = await fn()
      this.onSuccess()
      return result
    } catch (error) {
      this.onFailure()
      throw error
    }
  }

  private async attemptReset<T>(fn: () => Promise<T>): Promise<T> {
    try {
      const result = await fn()
      this.reset()
      logger.info(`Circuit breaker reset successfully for ${this.provider}`)
      return result
    } catch (error) {
      this.onFailure()
      throw error
    }
  }

  private onSuccess(): void {
    this.state.failureCount = 0
    if (this.state.isOpen) {
      this.reset()
    }
  }

  private onFailure(): void {
    this.state.failureCount++
    this.state.lastFailureTime = new Date()

    if (this.state.failureCount >= this.failureThreshold) {
      this.state.isOpen = true
      this.state.nextAttemptTime = new Date(Date.now() + this.recoveryTimeMs)
      logger.warn(`Circuit breaker opened for ${this.provider} after ${this.state.failureCount} failures`)
    }
  }

  private canAttemptReset(): boolean {
    return this.state.nextAttemptTime ? new Date() >= this.state.nextAttemptTime : false
  }

  private reset(): void {
    this.state.isOpen = false
    this.state.failureCount = 0
    this.state.nextAttemptTime = undefined
  }

  getState(): CircuitBreakerState {
    return { ...this.state }
  }
}
