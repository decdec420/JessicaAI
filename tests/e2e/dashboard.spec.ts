import { test, expect } from '@playwright/test';

test.describe('Jessica AI Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    // Mock authentication for testing
    await page.goto('/auth/login');

    // Fill in test credentials (this would be mocked in a real test)
    await page.fill('[data-testid=email-input]', 'test@example.com');
    await page.fill('[data-testid=password-input]', 'testpassword123');
    await page.click('[data-testid=login-button]');

    // Wait for redirect to dashboard
    await page.waitForURL('/dashboard');
  });

  test('should display dashboard header', async ({ page }) => {
    await expect(page.locator('[data-testid=dashboard-header]')).toBeVisible();
    await expect(page.locator('[data-testid=user-avatar]')).toBeVisible();
  });

  test('should load Jessica chat interface', async ({ page }) => {
    await expect(page.locator('[data-testid=jessica-chat]')).toBeVisible();
    await expect(page.locator('[data-testid=message-input]')).toBeVisible();
    await expect(page.locator('[data-testid=send-button]')).toBeVisible();
  });

  test('should send and receive messages', async ({ page }) => {
    const messageInput = page.locator('[data-testid=message-input]');
    const sendButton = page.locator('[data-testid=send-button]');

    // Send a test message
    await messageInput.fill('Hello Jessica, how are you today?');
    await sendButton.click();

    // Check that message appears in chat
    await expect(page.locator('[data-testid=user-message]').last()).toContainText('Hello Jessica');

    // Wait for Jessica's response
    await expect(page.locator('[data-testid=jessica-message]').last()).toBeVisible({ timeout: 10000 });

    // Verify response is not empty
    const response = await page.locator('[data-testid=jessica-message]').last().textContent();
    expect(response).toBeTruthy();
    expect(response!.length).toBeGreaterThan(0);
  });

  test('should display energy tracker', async ({ page }) => {
    await expect(page.locator('[data-testid=energy-tracker]')).toBeVisible();

    // Check for energy level indicator
    await expect(page.locator('[data-testid=energy-level]')).toBeVisible();

    // Check for energy tips
    await expect(page.locator('[data-testid=energy-tips]')).toBeVisible();
  });

  test('should handle message streaming', async ({ page }) => {
    const messageInput = page.locator('[data-testid=message-input]');
    const sendButton = page.locator('[data-testid=send-button]');

    // Send a message that would trigger streaming
    await messageInput.fill('Tell me a long story about productivity');
    await sendButton.click();

    // Wait for streaming indicator
    await expect(page.locator('[data-testid=streaming-indicator]')).toBeVisible();

    // Wait for stream to complete
    await expect(page.locator('[data-testid=streaming-indicator]')).toBeHidden({ timeout: 15000 });

    // Verify complete response
    const response = await page.locator('[data-testid=jessica-message]').last().textContent();
    expect(response).toBeTruthy();
    expect(response!.length).toBeGreaterThan(50);
  });

  test('should show typing indicator during response', async ({ page }) => {
    const messageInput = page.locator('[data-testid=message-input]');
    const sendButton = page.locator('[data-testid=send-button]');

    await messageInput.fill('What is productivity?');
    await sendButton.click();

    // Should show typing indicator while waiting for response
    await expect(page.locator('[data-testid=typing-indicator]')).toBeVisible();

    // Typing indicator should disappear when response arrives
    await expect(page.locator('[data-testid=typing-indicator]')).toBeHidden({ timeout: 10000 });
  });

  test('should handle long conversation history', async ({ page }) => {
    const messageInput = page.locator('[data-testid=message-input]');
    const sendButton = page.locator('[data-testid=send-button]');

    // Send multiple messages to build history
    for (let i = 1; i <= 5; i++) {
      await messageInput.fill(`Test message ${i}`);
      await sendButton.click();

      // Wait for Jessica's response before sending next message
      await expect(page.locator('[data-testid=jessica-message]').nth(i-1)).toBeVisible({ timeout: 10000 });
    }

    // Verify all messages are visible
    await expect(page.locator('[data-testid=user-message]')).toHaveCount(5);
    await expect(page.locator('[data-testid=jessica-message]')).toHaveCount(5);

    // Check that chat scrolls to bottom
    const chatContainer = page.locator('[data-testid=chat-container]');
    const isAtBottom = await chatContainer.evaluate((el) => {
      return Math.abs(el.scrollTop + el.clientHeight - el.scrollHeight) < 5;
    });
    expect(isAtBottom).toBeTruthy();
  });
});

