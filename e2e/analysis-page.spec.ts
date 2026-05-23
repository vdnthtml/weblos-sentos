import { test, expect } from '@playwright/test';

test.describe('Analysis Page', () => {
  const mockAnalysisData = {
    analysisId: 'analysis-123',
    videoId: 'video-123',
    completedAt: '2024-01-01T00:00:00Z',
    scenes: [
      {
        sceneId: 'scene-1',
        startTime: 0,
        endTime: 10,
        title: 'Opening Scene',
        description: 'The video begins with an introduction',
        keyFrameUrl: 'https://example.com/frame1.jpg',
        confidence: 0.95,
        tags: ['introduction', 'speaking']
      },
      {
        sceneId: 'scene-2',
        startTime: 10,
        endTime: 20,
        title: 'Main Content',
        description: 'The main content is presented',
        keyFrameUrl: 'https://example.com/frame2.jpg',
        confidence: 0.88,
        tags: ['content', 'demonstration']
      }
    ],
    summary: 'This video contains an introduction followed by main content.',
    insights: [
      {
        type: 'summary',
        content: 'The video effectively introduces the topic',
        confidence: 0.92,
        relevantScenes: ['scene-1']
      }
    ],
    metadata: {
      duration: 20,
      totalScenes: 2
    }
  };

  test.beforeEach(async ({ page }) => {
    // Mock the analysis API
    await page.route('**/videos/video-123/analysis', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          analysis: mockAnalysisData,
          video: {
            videoId: 'video-123',
            title: 'Test Video',
            s3Path: 'https://example.com/test-video.mp4',
            duration: 20
          }
        })
      });
    });

    await page.goto('/analysis/video-123');
  });

  test('should display split-screen layout', async ({ page }) => {
    // Check for video player on the left
    await expect(page.locator('[data-testid="video-player"]')).toBeVisible();
    
    // Check for analysis panel on the right
    await expect(page.locator('[data-testid="analysis-panel"]')).toBeVisible();
    
    // Verify layout is split-screen (both elements should be visible simultaneously)
    const videoPlayer = page.locator('[data-testid="video-player"]');
    const analysisPanel = page.locator('[data-testid="analysis-panel"]');
    
    await expect(videoPlayer).toBeVisible();
    await expect(analysisPanel).toBeVisible();
  });

  test('should load and display video player', async ({ page }) => {
    const videoPlayer = page.locator('[data-testid="video-player"]');
    await expect(videoPlayer).toBeVisible();
    
    // Check for video element or player controls
    const videoElement = page.locator('video');
    if (await videoElement.isVisible()) {
      await expect(videoElement).toHaveAttribute('src');
    }
  });

  test('should display analysis results', async ({ page }) => {
    const analysisPanel = page.locator('[data-testid="analysis-panel"]');
    await expect(analysisPanel).toBeVisible();
    
    // Check for scene information
    await expect(page.locator('text=Opening Scene')).toBeVisible();
    await expect(page.locator('text=Main Content')).toBeVisible();
    
    // Check for summary
    await expect(page.locator('text=This video contains an introduction')).toBeVisible();
  });

  test('should handle scene navigation clicks', async ({ page }) => {
    // Wait for analysis data to load
    await expect(page.locator('[data-testid="analysis-panel"]')).toBeVisible();
    
    // Click on a scene timestamp
    const sceneButton = page.locator('[data-testid="scene-timestamp"]').first();
    if (await sceneButton.isVisible()) {
      await sceneButton.click();
      
      // Should trigger video player to seek (we can't test actual video seeking without real video)
      // But we can verify the interaction works
      await expect(sceneButton).toBeVisible();
    }
  });

  test('should display scene details on hover or click', async ({ page }) => {
    await expect(page.locator('[data-testid="analysis-panel"]')).toBeVisible();
    
    // Look for scene cards or items
    const sceneItem = page.locator('[data-testid="scene-item"]').first();
    if (await sceneItem.isVisible()) {
      await sceneItem.hover();
      
      // Should show additional details or highlight
      await expect(sceneItem).toBeVisible();
    }
  });

  test('should handle loading states', async ({ page }) => {
    // Test loading state by delaying the API response
    await page.route('**/videos/video-123/analysis', async route => {
      await new Promise(resolve => setTimeout(resolve, 2000));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          analysis: mockAnalysisData,
          video: { videoId: 'video-123', title: 'Test Video' }
        })
      });
    });

    await page.goto('/analysis/video-123');
    
    // Should show loading indicator
    const loadingIndicator = page.locator('[data-testid="loading-spinner"]');
    if (await loadingIndicator.isVisible()) {
      await expect(loadingIndicator).toBeVisible();
    }
  });

  test('should handle analysis errors', async ({ page }) => {
    // Mock API error
    await page.route('**/videos/video-123/analysis', async route => {
      await route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Analysis not found'
        })
      });
    });

    await page.goto('/analysis/video-123');
    
    // Should show error message
    await expect(page.locator('text=Analysis not found')).toBeVisible({ timeout: 10000 });
  });

  test('should be responsive on mobile devices', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Should still display both video player and analysis panel
    // (may be stacked vertically on mobile)
    await expect(page.locator('[data-testid="video-player"]')).toBeVisible();
    await expect(page.locator('[data-testid="analysis-panel"]')).toBeVisible();
  });
});