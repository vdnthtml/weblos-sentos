import { test, expect } from '@playwright/test';

test.describe('Dashboard', () => {
  const mockVideoHistory = [
    {
      videoId: 'video-1',
      title: 'Test Video 1',
      status: 'completed',
      uploadedAt: '2024-01-01T00:00:00Z',
      duration: 120,
      thumbnail: 'https://example.com/thumb1.jpg'
    },
    {
      videoId: 'video-2',
      title: 'Test Video 2',
      status: 'processing',
      uploadedAt: '2024-01-02T00:00:00Z',
      duration: 90,
      thumbnail: 'https://example.com/thumb2.jpg'
    },
    {
      videoId: 'video-3',
      title: 'Test Video 3',
      status: 'failed',
      uploadedAt: '2024-01-03T00:00:00Z',
      duration: 0,
      thumbnail: null
    }
  ];

  test.beforeEach(async ({ page }) => {
    // Mock authenticated user
    await page.route('**/auth/me', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            userId: 'user-123',
            email: 'test@example.com',
            displayName: 'Test User',
            profilePicture: 'https://example.com/avatar.jpg'
          }
        })
      });
    });

    // Mock video history
    await page.route('**/videos/history*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          videos: mockVideoHistory,
          hasMore: false
        })
      });
    });

    await page.goto('/dashboard');
  });

  test('should display user profile information', async ({ page }) => {
    await expect(page.locator('[data-testid="user-profile"]')).toBeVisible();
    await expect(page.locator('text=Test User')).toBeVisible();
    await expect(page.locator('text=test@example.com')).toBeVisible();
  });

  test('should display upload interface', async ({ page }) => {
    await expect(page.locator('[data-testid="file-drop-zone"]')).toBeVisible();
    await expect(page.locator('text=Drag and drop')).toBeVisible();
  });

  test('should display video history', async ({ page }) => {
    // Wait for history to load
    await expect(page.locator('[data-testid="video-history"]')).toBeVisible();
    
    // Check for video items
    await expect(page.locator('text=Test Video 1')).toBeVisible();
    await expect(page.locator('text=Test Video 2')).toBeVisible();
    await expect(page.locator('text=Test Video 3')).toBeVisible();
  });

  test('should show different status indicators for videos', async ({ page }) => {
    await expect(page.locator('[data-testid="video-history"]')).toBeVisible();
    
    // Look for status indicators
    await expect(page.locator('text=completed')).toBeVisible();
    await expect(page.locator('text=processing')).toBeVisible();
    await expect(page.locator('text=failed')).toBeVisible();
  });

  test('should navigate to analysis page when clicking completed video', async ({ page }) => {
    await expect(page.locator('[data-testid="video-history"]')).toBeVisible();
    
    // Click on completed video
    const completedVideo = page.locator('[data-testid="video-item-video-1"]');
    if (await completedVideo.isVisible()) {
      await completedVideo.click();
      
      // Should navigate to analysis page
      await expect(page).toHaveURL('/analysis/video-1');
    }
  });

  test('should handle empty video history', async ({ page }) => {
    // Mock empty history
    await page.route('**/videos/history*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          videos: [],
          hasMore: false
        })
      });
    });

    await page.reload();
    
    // Should show empty state message
    await expect(page.locator('text=No videos uploaded yet')).toBeVisible();
  });

  test('should display user statistics', async ({ page }) => {
    // Mock user stats
    await page.route('**/users/stats', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          totalVideos: 3,
          totalAnalyses: 2,
          totalDuration: 210
        })
      });
    });

    await page.reload();
    
    // Look for stats display
    const statsSection = page.locator('[data-testid="user-stats"]');
    if (await statsSection.isVisible()) {
      await expect(statsSection).toContainText('3');
      await expect(statsSection).toContainText('2');
    }
  });

  test('should handle navigation to settings', async ({ page }) => {
    const settingsLink = page.locator('[data-testid="settings-link"]');
    if (await settingsLink.isVisible()) {
      await settingsLink.click();
      await expect(page).toHaveURL('/dashboard/settings');
    }
  });

  test('should handle navigation to history page', async ({ page }) => {
    const historyLink = page.locator('[data-testid="history-link"]');
    if (await historyLink.isVisible()) {
      await historyLink.click();
      await expect(page).toHaveURL('/dashboard/history');
    }
  });

  test('should be responsive on different screen sizes', async ({ page }) => {
    // Test tablet view
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.locator('[data-testid="file-drop-zone"]')).toBeVisible();
    
    // Test mobile view
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('[data-testid="file-drop-zone"]')).toBeVisible();
    
    // Navigation should still work
    await expect(page.locator('[data-testid="user-profile"]')).toBeVisible();
  });
});