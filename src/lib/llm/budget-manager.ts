import { BudgetLimits, SessionState } from './types'
import { logger } from '../observability/logger'

export class BudgetManager {
  private sessions: Map<string, SessionState> = new Map()

  constructor(private limits: BudgetLimits) {}

  async checkBudget(sessionId: string, tokensRequested: number): Promise<void> {
    const session = this.getOrCreateSession(sessionId)

    // Check request limits
    if (tokensRequested > this.limits.maxTokensPerRequest) {
      throw new Error(`Request exceeds token limit: ${tokensRequested} > ${this.limits.maxTokensPerRequest}`)
    }

    if (session.totalTokens + tokensRequested > this.limits.maxTokensPerSession) {
      throw new Error(`Session would exceed token limit: ${session.totalTokens + tokensRequested} > ${this.limits.maxTokensPerSession}`)
    }

    if (session.requestCount >= this.limits.maxRequestsPerSession) {
      throw new Error(`Session has reached request limit: ${this.limits.maxRequestsPerSession}`)
    }

    // Check wall time
    const elapsedTime = Date.now() - session.startTime.getTime()
    if (elapsedTime > this.limits.maxWallTimeMs) {
      throw new Error(`Session has exceeded max wall time: ${elapsedTime}ms > ${this.limits.maxWallTimeMs}ms`)
    }
  }

  async recordUsage(
    sessionId: string,
    tokens: number,
    cost: number = 0
  ): Promise<void> {
    const session = this.getOrCreateSession(sessionId)

    session.totalTokens += tokens
    session.totalCost += cost
    session.requestCount += 1

    // Check if we've exceeded cost limits
    if (session.totalCost > this.limits.maxCostPerSession) {
      logger.warn('Session exceeded cost limit', {
        sessionId,
        totalCost: session.totalCost,
        limit: this.limits.maxCostPerSession,
      })
    }

    this.sessions.set(sessionId, session)
  }

  getSessionStats(sessionId: string): SessionState | null {
    return this.sessions.get(sessionId) || null
  }

  resetSession(sessionId: string): void {
    this.sessions.delete(sessionId)
  }

  private getOrCreateSession(sessionId: string): SessionState {
    if (!this.sessions.has(sessionId)) {
      const newSession: SessionState = {
        totalTokens: 0,
        totalCost: 0,
        requestCount: 0,
        startTime: new Date(),
      }
      this.sessions.set(sessionId, newSession)
      return newSession
    }
    return this.sessions.get(sessionId)!
  }

  // Clean up old sessions (call periodically)
  cleanupSessions(maxAgeMs: number = 24 * 60 * 60 * 1000): void {
    const cutoff = new Date(Date.now() - maxAgeMs)

    for (const [sessionId, session] of this.sessions.entries()) {
      if (session.startTime < cutoff) {
        this.sessions.delete(sessionId)
      }
    }
  }
}
