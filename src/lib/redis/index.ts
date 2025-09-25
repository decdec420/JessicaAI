import { Redis } from '@upstash/redis'
import { Ratelimit } from '@upstash/ratelimit'

// Create Redis client
export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

// Rate limiters for different use cases
export const rateLimiters = {
  // General API requests
  api: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(
      parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
      '15 m' // 15 minutes window
    ),
    analytics: true,
  }),

  // LLM requests (more restrictive)
  llm: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(20, '60000ms'),
    analytics: true,
  }),

  // Agent actions (very restrictive)
  agent: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '300000ms'), // 5 actions per 5 minutes
    analytics: true,
  }),

  // Chat messages
  chat: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '60000ms'), // 30 messages per minute
    analytics: true,
  }),
}

// Cache utilities
export class CacheManager {
  private readonly prefix = 'jessicaai'
  private readonly defaultTTL = 300 // 5 minutes

  constructor(private redis: Redis) {}

  private getKey(namespace: string, key: string): string {
    return `${this.prefix}:${namespace}:${key}`
  }

  async get<T>(namespace: string, key: string): Promise<T | null> {
    try {
      const result = await this.redis.get(this.getKey(namespace, key))
      return result as T | null
    } catch (error) {
      console.error('Cache get error:', error)
      return null
    }
  }

  async set(
    namespace: string,
    key: string,
    value: any,
    ttlSeconds: number = this.defaultTTL
  ): Promise<void> {
    try {
      await this.redis.setex(this.getKey(namespace, key), ttlSeconds, JSON.stringify(value))
    } catch (error) {
      console.error('Cache set error:', error)
    }
  }

  async delete(namespace: string, key: string): Promise<void> {
    try {
      await this.redis.del(this.getKey(namespace, key))
    } catch (error) {
      console.error('Cache delete error:', error)
    }
  }

  async exists(namespace: string, key: string): Promise<boolean> {
    try {
      const result = await this.redis.exists(this.getKey(namespace, key))
      return result === 1
    } catch (error) {
      console.error('Cache exists error:', error)
      return false
    }
  }

  // Specialized cache methods
  async cacheMemorySearch(userId: string, query: string, results: any[]): Promise<void> {
    const key = `memory_search:${userId}:${Buffer.from(query).toString('base64')}`
    await this.set('search', key, results, 600) // 10 minutes
  }

  async getCachedMemorySearch(userId: string, query: string): Promise<any[] | null> {
    const key = `memory_search:${userId}:${Buffer.from(query).toString('base64')}`
    return await this.get('search', key)
  }

  async cacheEmbedding(text: string, embedding: number[]): Promise<void> {
    const key = Buffer.from(text).toString('base64')
    await this.set('embeddings', key, embedding, 86400) // 24 hours
  }

  async getCachedEmbedding(text: string): Promise<number[] | null> {
    const key = Buffer.from(text).toString('base64')
    return await this.get('embeddings', key)
  }

  async cacheFeatureFlag(flagName: string, value: boolean): Promise<void> {
    await this.set('feature_flags', flagName, value, 3600) // 1 hour
  }

  async getFeatureFlag(flagName: string, defaultValue: boolean = false): Promise<boolean> {
    const cached = await this.get<boolean>('feature_flags', flagName)
    return cached !== null ? cached : defaultValue
  }

  // Session management
  async setSession(sessionId: string, data: any, ttlSeconds: number = 3600): Promise<void> {
    await this.set('sessions', sessionId, data, ttlSeconds)
  }

  async getSession(sessionId: string): Promise<any | null> {
    return await this.get('sessions', sessionId)
  }

  async deleteSession(sessionId: string): Promise<void> {
    await this.delete('sessions', sessionId)
  }

  // Pattern matching for cleanup
  async deletePattern(namespace: string, pattern: string): Promise<void> {
    try {
      const keys = await this.redis.keys(`${this.prefix}:${namespace}:${pattern}`)
      if (keys.length > 0) {
        await this.redis.del(...keys)
      }
    } catch (error) {
      console.error('Cache delete pattern error:', error)
    }
  }
}

export const cacheManager = new CacheManager(redis)
