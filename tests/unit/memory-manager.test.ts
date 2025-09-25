import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CognitiveMemoryManager } from '../../src/features/jessica/memory/manager';
import { MemoryInsight, CognitiveMemory } from '../../src/features/jessica/memory/types';

// Mock Supabase
vi.mock('../../src/lib/supabase/client', () => ({
  createClient: vi.fn(() => ({
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          order: vi.fn(() => ({
            limit: vi.fn(() => Promise.resolve({ data: [], error: null }))
          }))
        }))
      })),
      insert: vi.fn(() => Promise.resolve({ data: null, error: null })),
      upsert: vi.fn(() => Promise.resolve({ data: null, error: null }))
    }))
  }))
}));

// Mock cache manager
vi.mock('../../src/lib/redis', () => ({
  cacheManager: {
    get: vi.fn(),
    set: vi.fn(),
    del: vi.fn()
  }
}));

describe('CognitiveMemoryManager', () => {
  let memoryManager: CognitiveMemoryManager;
  const userId = 'test-user-123';

  beforeEach(() => {
    memoryManager = new CognitiveMemoryManager(userId);
    vi.clearAllMocks();
  });

  describe('interaction storage', () => {
    it('should store an interaction', async () => {
      const interaction = {
        userMessage: 'I love drinking coffee in the morning',
        assistantResponse: 'That sounds like a nice morning routine!',
        timestamp: new Date(),
        context: []
      };

      await expect(memoryManager.storeInteraction(interaction)).resolves.not.toThrow();
    });

    it('should handle interactions with context', async () => {
      const interaction = {
        userMessage: 'How should I prepare for my presentation?',
        assistantResponse: 'Here are some tips for presentation preparation...',
        timestamp: new Date(),
        context: [
          { type: 'previous_interaction', content: 'User mentioned having presentation next week' }
        ]
      };

      await expect(memoryManager.storeInteraction(interaction)).resolves.not.toThrow();
    });
  });

  describe('memory retrieval', () => {
    it('should retrieve relevant memories for context', async () => {
      const context = 'User asking about coffee preferences';
      const results = await memoryManager.retrieveRelevantMemories(context, 5);

      expect(Array.isArray(results)).toBe(true);
    });

    it('should handle empty context', async () => {
      const results = await memoryManager.retrieveRelevantMemories('', 5);

      expect(Array.isArray(results)).toBe(true);
    });

    it('should use default limit when not specified', async () => {
      const results = await memoryManager.retrieveRelevantMemories('test query');

      expect(Array.isArray(results)).toBe(true);
    });
  });

  describe('insights generation', () => {
    it('should generate insights from memory patterns', async () => {
      const insights = await memoryManager.generateInsights();

      expect(Array.isArray(insights)).toBe(true);
    });
  });
});
