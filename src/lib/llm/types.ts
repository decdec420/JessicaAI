import { z } from 'zod'

export const LLMRequestSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['system', 'user', 'assistant']),
    content: z.string(),
  })),
  model: z.string().optional(),
  max_tokens: z.number().min(1).max(8000).optional(),
  temperature: z.number().min(0).max(2).optional(),
  stream: z.boolean().optional(),
})

export const LLMResponseSchema = z.object({
  content: z.string(),
  usage: z.object({
    prompt_tokens: z.number(),
    completion_tokens: z.number(),
    total_tokens: z.number(),
  }),
  model: z.string(),
  provider: z.string(),
  latency: z.number(),
  cost: z.number().optional(),
})

export type LLMRequest = z.infer<typeof LLMRequestSchema>
export type LLMResponse = z.infer<typeof LLMResponseSchema>

export enum LLMProvider {
  OPENAI = 'openai',
  ANTHROPIC = 'anthropic',
  GROQ = 'groq',
  GOOGLE = 'google',
  MISTRAL = 'mistral',
  COHERE = 'cohere',
}

export interface ProviderConfig {
  apiKey: string
  baseURL?: string
  timeout: number
  maxRetries: number
  models: string[]
  costPer1KTokens: {
    input: number
    output: number
  }
}

export interface CircuitBreakerState {
  isOpen: boolean
  failureCount: number
  lastFailureTime?: Date
  nextAttemptTime?: Date
}

export interface BudgetLimits {
  maxTokensPerRequest: number
  maxTokensPerSession: number
  maxCostPerSession: number
  maxWallTimeMs: number
  maxRequestsPerSession: number
}

export interface SessionState {
  totalTokens: number
  totalCost: number
  requestCount: number
  startTime: Date
}
