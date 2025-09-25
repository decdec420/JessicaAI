import { OpenAI } from 'openai'
import { Anthropic } from '@anthropic-ai/sdk'
import { Redis } from '@upstash/redis'
import { CognitiveMemoryManager } from './memory'
import { AgentSafetyManager } from './safety/agent-manager'
import { PromptInjectionDetector } from './safety/input-sanitizer'

export class JessicaOrchestrator {
  private openai: OpenAI
  private anthropic: Anthropic
  private redis: Redis
  private memoryManager: CognitiveMemoryManager
  private safetyManager: AgentSafetyManager
  private injectionDetector: PromptInjectionDetector

  constructor(private userId: string) {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! })
    this.anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })
    this.redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    })
    this.memoryManager = new CognitiveMemoryManager(userId)
    this.safetyManager = new AgentSafetyManager(userId)
    this.injectionDetector = new PromptInjectionDetector()
  }

  async processMessage(message: string) {
    // Safety check: Detect prompt injection
    const injectionResult = this.injectionDetector.detectInjection(message)
    if (injectionResult.isInjection) {
      throw new Error('Potential prompt injection detected')
    }

    // Agent safety: Validate any requested actions
    await this.safetyManager.validateMessage(message)

    // Retrieve relevant memories
    const memories = await this.memoryManager.retrieveRelevantMemories(message)

    // Generate response with context
    const response = await this.generateResponse(message, memories)

    // Store interaction in memory
    await this.memoryManager.storeInteraction({
      userMessage: message,
      assistantResponse: response.content,
      timestamp: new Date(),
      context: memories
    })

    return response
  }

  private async generateResponse(message: string, memories: any[]) {
    // Implementation for multi-provider LLM routing
    const systemPrompt = this.buildSystemPrompt(memories)

    try {
      const response = await this.anthropic.messages.create({
        model: 'claude-3-sonnet-20240229',
        max_tokens: 1000,
        system: systemPrompt,
        messages: [{ role: 'user', content: message }]
      })

      const content = response.content[0]
      if (!content || content.type !== 'text') {
        throw new Error('Expected text content from Claude')
      }

      return {
        content: content.text,
        metadata: {
          model: 'claude-3-sonnet',
          memories_used: memories.length,
          timestamp: new Date()
        }
      }
    } catch (error) {
      // Fallback to OpenAI
      console.warn('Anthropic failed, falling back to OpenAI:', error)

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ],
        max_tokens: 1000
      })

      const choice = response.choices[0]
      if (!choice?.message?.content) {
        throw new Error('No content in OpenAI response')
      }

      return {
        content: choice.message.content,
        metadata: {
          model: 'gpt-4',
          memories_used: memories.length,
          timestamp: new Date()
        }
      }
    }
  }

  private buildSystemPrompt(memories: any[]): string {
    return `You are Jessica, an AI cognitive companion designed specifically for neurodivergent builders.

Your core traits:
- Empathetic and understanding of ND experiences
- Practical and action-oriented
- Supportive without being condescending
- Adaptive to different energy levels and cognitive states

Context from user's memories:
${memories.map(m => `- ${m.summary}`).join('\n')}

Guidelines:
- Use clear, direct communication
- Break down complex tasks into manageable steps
- Acknowledge energy levels and cognitive load
- Celebrate small wins and progress
- Offer alternatives when something isn't working`
  }
}
