import { createClient } from '../../../lib/supabase/client'
import { CognitiveMemory, MemorySearchResult, MemoryInsight, EmbeddingProvider } from './types'
import { logger } from '../../../lib/observability/logger'
import { cacheManager } from '../../../lib/redis'

export class CognitiveMemoryManager {
  private supabase = createClient()
  private embeddingProvider?: EmbeddingProvider

  constructor(
    private userId: string,
    embeddingProvider?: EmbeddingProvider
  ) {
    this.embeddingProvider = embeddingProvider
  }

  async storeInteraction(interaction: {
    userMessage: string
    assistantResponse: string
    timestamp: Date
    context: any[]
  }): Promise<void> {
    try {
      const memory: any = {
        user_id: this.userId,
        type: 'interaction' as const,
        content: JSON.stringify(interaction),
        summary: this.summarizeInteraction(interaction),
        importance: await this.calculateImportance(interaction),
        tags: await this.extractTags(interaction.userMessage),
        metadata: {
          messageLength: interaction.userMessage.length,
          responseLength: interaction.assistantResponse.length,
          contextCount: interaction.context.length,
        } as any
      }

      // Generate embedding if provider available
      if (this.embeddingProvider) {
        const embedding = await this.embeddingProvider.generateEmbedding(
          `${interaction.userMessage} ${interaction.assistantResponse}`
        )
        memory.metadata = { ...memory.metadata, embedding }
      }

      const { error } = await this.supabase
        .from('cognitive_memories')
        .insert(memory)

      if (error) {
        throw error
      }

      logger.info('Memory stored', {
        userId: this.userId,
        type: memory.type,
        importance: memory.importance,
        tags: memory.tags,
      })
    } catch (error) {
      logger.error('Failed to store memory', {
        userId: this.userId,
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  async retrieveRelevantMemories(
    query: string,
    limit: number = 10
  ): Promise<MemorySearchResult[]> {
    try {
      // Use embeddings if available
      if (this.embeddingProvider) {
        return await this.searchWithEmbeddings(query, limit)
      }

      // Fallback to keyword search
      return await this.searchWithKeywords(query, limit)
    } catch (error) {
      logger.error('Memory search failed', {
        userId: this.userId,
        query: query.substring(0, 100),
        error: error instanceof Error ? error.message : 'Unknown error',
      })
      return []
    }
  }

  private async searchWithEmbeddings(
    query: string,
    limit: number
  ): Promise<MemorySearchResult[]> {
    if (!this.embeddingProvider) return []

    // Generate query embedding
    const queryEmbedding = await this.embeddingProvider.generateEmbedding(query)

    // Get all memories with embeddings
    const { data: memories, error } = await this.supabase
      .from('cognitive_memories')
      .select('*')
      .eq('user_id', this.userId)
      .not('metadata->embedding', 'is', null)
      .order('created_at', { ascending: false })
      .limit(100) // Get more for similarity calculation

    if (error) throw error
    if (!memories) return []

    // Calculate similarities and rank
    const rankedMemories = memories
      .map((memory: any) => {
        const embedding = memory.metadata?.embedding as number[]
        if (!embedding) return null

        const similarity = this.embeddingProvider!.similarity(queryEmbedding, embedding)
        return {
          ...memory,
          relevanceScore: similarity,
          searchReason: `Semantic similarity: ${(similarity * 100).toFixed(1)}%`
        }
      })
      .filter(Boolean)
      .sort((a: any, b: any) => b!.relevanceScore - a!.relevanceScore)
      .slice(0, limit) as MemorySearchResult[]

    return rankedMemories
  }

  private async searchWithKeywords(
    query: string,
    limit: number
  ): Promise<MemorySearchResult[]> {
    const keywords = this.extractKeywords(query)

    if (keywords.length === 0) {
      // Return recent memories if no keywords
      const { data, error } = await this.supabase
        .from('cognitive_memories')
        .select('*')
        .eq('user_id', this.userId)
        .order('importance', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error

      return (data || []).map((memory: any) => ({
        ...memory,
        relevanceScore: memory.importance,
        searchReason: 'Recent high-importance memory'
      }))
    }

    // Build search query for keywords
    const searchConditions = keywords.map(keyword =>
      `summary.ilike.%${keyword}%,content.ilike.%${keyword}%,tags.cs.{${keyword}}`
    ).join(',')

    const { data, error } = await this.supabase
      .from('cognitive_memories')
      .select('*')
      .eq('user_id', this.userId)
      .or(searchConditions)
      .order('importance', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error

    // Calculate keyword-based relevance
    return (data || []).map((memory: any) => {
      const relevanceScore = this.calculateKeywordRelevance(memory, keywords)
      return {
        ...memory,
        relevanceScore,
        searchReason: `Keyword match score: ${(relevanceScore * 100).toFixed(1)}%`
      }
    }).sort((a, b) => b.relevanceScore - a.relevanceScore)
  }

  async generateInsights(): Promise<MemoryInsight[]> {
    const insights: MemoryInsight[] = []

    try {
      // Get all user memories for analysis
      const { data: memories, error } = await this.supabase
        .from('cognitive_memories')
        .select('*')
        .eq('user_id', this.userId)
        .order('created_at', { ascending: false })
        .limit(100)

      if (error) throw error
      if (!memories || memories.length === 0) return insights

      // Pattern detection
      const patterns = await this.detectPatterns(memories)
      insights.push(...patterns)

      // Preference extraction
      const preferences = await this.extractPreferences(memories)
      insights.push(...preferences)

      // Goal identification
      const goals = await this.identifyGoals(memories)
      insights.push(...goals)

      // Achievement recognition
      const achievements = await this.recognizeAchievements(memories)
      insights.push(...achievements)

      // Cache insights
      await cacheManager.set('insights', this.userId, insights, 3600)

      return insights
    } catch (error) {
      logger.error('Insight generation failed', {
        userId: this.userId,
        error: error instanceof Error ? error.message : 'Unknown error',
      })
      return insights
    }
  }

  private async detectPatterns(memories: any[]): Promise<MemoryInsight[]> {
    const insights: MemoryInsight[] = []

    // Time-based patterns
    const timePatterns = this.analyzeTimePatterns(memories)
    if (timePatterns.confidence > 0.7) {
      insights.push(timePatterns)
    }

    // Energy level patterns
    const energyPatterns = this.analyzeEnergyPatterns(memories)
    if (energyPatterns.confidence > 0.7) {
      insights.push(energyPatterns)
    }

    // Communication patterns
    const communicationPatterns = this.analyzeCommunicationPatterns(memories)
    if (communicationPatterns.confidence > 0.7) {
      insights.push(communicationPatterns)
    }

    return insights
  }

  private analyzeTimePatterns(memories: any[]): MemoryInsight {
    // Simple time pattern analysis
    const interactions = memories.filter(m => m.type === 'interaction')
    const timeOfDay = interactions.map(m => new Date(m.created_at).getHours())

    // Find most active hours
    const hourCounts = timeOfDay.reduce((acc, hour) => {
      acc[hour] = (acc[hour] || 0) + 1
      return acc
    }, {} as Record<number, number>)

    const mostActiveHour = Object.entries(hourCounts)
      .sort(([,a], [,b]) => b - a)[0]?.[0]

    const confidence = interactions.length > 5 ? 0.8 : 0.5

    return {
      type: 'pattern',
      title: 'Daily Activity Pattern',
      description: `You tend to be most active around ${mostActiveHour}:00`,
      confidence,
      evidence: interactions.slice(0, 3),
      actionable: 'Consider scheduling important tasks during your most active hours'
    }
  }

  private analyzeEnergyPatterns(memories: any[]): MemoryInsight {
    // Look for energy-related keywords in interactions
    const energyKeywords = ['tired', 'exhausted', 'energetic', 'focused', 'distracted', 'overwhelmed']
    const energyMemories = memories.filter(m =>
      energyKeywords.some(keyword =>
        m.content.toLowerCase().includes(keyword) ||
        m.summary.toLowerCase().includes(keyword)
      )
    )

    const confidence = energyMemories.length > 3 ? 0.8 : 0.4

    return {
      type: 'pattern',
      title: 'Energy Level Awareness',
      description: `You frequently mention energy levels in conversations (${energyMemories.length} times)`,
      confidence,
      evidence: energyMemories.slice(0, 3),
      actionable: 'Track energy levels to better plan your daily activities'
    }
  }

  private analyzeCommunicationPatterns(memories: any[]): MemoryInsight {
    // Analyze communication preferences
    const interactions = memories.filter(m => m.type === 'interaction')
    const avgMessageLength = interactions.reduce((sum, m) => {
      const content = JSON.parse(m.content || '{}')
      return sum + (content.userMessage?.length || 0)
    }, 0) / interactions.length

    const preference = avgMessageLength > 200 ? 'detailed' : 'concise'
    const confidence = interactions.length > 10 ? 0.9 : 0.6

    return {
      type: 'pattern',
      title: 'Communication Style',
      description: `You prefer ${preference} communication (avg ${Math.round(avgMessageLength)} characters)`,
      confidence,
      evidence: interactions.slice(0, 3),
      actionable: `I'll adapt to your ${preference} communication preference`
    }
  }

  private async extractPreferences(memories: any[]): Promise<MemoryInsight[]> {
    // Stub implementation - would use more sophisticated analysis
    return []
  }

  private async identifyGoals(memories: any[]): Promise<MemoryInsight[]> {
    // Look for goal-related language
    const goalKeywords = ['want to', 'goal', 'achieve', 'complete', 'finish', 'build', 'create']
    const goalMemories = memories.filter(m =>
      goalKeywords.some(keyword =>
        m.content.toLowerCase().includes(keyword) ||
        m.summary.toLowerCase().includes(keyword)
      )
    )

    if (goalMemories.length < 2) return []

    return [{
      type: 'goal',
      title: 'Identified Goals',
      description: `Found ${goalMemories.length} goal-related discussions`,
      confidence: Math.min(goalMemories.length / 5, 1.0),
      evidence: goalMemories.slice(0, 3),
      actionable: 'I can help break down these goals into manageable tasks'
    }]
  }

  private async recognizeAchievements(memories: any[]): Promise<MemoryInsight[]> {
    // Look for achievement language
    const achievementKeywords = ['completed', 'finished', 'done', 'accomplished', 'success', 'proud']
    const achievementMemories = memories.filter(m =>
      achievementKeywords.some(keyword =>
        m.content.toLowerCase().includes(keyword) ||
        m.summary.toLowerCase().includes(keyword)
      )
    )

    if (achievementMemories.length < 1) return []

    return [{
      type: 'achievement',
      title: 'Recent Achievements',
      description: `Celebrated ${achievementMemories.length} achievements`,
      confidence: Math.min(achievementMemories.length / 3, 1.0),
      evidence: achievementMemories.slice(0, 3),
      actionable: 'Great job! Building on these successes can boost confidence'
    }]
  }

  private summarizeInteraction(interaction: any): string {
    const message = interaction.userMessage
    if (message.length <= 150) return message

    // Simple summarization - in production would use LLM
    const sentences = message.split('.').filter((s: string) => s.trim())
    const firstSentence = sentences[0]?.trim()

    if (firstSentence && firstSentence.length <= 100) {
      return firstSentence + '...'
    }

    return message.substring(0, 147) + '...'
  }

  private async calculateImportance(interaction: any): Promise<number> {
    let score = 0.5

    // Message length indicates engagement
    if (interaction.userMessage.length > 200) score += 0.1
    if (interaction.assistantResponse.length > 300) score += 0.1

    // Questions indicate active learning
    if (interaction.userMessage.includes('?')) score += 0.1

    // Emotional content is important
    const emotions = ['frustrated', 'excited', 'worried', 'happy', 'stuck', 'proud', 'anxious']
    if (emotions.some(emotion => interaction.userMessage.toLowerCase().includes(emotion))) {
      score += 0.2
    }

    // Context suggests complex conversation
    if (interaction.context.length > 0) score += 0.1

    return Math.min(score, 1.0)
  }

  private async extractTags(text: string): Promise<string[]> {
    const tags: string[] = []

    // Common ND-related tags
    const ndTags = ['adhd', 'autism', 'focus', 'energy', 'executive', 'sensory', 'social']
    ndTags.forEach(tag => {
      if (text.toLowerCase().includes(tag)) {
        tags.push(tag)
      }
    })

    // Task-related tags
    const taskTags = ['project', 'task', 'goal', 'deadline', 'planning', 'organization']
    taskTags.forEach(tag => {
      if (text.toLowerCase().includes(tag)) {
        tags.push(tag)
      }
    })

    // Emotional tags
    const emotionTags = ['stressed', 'excited', 'overwhelmed', 'motivated', 'tired']
    emotionTags.forEach(tag => {
      if (text.toLowerCase().includes(tag)) {
        tags.push(tag)
      }
    })

    return tags
  }

  private extractKeywords(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^a-z\s]/g, '')
      .split(' ')
      .filter(word => word.length > 3)
      .filter(word => !['that', 'this', 'with', 'have', 'been', 'they', 'were'].includes(word))
      .slice(0, 8)
  }

  private calculateKeywordRelevance(memory: any, keywords: string[]): number {
    const text = `${memory.summary} ${memory.content} ${memory.tags?.join(' ') || ''}`
      .toLowerCase()

    const matches = keywords.filter(keyword => text.includes(keyword))
    return (matches.length / keywords.length) * memory.importance
  }

  async deleteOldMemories(olderThanDays: number = 90): Promise<void> {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays)

    await this.supabase
      .from('cognitive_memories')
      .delete()
      .eq('user_id', this.userId)
      .lt('created_at', cutoffDate.toISOString())

    logger.info('Old memories cleaned up', {
      userId: this.userId,
      cutoffDate: cutoffDate.toISOString(),
    })
  }
}
