import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { logger } from '../../src/lib/observability/logger';

describe('Logger', () => {
  let consoleLogSpy: any;
  let consoleErrorSpy: any;

  beforeEach(() => {
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.clearAllMocks();
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
  });

  describe('PII scrubbing', () => {
    it('should scrub email addresses', () => {
      logger.info('User email is user@example.com', {
        context: 'auth',
        userId: 'test-123'
      });

      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('[REDACTED_EMAIL]')
      );
      expect(consoleLogSpy).not.toHaveBeenCalledWith(
        expect.stringContaining('user@example.com')
      );
    });

    it('should scrub phone numbers', () => {
      logger.info('Phone: +1-555-123-4567', {
        context: 'profile',
        userId: 'test-123'
      });

      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('[REDACTED_PHONE]')
      );
      expect(consoleLogSpy).not.toHaveBeenCalledWith(
        expect.stringContaining('555-123-4567')
      );
    });

    it('should scrub API keys', () => {
      logger.info('Using key sk-1234567890abcdef', {
        context: 'llm',
        provider: 'openai'
      });

      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('[REDACTED_API_KEY]')
      );
      expect(consoleLogSpy).not.toHaveBeenCalledWith(
        expect.stringContaining('sk-1234567890abcdef')
      );
    });

    it('should scrub credit card numbers', () => {
      logger.info('CC: 4111-1111-1111-1111', {
        context: 'payment',
        userId: 'test-123'
      });

      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('[REDACTED_CC]')
      );
      expect(consoleLogSpy).not.toHaveBeenCalledWith(
        expect.stringContaining('4111-1111-1111-1111')
      );
    });
  });

  describe('structured logging', () => {
    it('should include timestamp and level', () => {
      logger.info('Test message', { context: 'test' });

      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringMatching(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/)
      );
      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('[INFO]')
      );
    });

    it('should preserve non-PII metadata', () => {
      const metadata = {
        context: 'auth',
        userId: 'test-123',
        sessionId: 'sess-456',
        action: 'login'
      };

      logger.info('User action', metadata);

      const logCall = consoleLogSpy.mock.calls[0][0];
      expect(logCall).toContain('test-123');
      expect(logCall).toContain('sess-456');
      expect(logCall).toContain('login');
    });
  });

  describe('error logging', () => {
    it('should log errors with stack traces', () => {
      const error = new Error('Test error');
      logger.error('Operation failed', { error, context: 'test' });

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('[ERROR]')
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Test error')
      );
    });

    it('should handle nested error objects', () => {
      const nestedError = {
        message: 'Nested error',
        stack: 'Error: Nested error\n    at test.js:1:1'
      };

      logger.error('Complex error', {
        error: nestedError,
        context: 'test'
      });

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Nested error')
      );
    });
  });
});
