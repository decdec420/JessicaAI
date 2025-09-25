import { describe, it, expect, vi, beforeEach } from 'vitest'
import { CircuitBreaker } from '../../src/lib/llm/circuit-breaker'
import { LLMProvider } from '../../src/lib/llm/types'

// Mock logger
vi.mock('../../src/lib/observability/logger', () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  }
}))

describe('CircuitBreaker', () => {
  let circuitBreaker: CircuitBreaker
  let mockFn: ReturnType<typeof vi.fn>

  beforeEach(() => {
    circuitBreaker = new CircuitBreaker(LLMProvider.OPENAI, 3, 1000) // 3 failures, 1 second recovery
    mockFn = vi.fn()
  })

  describe('when circuit is closed', () => {
    it('should execute function successfully', async () => {
      mockFn.mockResolvedValue('success')

      const result = await circuitBreaker.execute(mockFn)

      expect(result).toBe('success')
      expect(mockFn).toHaveBeenCalledOnce()
    })

    it('should track failures', async () => {
      mockFn.mockRejectedValue(new Error('failure'))

      await expect(circuitBreaker.execute(mockFn)).rejects.toThrow('failure')

      const state = circuitBreaker.getState()
      expect(state.failureCount).toBe(1)
      expect(state.isOpen).toBe(false)
    })

    it('should open circuit after failure threshold', async () => {
      mockFn.mockRejectedValue(new Error('failure'))

      // Cause 3 failures
      for (let i = 0; i < 3; i++) {
        await expect(circuitBreaker.execute(mockFn)).rejects.toThrow()
      }

      const state = circuitBreaker.getState()
      expect(state.isOpen).toBe(true)
      expect(state.failureCount).toBe(3)
    })
  })

  describe('when circuit is open', () => {
    beforeEach(async () => {
      // Open the circuit by causing failures
      mockFn.mockRejectedValue(new Error('failure'))
      for (let i = 0; i < 3; i++) {
        await expect(circuitBreaker.execute(mockFn)).rejects.toThrow()
      }
    })

    it('should reject immediately without executing function', async () => {
      mockFn.mockClear()
      mockFn.mockResolvedValue('success')

      await expect(circuitBreaker.execute(mockFn)).rejects.toThrow('Circuit breaker is OPEN')

      expect(mockFn).not.toHaveBeenCalled()
    })

    it('should attempt reset after recovery time', async () => {
      // Wait for recovery time
      await new Promise(resolve => setTimeout(resolve, 1100))

      mockFn.mockClear()
      mockFn.mockResolvedValue('success')

      const result = await circuitBreaker.execute(mockFn)

      expect(result).toBe('success')
      expect(mockFn).toHaveBeenCalledOnce()

      const state = circuitBreaker.getState()
      expect(state.isOpen).toBe(false)
      expect(state.failureCount).toBe(0)
    })
  })

  describe('state management', () => {
    it('should reset failure count on success after failures', async () => {
      // Cause 2 failures
      mockFn.mockRejectedValue(new Error('failure'))
      for (let i = 0; i < 2; i++) {
        await expect(circuitBreaker.execute(mockFn)).rejects.toThrow()
      }

      expect(circuitBreaker.getState().failureCount).toBe(2)

      // Then succeed
      mockFn.mockResolvedValue('success')
      await circuitBreaker.execute(mockFn)

      expect(circuitBreaker.getState().failureCount).toBe(0)
    })
  })
})
