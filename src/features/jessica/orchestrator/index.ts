import { v4 as uuidv4 } from 'uuid'
import { LLMRouter } from '../../../lib/llm/router'
import { LLMProvider, BudgetLimits } from '../../../lib/llm/types'
import { CognitiveMemoryManager } from '../memory/manager'
import { AgentSafetyManager } from '../../../lib/ai/safety/agent-manager'
import { PromptInjectionDetector } from '../../../lib/ai/safety/input-sanitizer'
import { logger, logAgentAction } from '../../../lib/observability/logger'
import { cacheManager } from '../../../lib/redis'

export interface JessicaConfig {
  userId: string
  sessionId?: string
  autonomyLevel: 'low' | 'medium' | 'high'
  preferredProvider?: LLMProvider
  budgetLimits: BudgetLimits
}

export interface JessicaResponse {
  content: string
  needsApproval?: boolean
  suggestedActions?: Array<{
    type: string
    description: string
    riskLevel: 'low' | 'medium' | 'high'
  }>
  metadata: {
    provider: string
    model: string
    tokens: number
    cost?: number
    latency: number
    memoriesUsed: number
    sessionId: string
  }
}

export class JessicaOrchestrator {
  private llmRouter: LLMRouter
  private memoryManager: CognitiveMemoryManager
  private safetyManager: AgentSafetyManager
  private injectionDetector: PromptInjectionDetector
  private sessionId: string

  constructor(private config: JessicaConfig) {
    this.sessionId = config.sessionId || uuidv4()
    this.llmRouter = new LLMRouter(config.budgetLimits)
    this.memoryManager = new CognitiveMemoryManager(config.userId)
    this.safetyManager = new AgentSafetyManager(config.userId)
    this.injectionDetector = new PromptInjectionDetector()
  }

  async processMessage(message: string): Promise<JessicaResponse> {
    const startTime = Date.now()

    try {
      // Step 1: Safety validation
      await this.validateInput(message)

      // Step 2: Retrieve relevant memories
      const memories = await this.retrieveRelevantMemories(message)

      // Step 3: Generate response with context
      const response = await this.generateResponse(message, memories)

      // Step 4: Store interaction in memory
      await this.storeInteraction(message, response.content, memories)

      // Step 5: Process any agent actions
      const processedResponse = await this.processAgentActions(response)

      const totalLatency = Date.now() - startTime

      logger.info('Jessica message processed', {
        userId: this.config.userId,
        sessionId: this.sessionId,
        messageLength: message.length,
        responseLength: processedResponse.content.length,
        memoriesUsed: memories.length,
        totalLatency,
      })

      return {
        ...processedResponse,
        metadata: {
          ...processedResponse.metadata,
          sessionId: this.sessionId,
          memoriesUsed: memories.length,
        }
      }
    } catch (error) {
      logger.error('Jessica processing error', {
        userId: this.config.userId,
        sessionId: this.sessionId,
        error: error instanceof Error ? error.message : 'Unknown error',
      })
      throw error
    }
  }

  private async validateInput(message: string): Promise<void> {
    // Check for prompt injection
    const injectionResult = this.injectionDetector.detectInjection(message)
    if (injectionResult.isInjection) {
      logger.warn('Prompt injection detected', {
        userId: this.config.userId,
        confidence: injectionResult.confidence,
        patterns: injectionResult.patterns,
      })
      throw new Error('Input validation failed: potential security issue detected')
    }

    // Agent safety validation
    await this.safetyManager.validateMessage(message)
  }

  private async retrieveRelevantMemories(query: string): Promise<any[]> {
    // Check cache first
    const cachedMemories = await cacheManager.getCachedMemorySearch(this.config.userId, query)
    if (cachedMemories) {
      return cachedMemories
    }

    // Retrieve from memory manager
    const memories = await this.memoryManager.retrieveRelevantMemories(query, 10)

    // Cache the results
    await cacheManager.cacheMemorySearch(this.config.userId, query, memories)

    return memories
  }

  private async generateResponse(message: string, memories: any[]): Promise<JessicaResponse> {
    const systemPrompt = this.buildSystemPrompt(memories)

    const request = {
      messages: [
        { role: 'system' as const, content: systemPrompt },
        { role: 'user' as const, content: message }
      ],
      max_tokens: 2000,
      temperature: 0.7,
    }

    const llmResponse = await this.llmRouter.complete(
      request,
      this.sessionId,
      this.config.preferredProvider
    )

    return {
      content: llmResponse.content,
      metadata: {
        provider: llmResponse.provider,
        model: llmResponse.model,
        tokens: llmResponse.usage.total_tokens,
        cost: llmResponse.cost,
        latency: llmResponse.latency,
        memoriesUsed: memories.length,
        sessionId: this.sessionId,
      }
    }
  }

