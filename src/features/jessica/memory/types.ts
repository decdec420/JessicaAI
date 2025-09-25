import { z } from 'zod'

export const CognitiveMemorySchema = z.object({
  id: z.string(),
  userId: z.string(),
  type: z.enum(['interaction', 'preference', 'pattern', 'achievement', 'goal', 'insight']),
  content: z.string(),
  summary: z.string(),
  importance: z.number().min(0).max(1),
  createdAt: z.date(),
  updatedAt: z.date(),
  tags: z.array(z.string()),
  metadata: z.record(z.any()).optional(),
})

export type CognitiveMemory = z.infer<typeof CognitiveMemorySchema>

export interface MemorySearchResult extends CognitiveMemory {
  relevanceScore: number
  searchReason: string
}

export interface MemoryInsight {
  type: 'pattern' | 'preference' | 'goal' | 'achievement'
  title: string
  description: string
  confidence: number
  evidence: CognitiveMemory[]
  actionable?: string
}

export interface EmbeddingProvider {
  generateEmbedding(text: string): Promise<number[]>
  similarity(embedding1: number[], embedding2: number[]): number
}
