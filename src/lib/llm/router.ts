import { OpenAI } from 'openai'
import { Anthropic } from '@anthropic-ai/sdk'
import Groq from 'groq-sdk'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { Mistral } from '@mistralai/mistralai'
import { CohereClient } from 'cohere-ai'

import {
  LLMProvider,
  LLMRequest,
  LLMResponse,
  ProviderConfig,
  BudgetLimits
} from './types'
import { CircuitBreaker } from './circuit-breaker'
import { BudgetManager } from './budget-manager'
import { logger, logLLMRequest } from '../observability/logger'

export class LLMRouter {
  private providers: Map<LLMProvider, any> = new Map()
  private configs: Map<LLMProvider, ProviderConfig> = new Map()
  private circuitBreakers: Map<LLMProvider, CircuitBreaker> = new Map()
  private budgetManager: BudgetManager

  constructor(budgetLimits: BudgetLimits) {
    this.budgetManager = new BudgetManager(budgetLimits)
    this.initializeProviders()
  }

  private initializeProviders(): void {
    // OpenAI
    if (process.env.OPENAI_API_KEY) {
      const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
        timeout: 30000,
        maxRetries: 3,
      })
      this.providers.set(LLMProvider.OPENAI, openai)
      this.configs.set(LLMProvider.OPENAI, {
        apiKey: process.env.OPENAI_API_KEY,
        timeout: 30000,
        maxRetries: 3,
        models: ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo'],
        costPer1KTokens: { input: 0.03, output: 0.06 }
      })
      this.circuitBreakers.set(LLMProvider.OPENAI, new CircuitBreaker(LLMProvider.OPENAI))
    }

    // Anthropic
    if (process.env.ANTHROPIC_API_KEY) {
      const anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
        timeout: 30000,
        maxRetries: 3,
      })
      this.providers.set(LLMProvider.ANTHROPIC, anthropic)
      this.configs.set(LLMProvider.ANTHROPIC, {
        apiKey: process.env.ANTHROPIC_API_KEY,
        timeout: 30000,
        maxRetries: 3,
        models: ['claude-3-sonnet-20240229', 'claude-3-haiku-20240307'],
        costPer1KTokens: { input: 0.003, output: 0.015 }
      })
      this.circuitBreakers.set(LLMProvider.ANTHROPIC, new CircuitBreaker(LLMProvider.ANTHROPIC))
    }

    // Groq
    if (process.env.GROQ_API_KEY) {
      const groq = new Groq({
        apiKey: process.env.GROQ_API_KEY,
        timeout: 30000,
        maxRetries: 3,
      })
      this.providers.set(LLMProvider.GROQ, groq)
      this.configs.set(LLMProvider.GROQ, {
        apiKey: process.env.GROQ_API_KEY,
        timeout: 30000,
        maxRetries: 3,
        models: ['llama2-70b-4096', 'mixtral-8x7b-32768'],
        costPer1KTokens: { input: 0.0007, output: 0.0007 }
      })
      this.circuitBreakers.set(LLMProvider.GROQ, new CircuitBreaker(LLMProvider.GROQ))
    }

    // Google
    if (process.env.GOOGLE_API_KEY) {
      const google = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY)
      this.providers.set(LLMProvider.GOOGLE, google)
      this.configs.set(LLMProvider.GOOGLE, {
        apiKey: process.env.GOOGLE_API_KEY,
        timeout: 30000,
        maxRetries: 3,
        models: ['gemini-pro', 'gemini-pro-vision'],
        costPer1KTokens: { input: 0.00035, output: 0.00105 }
      })
      this.circuitBreakers.set(LLMProvider.GOOGLE, new CircuitBreaker(LLMProvider.GOOGLE))
    }

    // Mistral
    if (process.env.MISTRAL_API_KEY) {
      const mistral = new Mistral({
        apiKey: process.env.MISTRAL_API_KEY,
        timeoutMs: 30000,
      })
      this.providers.set(LLMProvider.MISTRAL, mistral)
      this.configs.set(LLMProvider.MISTRAL, {
        apiKey: process.env.MISTRAL_API_KEY,
        timeout: 30000,
        maxRetries: 3,
        models: ['mistral-large-latest', 'mistral-medium-latest'],
        costPer1KTokens: { input: 0.008, output: 0.024 }
      })
      this.circuitBreakers.set(LLMProvider.MISTRAL, new CircuitBreaker(LLMProvider.MISTRAL))
    }

    // Cohere
    if (process.env.COHERE_API_KEY) {
      const cohere = new CohereClient({
        token: process.env.COHERE_API_KEY,
      })
      this.providers.set(LLMProvider.COHERE, cohere)
      this.configs.set(LLMProvider.COHERE, {
        apiKey: process.env.COHERE_API_KEY,
        timeout: 30000,
        maxRetries: 3,
        models: ['command', 'command-light'],
        costPer1KTokens: { input: 0.0015, output: 0.002 }
      })
      this.circuitBreakers.set(LLMProvider.COHERE, new CircuitBreaker(LLMProvider.COHERE))
    }
  }

  async complete(
    request: LLMRequest,
    sessionId: string,
    preferredProvider?: LLMProvider
  ): Promise<LLMResponse> {
    const startTime = Date.now()

    // Budget check
    const estimatedTokens = this.estimateTokens(request)
    await this.budgetManager.checkBudget(sessionId, estimatedTokens)

    // Try preferred provider first, then fallback
    const providers = preferredProvider
      ? [preferredProvider, ...this.getProviderFallbackOrder(preferredProvider)]
      : this.getProviderFallbackOrder()

    let lastError: Error | null = null

    for (const provider of providers) {
      if (!this.providers.has(provider) || !this.circuitBreakers.has(provider)) {
        continue
      }

      try {
        const circuitBreaker = this.circuitBreakers.get(provider)!
        const response = await circuitBreaker.execute(async () => {
          return await this.executeRequest(provider, request)
        })

        const latency = Date.now() - startTime
        const cost = this.calculateCost(provider, response.usage)

        // Record usage
        await this.budgetManager.recordUsage(sessionId, response.usage.total_tokens, cost)

        // Log successful request
        logLLMRequest(provider, response.model, response.usage.total_tokens, latency, cost)

        return {
          ...response,
          provider,
          latency,
          cost,
        }
      } catch (error) {
        lastError = error as Error
        logger.warn(`Provider ${provider} failed`, {
          error: error instanceof Error ? error.message : String(error)
        })
        continue
      }
    }

    throw lastError || new Error('All LLM providers failed')
  }

  private async executeRequest(provider: LLMProvider, request: LLMRequest): Promise<Omit<LLMResponse, 'provider' | 'latency' | 'cost'>> {
    const client = this.providers.get(provider)!

    switch (provider) {
      case LLMProvider.OPENAI:
        return this.executeOpenAI(client, request)

      case LLMProvider.ANTHROPIC:
        return this.executeAnthropic(client, request)

      case LLMProvider.GROQ:
        return this.executeGroq(client, request)

      case LLMProvider.GOOGLE:
        return this.executeGoogle(client, request)

      case LLMProvider.MISTRAL:
        return this.executeMistral(client, request)

      case LLMProvider.COHERE:
        return this.executeCohere(client, request)

      default:
        throw new Error(`Unsupported provider: ${provider}`)
    }
  }

  private async executeOpenAI(client: OpenAI, request: LLMRequest): Promise<Omit<LLMResponse, 'provider' | 'latency' | 'cost'>> {
    const response = await client.chat.completions.create({
      model: request.model || 'gpt-4',
      messages: request.messages,
      max_tokens: request.max_tokens,
      temperature: request.temperature,
      stream: false,
    })

    const choice = response.choices[0]
    if (!choice?.message?.content) {
      throw new Error('No content in OpenAI response')
    }

    return {
      content: choice.message.content,
      usage: {
        prompt_tokens: response.usage?.prompt_tokens || 0,
        completion_tokens: response.usage?.completion_tokens || 0,
        total_tokens: response.usage?.total_tokens || 0,
      },
      model: response.model,
    }
  }

  private async executeAnthropic(client: Anthropic, request: LLMRequest): Promise<Omit<LLMResponse, 'provider' | 'latency' | 'cost'>> {
    const systemMessage = request.messages.find(m => m.role === 'system')
    const userMessages = request.messages.filter(m => m.role !== 'system')

    const response = await client.messages.create({
      model: request.model || 'claude-3-sonnet-20240229',
      max_tokens: request.max_tokens || 1000,
      temperature: request.temperature,
      system: systemMessage?.content,
      messages: userMessages.map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    })

    const content = response.content[0]
    if (!content || content.type !== 'text') {
      throw new Error('Expected text content from Anthropic')
    }

    return {
      content: content.text,
      usage: {
        prompt_tokens: response.usage.input_tokens,
        completion_tokens: response.usage.output_tokens,
        total_tokens: response.usage.input_tokens + response.usage.output_tokens,
      },
      model: response.model,
    }
  }

  private async executeGroq(client: Groq, request: LLMRequest): Promise<Omit<LLMResponse, 'provider' | 'latency' | 'cost'>> {
    const response = await client.chat.completions.create({
      model: request.model || 'llama2-70b-4096',
      messages: request.messages,
      max_tokens: request.max_tokens,
      temperature: request.temperature,
      stream: false,
    })

    const choice = response.choices[0]
    if (!choice?.message?.content) {
      throw new Error('No content in Groq response')
    }

    return {
      content: choice.message.content,
      usage: {
        prompt_tokens: response.usage?.prompt_tokens || 0,
        completion_tokens: response.usage?.completion_tokens || 0,
        total_tokens: response.usage?.total_tokens || 0,
      },
      model: response.model,
    }
  }

  private async executeGoogle(client: GoogleGenerativeAI, request: LLMRequest): Promise<Omit<LLMResponse, 'provider' | 'latency' | 'cost'>> {
    const model = client.getGenerativeModel({ model: request.model || 'gemini-pro' })

    // Convert messages to Google format
    const prompt = request.messages
      .filter(m => m.role === 'user')
      .map(m => m.content)
      .join('\n')

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()

    return {
      content: text,
      usage: {
        prompt_tokens: 0, // Google doesn't provide detailed usage
        completion_tokens: 0,
        total_tokens: 0,
      },
      model: request.model || 'gemini-pro',
    }
  }

  private async executeMistral(client: Mistral, request: LLMRequest): Promise<Omit<LLMResponse, 'provider' | 'latency' | 'cost'>> {
    const response = await client.chat.complete({
      model: request.model || 'mistral-large-latest',
      messages: request.messages,
      maxTokens: request.max_tokens,
      temperature: request.temperature,
    })

    const choice = response.choices[0]
    if (!choice?.message?.content) {
      throw new Error('No content in Mistral response')
    }

    return {
      content: typeof choice.message.content === 'string'
        ? choice.message.content
        : JSON.stringify(choice.message.content),
      usage: {
        prompt_tokens: response.usage?.promptTokens || 0,
        completion_tokens: response.usage?.completionTokens || 0,
        total_tokens: response.usage?.totalTokens || 0,
      },
      model: response.model,
    }
  }

  private async executeCohere(client: CohereClient, request: LLMRequest): Promise<Omit<LLMResponse, 'provider' | 'latency' | 'cost'>> {
    const prompt = request.messages
      .filter(m => m.role === 'user')
      .map(m => m.content)
      .join('\n')

    const response = await client.generate({
      model: request.model || 'command',
      prompt,
      maxTokens: request.max_tokens,
      temperature: request.temperature,
    })

    const generation = response.generations[0]
    if (!generation?.text) {
      throw new Error('No content in Cohere response')
    }

    return {
      content: generation.text,
      usage: {
        prompt_tokens: 0, // Cohere doesn't provide detailed usage
        completion_tokens: 0,
        total_tokens: 0,
      },
      model: request.model || 'command',
    }
  }

  private estimateTokens(request: LLMRequest): number {
    // Rough token estimation (4 chars ≈ 1 token)
    const totalChars = request.messages.reduce((sum, msg) => sum + msg.content.length, 0)
    return Math.ceil(totalChars / 4) + (request.max_tokens || 1000)
  }

  private calculateCost(provider: LLMProvider, usage: { prompt_tokens: number; completion_tokens: number }): number {
    const config = this.configs.get(provider)
    if (!config) return 0

    const inputCost = (usage.prompt_tokens / 1000) * config.costPer1KTokens.input
    const outputCost = (usage.completion_tokens / 1000) * config.costPer1KTokens.output
    return inputCost + outputCost
  }

  private getProviderFallbackOrder(preferred?: LLMProvider): LLMProvider[] {
    const available = Array.from(this.providers.keys())

    if (preferred && available.includes(preferred)) {
      return [preferred, ...available.filter(p => p !== preferred)]
    }

    // Default order: fastest/cheapest first
    const defaultOrder = [
      LLMProvider.GROQ,
      LLMProvider.ANTHROPIC,
      LLMProvider.OPENAI,
      LLMProvider.MISTRAL,
      LLMProvider.GOOGLE,
      LLMProvider.COHERE,
    ]

    return defaultOrder.filter(p => available.includes(p))
  }

  getProviderStatus(): Record<LLMProvider, { available: boolean; circuitBreakerOpen: boolean }> {
    const status: Record<string, { available: boolean; circuitBreakerOpen: boolean }> = {}

    for (const provider of Object.values(LLMProvider)) {
      status[provider] = {
        available: this.providers.has(provider),
        circuitBreakerOpen: this.circuitBreakers.get(provider)?.getState().isOpen || false,
      }
    }

    return status as Record<LLMProvider, { available: boolean; circuitBreakerOpen: boolean }>
  }

  getSessionStats(sessionId: string) {
    return this.budgetManager.getSessionStats(sessionId)
  }

  resetSession(sessionId: string): void {
    this.budgetManager.resetSession(sessionId)
  }
}
