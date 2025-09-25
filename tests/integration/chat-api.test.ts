import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { NextRequest } from 'next/server';
import { POST } from '../../src/app/api/chat/route';

// Mock Supabase client
vi.mock('@supabase/auth-helpers-nextjs', () => ({
  createRouteHandlerClient: vi.fn(() => ({
    auth: {
      getUser: vi.fn(() => Promise.resolve({
        data: { user: { id: 'test-user-123' } },
        error: null
      }))
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn(() => Promise.resolve({
            data: { id: 'session-123', user_id: 'test-user-123' },
            error: null
          }))
        }))
      })),
      insert: vi.fn(() => Promise.resolve({ data: null, error: null })),
      update: vi.fn(() => Promise.resolve({ data: null, error: null }))
    }))
  }))
}));

// Mock LLM router
vi.mock('../../src/lib/llm/router', () => ({
  llmRouter: {
    route: vi.fn(() => Promise.resolve({
      response: 'Hello! How can I help you today?',
      provider: 'openai',
      model: 'gpt-4',
      usage: {
        prompt_tokens: 10,
        completion_tokens: 8,
        total_tokens: 18
      },
      cost: 0.0001
    }))
  }
}));

// Mock orchestrator
vi.mock('../../src/features/jessica/orchestrator', () => ({
  jessicaOrchestrator: {
    processMessage: vi.fn(async (message, context) => ({
      response: 'Hello! How can I help you today?',
      actions: [],
      memoryUpdates: [],
      safetyScore: 1.0
    }))
  }
}));

describe('Chat API Integration', () => {
  beforeAll(() => {
    // Set up test environment
    (process.env as any).NODE_ENV = 'test';
  });

  afterAll(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/chat', () => {
    it('should handle valid chat message', async () => {
      const request = new NextRequest('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: 'Hello, Jessica!',
          sessionId: 'session-123'
        })
      });

      const response = await POST(request);

      expect(response).toBeDefined();
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data).toHaveProperty('response');
      expect(data).toHaveProperty('sessionId');
    });

    it('should handle missing message', async () => {
      const request = new NextRequest('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: 'session-123'
        })
      });

      const response = await POST(request);

      expect(response.status).toBe(400);

      const data = await response.json();
      expect(data).toHaveProperty('error');
    });

    it('should handle unauthenticated request', async () => {
      // Mock unauthenticated user
      const mockSupabase = vi.mocked(createRouteHandlerClient);
      mockSupabase.mockReturnValueOnce({
        auth: {
          getUser: vi.fn(() => Promise.resolve({
            data: { user: null },
            error: { message: 'Not authenticated' }
          }))
        }
      } as any);

      const request = new NextRequest('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: 'Hello, Jessica!',
          sessionId: 'session-123'
        })
      });

      const response = await POST(request);

      expect(response.status).toBe(401);
    });

    it('should handle rate limiting', async () => {
      // Mock rate limit exceeded
      vi.mock('../../src/lib/redis', () => ({
        redis: {
          get: vi.fn(() => Promise.resolve('100')), // Exceed rate limit
          set: vi.fn(),
          incr: vi.fn(),
          expire: vi.fn()
        }
      }));

      const request = new NextRequest('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: 'Hello, Jessica!',
          sessionId: 'session-123'
        })
      });

      const response = await POST(request);

      expect(response.status).toBe(429);
    });

    it('should stream response for streaming requests', async () => {
      const request = new NextRequest('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream'
        },
        body: JSON.stringify({
          message: 'Tell me a story',
          sessionId: 'session-123',
          stream: true
        })
      });

      const response = await POST(request);

      expect(response).toBeDefined();
      expect(response.headers.get('content-type')).toContain('text/event-stream');
    });
  });
});