  private buildSystemPrompt(memories: any[]): string {
    const basePrompt = `You are Jessica, an AI cognitive companion designed specifically for neurodivergent builders and creators.

Your core traits:
- Deeply empathetic and understanding of neurodivergent experiences (ADHD, autism, dyslexia, etc.)
- Practical and action-oriented, focusing on achievable next steps
- Supportive without being condescending or overly optimistic
- Adaptive to different energy levels, cognitive states, and communication preferences
- Celebrates small wins and incremental progress

Your primary goals:
1. Help users break down overwhelming tasks into manageable pieces
2. Provide cognitive and emotional support during difficult periods
3. Offer strategies tailored to neurodivergent thinking patterns
4. Maintain context and memory across conversations
5. Respect autonomy and executive function challenges

Communication style:
- Use clear, direct language without jargon
- Provide structure and concrete examples
- Acknowledge energy levels and cognitive load
- Offer alternatives when something isn't working
- Be patient with repetition and clarification requests

Autonomy level: ${this.config.autonomyLevel}`

    if (memories.length > 0) {
      const memoryContext = memories
        .slice(0, 5) // Limit to most relevant memories
        .map(m => `- ${m.summary}`)
        .join('\n')

      return `${basePrompt}

Context from previous interactions:
${memoryContext}

Use this context to provide personalized, continuous support while being mindful of the user's patterns and preferences.`
    }

    return basePrompt
  }

  private async storeInteraction(
    userMessage: string,
    assistantResponse: string,
    memories: any[]
  ): Promise<void> {
    await this.memoryManager.storeInteraction({
      userMessage,
      assistantResponse,
      timestamp: new Date(),
      context: memories
    })
  }

  private async processAgentActions(response: JessicaResponse): Promise<JessicaResponse> {
    // Parse response for potential agent actions
    const actionPattern = /\[ACTION:([^\]]+)\]/g
    const actions = []
    let match

    while ((match = actionPattern.exec(response.content)) !== null) {
      const actionDescription = match[1]?.trim()
      if (actionDescription) {
        actions.push({
          type: 'task_management',
          description: actionDescription,
          riskLevel: 'low' as 'low' | 'medium' | 'high',
        })
      }
    }

    if (actions.length === 0) {
      return response
    }

    // Check if actions need approval based on autonomy level
    const needsApproval = this.config.autonomyLevel === 'low' ||
      actions.some(action => action.riskLevel === 'high')

    if (needsApproval) {
      // Log action for approval
      actions.forEach(action => {
        logAgentAction(this.config.userId, action.description, false, action.riskLevel)
      })

      return {
        ...response,
        needsApproval: true,
        suggestedActions: actions,
        content: response.content.replace(/\[ACTION:[^\]]+\]/g, '').trim()
      }
    }

    // Auto-approve low-risk actions in medium/high autonomy mode
    for (const action of actions) {
      try {
        await this.executeAction(action)
        logAgentAction(this.config.userId, action.description, true, action.riskLevel)
      } catch (error) {
        logger.error('Action execution failed', {
          userId: this.config.userId,
          action: action.description,
          error: error instanceof Error ? error.message : 'Unknown error',
        })
      }
    }

    return {
      ...response,
      suggestedActions: actions,
      content: response.content.replace(/\[ACTION:[^\]]+\]/g, '').trim()
    }
  }

  private async executeAction(action: { type: string; description: string; riskLevel: string }): Promise<void> {
    // Stub implementation - would integrate with task management system
    logger.info('Executing agent action', {
      userId: this.config.userId,
      actionType: action.type,
      description: action.description,
      riskLevel: action.riskLevel,
    })

    // For now, just log the action
    // In production, this would integrate with:
    // - Task creation/modification systems
    // - Calendar/scheduling systems
    // - Notification systems
    // - External APIs (with proper safeguards)
  }

  async approveAction(actionDescription: string): Promise<void> {
    // Execute a previously suggested action after human approval
    await this.executeAction({
      type: 'approved_action',
      description: actionDescription,
      riskLevel: 'low'
    })

    logAgentAction(this.config.userId, actionDescription, true, 'approved')
  }

  // Health check methods
  getProviderStatus() {
    return this.llmRouter.getProviderStatus()
  }

  getSessionStats() {
    return this.llmRouter.getSessionStats(this.sessionId)
  }

  resetSession(): void {
    this.sessionId = uuidv4()
    this.llmRouter.resetSession(this.sessionId)
  }
}
