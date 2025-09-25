import { createClient } from '@/lib/supabase/client'

export interface CognitiveMemory {
  id: string
  userId: string
  type: 'interaction' | 'preference' | 'pattern' | 'achievement'
  content: string
  summary: string
  importance: number
  createdAt: Date
  updatedAt: Date
  tags: string[]
}

export class CognitiveMemoryManager {
  private supabase = createClient()

  constructor(private userId: string) {}

  async storeInteraction(interaction: {
    userMessage: string
    assistantResponse: string
    timestamp: Date
    context: any[]
  }): Promise<void> {
    const memory: any = {
      user_id: this.userId,
      type: 'interaction' as const,
      content: JSON.stringify(interaction),
      summary: this.summarizeInteraction(interaction),
      importance: this.calculateImportance(interaction),
      tags: this.extractTags(interaction.userMessage)
    }

    const { error } = await this.supabase
      .from('cognitive_memories')
      .insert(memory)

    if (error) {
      throw error
    }
  }

  async retrieveRelevantMemories(query: string, limit = 10): Promise<CognitiveMemory[]> {
    // Simple keyword-based retrieval (would be enhanced with embeddings)
    const keywords = this.extractKeywords(query)

    const { data, error } = await this.supabase
      .from('cognitive_memories')
      .select('*')
      .eq('user_id', this.userId)
      .or(
        keywords.map(keyword => `summary.ilike.%${keyword}%`).join(',')
      )
      .order('importance', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return data || []
  }

  private summarizeInteraction(interaction: any): string {
    // Simple summarization - would use LLM in production
    const message = interaction.userMessage
    if (message.length <= 100) return message
    return message.substring(0, 100) + '...'
  }

  private calculateImportance(interaction: any): number {
    // Importance scoring based on various factors
    let score = 0.5

    // Longer interactions are often more important
    if (interaction.userMessage.length > 200) score += 0.2
    if (interaction.assistantResponse.length > 500) score += 0.2

    // Questions are important
    if (interaction.userMessage.includes('?')) score += 0.1

    // Emotional content is important
    const emotions = ['frustrated', 'excited', 'worried', 'happy', 'stuck']
    if (emotions.some(emotion => interaction.userMessage.toLowerCase().includes(emotion))) {
      score += 0.3
    }

    return Math.min(score, 1.0)
  }

  private extractTags(text: string): string[] {
    // Simple tag extraction
    const commonTags = ['project', 'task', 'goal', 'problem', 'idea', 'energy', 'focus']
    return commonTags.filter(tag =>
      text.toLowerCase().includes(tag)
    )
  }

  private extractKeywords(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^a-z\s]/g, '')
      .split(' ')
      .filter(word => word.length > 3)
      .slice(0, 5)
  }
}
