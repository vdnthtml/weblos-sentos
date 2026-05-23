import { test, expect } from '@playwright/test';

test.describe('Complete User Journey', () => {
  test('should complete full workflow from login to analysis', async ({ page }) => {
    // Step 1: Start at login page
    await page.goto('/');
    await expect(page.locator('[data-testid="google-signin-button"]')).toBeVisible();

    // Mock authentication success
    await page.route('**/auth/google', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          tokens: {
            accessToken: 'mock-access-token',
            refreshToken: 'mock-refresh-token',
            idToken: 'mock-id-token',
            expiresIn: 3600,
            tokenType: 'Bearer'
          },
          user: {
            userId: 'user-123',
            email: 'test@example.com',
            displayName: 'Test User',
            profilePicture: 'https://example.com/avatar.jpg'
          }
        })
      });
    });

    // Mock user info endpoint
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

    // Mock empty video history initially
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

    // Step 2: Simulate login (in real scenario, this would involve OAuth flow)
    await page.locator('[data-testid="google-signin-button"]').click();
    
    // Should redirect to dashboard after successful auth
    await expect(page).toHaveURL('/dashboard', { timeout: 10000 });

    // Step 3: Verify dashboard loads correctly
    await expect(page.locator('[data-testid="file-drop-zone"]')).toBeVisible();
    await expect(page.locator('text=Test User')).toBeVisible();

    // Step 4: Upload a video
    await page.route('**/videos/upload', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          videoId: 'test-video-123',
          uploadUrl: 'https://test-s3-url.com'
        })
      });
    });

    // Mock processing status updates
    let statusCallCount = 0;
    await page.route('**/videos/test-video-123/status', async route => {
      statusCallCount++;
      const statuses = [
        { status: 'uploading', progress: 25, message: 'Uploading to S3...' },
        { status: 'processing', progress: 50, message: 'Processing video...' },
        { status: 'processing', progress: 75, message: 'Running AI analysis...' },
        { status: 'completed', progress: 100, message: 'Analysis complete!' }
      ];
      
      const currentStatus = statuses[Math.min(statusCallCount - 1, statuses.length - 1)];
      
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(currentStatus)
      });
    });

    // Upload file
    const fileInput = page.locator('input[type="file"]');
    if (await fileInput.isVisible()) {
      const buffer = Buffer.from('mock video content');
      await fileInput.setInputFiles({
        name: 'test-video.mp4',
        mimeType: 'video/mp4',
        buffer: buffer,
      });

      // Step 5: Verify upload progress is shown
      await expect(page.locator('[data-testid="upload-progress"]')).toBeVisible({ timeout: 10000 });
    }

    // Step 6: Should navigate to analysis page when complete
    await expect(page).toHaveURL('/analysis/test-video-123', { timeout: 20000 });

    // Step 7: Mock analysis data for the analysis page
    await page.route('**/videos/test-video-123/analysis', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          analysis: {
            analysisId: 'analysis-123',
            videoId: 'test-video-123',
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
              }
            ],
            summary: 'This is a test video analysis.',
            insights: [
              {
                type: 'summary',
                content: 'The video effectively introduces the topic',
                confidence: 0.92,
                relevantScenes: ['scene-1']
              }
            ],
            metadata: {
              duration: 10,
              totalScenes: 1
            }
          },
          video: {
            videoId: 'test-video-123',
            title: 'test-video.mp4',
            s3Path: 'https://example.com/test-video.mp4',
            duration: 10
          }
        })
      });
    });

    // Step 8: Verify analysis page displays correctly
    await expect(page.locator('[data-testid="video-player"]')).toBeVisible();
    await expect(page.locator('[data-testid="analysis-panel"]')).toBeVisible();
    await expect(page.locator('text=Opening Scene')).toBeVisible();
    await expect(page.locator('text=This is a test video analysis')).toBeVisible();

    // Step 9: Test navigation back to dashboard
    const dashboardLink = page.locator('[data-testid="dashboard-link"]');
    if (await dashboardLink.isVisible()) {
      await dashboardLink.click();
      await expect(page).toHaveURL('/dashboard');
    }

    // Step 10: Verify video appears in history
    await page.route('**/videos/history*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          videos: [
            {
              videoId: 'test-video-123',
              title: 'test-video.mp4',
              status: 'completed',
              uploadedAt: '2024-01-01T00:00:00Z',
              duration: 10,
              thumbnail: 'https://example.com/thumb.jpg'
            }
          ],
          hasMore: false
        })
      });
    });

    await page.reload();
    await expect(page.locator('text=test-video.mp4')).toBeVisible();
  });

  test('should handle errors gracefully throughout the journey', async ({ page }) => {
    // Test error handling at various stages
    await page.goto('/');

    // Mock auth failure
    await page.route('**/auth/google', async route => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Authentication failed'
        })
      });
    });

    await page.locator('[data-testid="google-signin-button"]').click();
    
    // Should show error message
    await expect(page.locator('text=Authentication failed')).toBeVisible({ timeout: 10000 });
  });

  test('should maintain state across page refreshes', async ({ page }) => {
    // Mock authenticated state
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

    await page.goto('/dashboard');
    await expect(page.locator('text=Test User')).toBeVisible();

    // Refresh page
    await page.reload();
    
    // Should still be authenticated
    await expect(page.locator('text=Test User')).toBeVisible();
  });

  test('should work on different browsers and devices', async ({ page, browserName }) => {
    // This test will run on all configured browsers
    await page.goto('/');
    
    // Basic functionality should work regardless of browser
    await expect(page.locator('[data-testid="google-signin-button"]')).toBeVisible();
    
    // Test responsive design
    await page.setViewportSize({ width: 375, height: 667 }); // Mobile
    await expect(page.locator('[data-testid="google-signin-button"]')).toBeVisible();
    
    await page.setViewportSize({ width: 1920, height: 1080 }); // Desktop
    await expect(page.locator('[data-testid="google-signin-button"]')).toBeVisible();
  });
});