test.describe('Authentication Flow', () => {
  test('should redirect unauthenticated users to login', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForURL('/auth/login');

    await expect(page.locator('[data-testid=login-form]')).toBeVisible();
  });

  test('should handle login validation', async ({ page }) => {
    await page.goto('/auth/login');

    // Try to login with empty fields
    await page.click('[data-testid=login-button]');

    // Should show validation errors
    await expect(page.locator('[data-testid=email-error]')).toBeVisible();
    await expect(page.locator('[data-testid=password-error]')).toBeVisible();
  });

  test('should handle invalid credentials', async ({ page }) => {
    await page.goto('/auth/login');

    await page.fill('[data-testid=email-input]', 'invalid@example.com');
    await page.fill('[data-testid=password-input]', 'wrongpassword');
    await page.click('[data-testid=login-button]');

    // Should show error message
    await expect(page.locator('[data-testid=auth-error]')).toBeVisible();
    await expect(page.locator('[data-testid=auth-error]')).toContainText('Invalid');
  });
});

test.describe('Accessibility', () => {
  test('should have proper heading hierarchy', async ({ page }) => {
    await page.goto('/dashboard');

    const h1 = await page.locator('h1').count();
    expect(h1).toBe(1);

    // Check for proper heading levels
    const headings = await page.locator('h1, h2, h3, h4, h5, h6').all();
    expect(headings.length).toBeGreaterThan(0);
  });

  test('should support keyboard navigation', async ({ page }) => {
    await page.goto('/dashboard');

    // Tab through interactive elements
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toBeVisible();

    // Should be able to reach message input
    let focusedElement = page.locator(':focus');
    let attempts = 0;

    while (attempts < 10) {
      const tagName = await focusedElement.evaluate(el => el.tagName);
      const testId = await focusedElement.getAttribute('data-testid');

      if (testId === 'message-input') {
        break;
      }

      await page.keyboard.press('Tab');
      focusedElement = page.locator(':focus');
      attempts++;
    }

    expect(attempts).toBeLessThan(10);
  });

  test('should have proper ARIA labels', async ({ page }) => {
    await page.goto('/dashboard');

    // Check critical interactive elements have labels
    const messageInput = page.locator('[data-testid=message-input]');
    const sendButton = page.locator('[data-testid=send-button]');

    await expect(messageInput).toHaveAttribute('aria-label');
    await expect(sendButton).toHaveAttribute('aria-label');
  });

  test('should announce dynamic content changes', async ({ page }) => {
    await page.goto('/dashboard');

    const messageInput = page.locator('[data-testid=message-input]');
    const sendButton = page.locator('[data-testid=send-button]');

    await messageInput.fill('Test message for screen reader');
    await sendButton.click();

    // Check for live region that announces new messages
    const liveRegion = page.locator('[aria-live]');
    await expect(liveRegion).toBeVisible();
  });
});

test.describe('Performance', () => {
  test('should load dashboard within performance budget', async ({ page }) => {
    const startTime = Date.now();

    await page.goto('/dashboard');
    await page.waitForSelector('[data-testid=dashboard-header]');

    const loadTime = Date.now() - startTime;

    // Dashboard should load within 3 seconds
    expect(loadTime).toBeLessThan(3000);
  });

  test('should handle rapid message sending', async ({ page }) => {
    await page.goto('/dashboard');

    const messageInput = page.locator('[data-testid=message-input]');
    const sendButton = page.locator('[data-testid=send-button]');

    // Send multiple messages rapidly
    for (let i = 0; i < 3; i++) {
      await messageInput.fill(`Rapid message ${i + 1}`);
      await sendButton.click();

      // Small delay to avoid overwhelming the system
      await page.waitForTimeout(100);
    }

    // All messages should eventually be processed
    await expect(page.locator('[data-testid=user-message]')).toHaveCount(3);

    // Wait for all responses (may take some time due to rate limiting)
    await expect(page.locator('[data-testid=jessica-message]')).toHaveCount(3, { timeout: 30000 });
  });
});
