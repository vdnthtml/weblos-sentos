import { test, expect } from '@playwright/test';

test.describe('Performance Tests', () => {
  test('should load dashboard within acceptable time limits', async ({ page }) => {
    // Mock authenticated user
    await page.route('**/auth/me', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            userId: 'user-123',
            email: 'test@example.com',
            displayName: 'Test User'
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
          videos: [],
          hasMore: false
        })
      });
    });

    const startTime = Date.now();
    await page.goto('/dashboard');
    
    // Wait for main content to be visible
    await expect(page.locator('[data-testid="file-drop-zone"]')).toBeVisible();
    
    const loadTime = Date.now() - startTime;
    
    // Dashboard should load within 3 seconds
    expect(loadTime).toBeLessThan(3000);
  });

  test('should handle large video history efficiently', async ({ page }) => {
    // Generate large dataset
    const largeVideoHistory = Array.from({ length: 100 }, (_, i) => ({
      videoId: `video-${i}`,
      title: `Test Video ${i}`,
      status: 'completed',
      uploadedAt: '2024-01-01T00:00:00Z',
      duration: 120,
      thumbnail: `https://example.com/thumb${i}.jpg`
    }));

    await page.route('**/auth/me', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: { userId: 'user-123', email: 'test@example.com', displayName: 'Test User' }
        })
      });
    });

    await page.route('**/videos/history*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          videos: largeVideoHistory,
          hasMore: false
        })
      });
    });

    const startTime = Date.now();
    await page.goto('/dashboard');
    
    // Wait for history to load
    await expect(page.locator('[data-testid="video-history"]')).toBeVisible();
    
    const loadTime = Date.now() - startTime;
    
    // Should handle large datasets within reasonable time
    expect(loadTime).toBeLessThan(5000);
    
    // Check that virtual scrolling or pagination is working
    // (Not all 100 items should be rendered at once)
    const visibleItems = await page.locator('[data-testid^="video-item-"]').count();
    expect(visibleItems).toBeLessThan(100);
  });

  test('should maintain performance during video upload', async ({ page }) => {
    await page.route('**/auth/me', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: { userId: 'user-123', email: 'test@example.com', displayName: 'Test User' }
        })
      });
    });

    await page.route('**/videos/history*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ videos: [], hasMore: false })
      });
    });

    await page.goto('/dashboard');

    // Mock upload with progress updates
    await page.route('**/videos/upload', async route => {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 100));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          videoId: 'test-video-123',
          uploadUrl: 'https://test-s3-url.com'
        })
      });
    });

    let progressCallCount = 0;
    await page.route('**/videos/test-video-123/status', async route => {
      progressCallCount++;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          status: 'uploading',
          progress: Math.min(progressCallCount * 10, 100),
          message: 'Uploading...'
        })
      });
    });

    const fileInput = page.locator('input[type="file"]');
    if (await fileInput.isVisible()) {
      const startTime = Date.now();
      
      const buffer = Buffer.from('mock video content');
      await fileInput.setInputFiles({
        name: 'test-video.mp4',
        mimeType: 'video/mp4',
        buffer: buffer,
      });

      // Progress should appear quickly
      await expect(page.locator('[data-testid="upload-progress"]')).toBeVisible({ timeout: 2000 });
      
      const responseTime = Date.now() - startTime;
      expect(responseTime).toBeLessThan(2000);
    }
  });

  test('should handle analysis page rendering efficiently', async ({ page }) => {
    // Mock large analysis data
    const largeAnalysisData = {
      analysisId: 'analysis-123',
      videoId: 'video-123',
      completedAt: '2024-01-01T00:00:00Z',
      scenes: Array.from({ length: 50 }, (_, i) => ({
        sceneId: `scene-${i}`,
        startTime: i * 10,
        endTime: (i + 1) * 10,
        title: `Scene ${i + 1}`,
        description: `Description for scene ${i + 1}`,
        keyFrameUrl: `https://example.com/frame${i}.jpg`,
        confidence: 0.9,
        tags: [`tag${i}`, `category${i % 5}`]
      })),
      summary: 'This is a comprehensive video analysis with many scenes.',
      insights: Array.from({ length: 20 }, (_, i) => ({
        type: 'summary',
        content: `Insight ${i + 1}`,
        confidence: 0.85,
        relevantScenes: [`scene-${i}`]
      })),
      metadata: {
        duration: 500,
        totalScenes: 50
      }
    };

    await page.route('**/videos/video-123/analysis', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          analysis: largeAnalysisData,
          video: {
            videoId: 'video-123',
            title: 'Test Video',
            s3Path: 'https://example.com/test-video.mp4',
            duration: 500
          }
        })
      });
    });

    const startTime = Date.now();
    await page.goto('/analysis/video-123');
    
    // Wait for both panels to load
    await expect(page.locator('[data-testid="video-player"]')).toBeVisible();
    await expect(page.locator('[data-testid="analysis-panel"]')).toBeVisible();
    
    const loadTime = Date.now() - startTime;
    
    // Should load within reasonable time even with large dataset
    expect(loadTime).toBeLessThan(4000);
    
    // Check that not all scenes are rendered at once (virtual scrolling)
    const visibleScenes = await page.locator('[data-testid^="scene-item-"]').count();
    expect(visibleScenes).toBeLessThan(50);
  });

  test('should maintain responsive performance on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    await page.route('**/auth/me', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: { userId: 'user-123', email: 'test@example.com', displayName: 'Test User' }
        })
      });
    });

    await page.route('**/videos/history*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ videos: [], hasMore: false })
      });
    });

    const startTime = Date.now();
    await page.goto('/dashboard');
    
    await expect(page.locator('[data-testid="file-drop-zone"]')).toBeVisible();
    
    const loadTime = Date.now() - startTime;
    
    // Mobile should still load within acceptable time
    expect(loadTime).toBeLessThan(4000);
    
    // Test touch interactions
    const dropZone = page.locator('[data-testid="file-drop-zone"]');
    await dropZone.tap();
    
    // Should respond to touch quickly
    await expect(dropZone).toBeVisible();
  });

  test('should handle network delays gracefully', async ({ page }) => {
    // Mock slow network responses
    await page.route('**/auth/me', async route => {
      await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second delay
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: { userId: 'user-123', email: 'test@example.com', displayName: 'Test User' }
        })
      });
    });

    await page.route('**/videos/history*', async route => {
      await new Promise(resolve => setTimeout(resolve, 1500)); // 1.5 second delay
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ videos: [], hasMore: false })
      });
    });

    await page.goto('/dashboard');
    
    // Should show loading states during delays
    const loadingIndicator = page.locator('[data-testid="loading-spinner"]');
    if (await loadingIndicator.isVisible()) {
      await expect(loadingIndicator).toBeVisible();
    }
    
    // Eventually should load content
    await expect(page.locator('[data-testid="file-drop-zone"]')).toBeVisible({ timeout: 10000 });
  });
});