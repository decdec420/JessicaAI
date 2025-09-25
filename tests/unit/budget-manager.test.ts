import { describe, it, expect, vi, beforeEach } from 'vitest'
import { BudgetManager } from '../../src/lib/llm/budget-manager'
import { BudgetLimits } from '../../src/lib/llm/types'

// Mock logger
vi.mock('../../src/lib/observability/logger', () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  }
}))

describe('BudgetManager', () => {
  let budgetManager: BudgetManager
  let budgetLimits: BudgetLimits

  beforeEach(() => {
    budgetLimits = {
      maxTokensPerRequest: 1000,
      maxTokensPerSession: 5000,
      maxCostPerSession: 10.0,
      maxWallTimeMs: 60000,
      maxRequestsPerSession: 10
    }
    budgetManager = new BudgetManager(budgetLimits)
  })

  describe('checkBudget', () => {
    it('should allow requests within limits', async () => {
      await expect(budgetManager.checkBudget('session1', 500)).resolves.not.toThrow()
    })

    it('should reject requests exceeding token limit', async () => {
      await expect(budgetManager.checkBudget('session1', 1500))
        .rejects.toThrow('Request exceeds token limit')
    })

    it('should reject requests that would exceed session token limit', async () => {
      // Use up most of the session budget
      await budgetManager.recordUsage('session1', 4800, 0)

      await expect(budgetManager.checkBudget('session1', 500))
        .rejects.toThrow('Session would exceed token limit')
    })

    it('should reject when session has reached request limit', async () => {
      // Make 10 requests to reach the limit
      for (let i = 0; i < 10; i++) {
        await budgetManager.recordUsage('session1', 100, 0)
      }

      await expect(budgetManager.checkBudget('session1', 100))
        .rejects.toThrow('Session has reached request limit')
    })

    it('should reject when wall time is exceeded', async () => {
      // Create a session that started more than maxWallTimeMs ago
      const pastTime = new Date(Date.now() - budgetLimits.maxWallTimeMs - 1000)
      budgetManager['sessions'].set('session1', {
        totalTokens: 0,
        totalCost: 0,
        requestCount: 0,
        startTime: pastTime
      })

      await expect(budgetManager.checkBudget('session1', 100))
        .rejects.toThrow('Session has exceeded max wall time')
    })
  })

  describe('recordUsage', () => {
    it('should record token usage correctly', async () => {
      await budgetManager.recordUsage('session1', 100, 1.0)

      const stats = budgetManager.getSessionStats('session1')
      expect(stats).toEqual({
        totalTokens: 100,
        totalCost: 1.0,
        requestCount: 1,
        startTime: expect.any(Date)
      })
    })

    it('should accumulate usage across multiple records', async () => {
      await budgetManager.recordUsage('session1', 100, 1.0)
      await budgetManager.recordUsage('session1', 200, 2.0)

      const stats = budgetManager.getSessionStats('session1')
      expect(stats).toEqual({
        totalTokens: 300,
        totalCost: 3.0,
        requestCount: 2,
        startTime: expect.any(Date)
      })
    })

    it('should warn when cost limit is exceeded', async () => {
      const { logger } = await import('../../src/lib/observability/logger')

      await budgetManager.recordUsage('session1', 1000, 15.0) // Exceeds $10 limit

      expect(logger.warn).toHaveBeenCalledWith(
        'Session exceeded cost limit',
        expect.objectContaining({
          sessionId: 'session1',
          totalCost: 15.0,
          limit: 10.0
        })
      )
    })
  })

  describe('session management', () => {
    it('should return null for non-existent sessions', () => {
      const stats = budgetManager.getSessionStats('nonexistent')
      expect(stats).toBeNull()
    })

    it('should reset session data', async () => {
      await budgetManager.recordUsage('session1', 100, 1.0)

      budgetManager.resetSession('session1')

      const stats = budgetManager.getSessionStats('session1')
      expect(stats).toBeNull()
    })

    it('should clean up old sessions', async () => {
      // Create an old session
      const oldTime = new Date(Date.now() - 25 * 60 * 60 * 1000) // 25 hours ago
      budgetManager['sessions'].set('oldSession', {
        totalTokens: 100,
        totalCost: 1.0,
        requestCount: 1,
        startTime: oldTime
      })

      // Create a recent session
      await budgetManager.recordUsage('recentSession', 100, 1.0)

      // Clean up sessions older than 24 hours
      budgetManager.cleanupSessions(24 * 60 * 60 * 1000)

      expect(budgetManager.getSessionStats('oldSession')).toBeNull()
      expect(budgetManager.getSessionStats('recentSession')).not.toBeNull()
    })
  })
})
