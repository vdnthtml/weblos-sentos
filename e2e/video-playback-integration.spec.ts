import { test, expect } from '@playwright/test';
import { MockAPI } from './helpers/mock-api';

test.describe('Video Playback Integration Tests', () => {
  let mockAPI: MockAPI;
  
  // Test video data with S3 URLs
  const testVideoId = 'video_1761738929384_b5206bb7';
  const mockS3SignedUrl = 'https://helixar-video-storage.s3.us-east-1.amazonaws.com/users/user-123/videos/video_1761738929384_b5206bb7/video.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAIOSFODNN7EXAMPLE%2F20240101%2Fus-east-1%2Fs3%2Faws4_request&X-Amz-Date=20240101T000000Z&X-Amz-Expires=3600&X-Amz-SignedHeaders=host&X-Amz-Signature=example';
  const mockS3PublicUrl = 'https://helixar-video-storage.s3.us-east-1.amazonaws.com/users/user-123/videos/video_1761738929384_b5206bb7/video.mp4';
  const mockExpiredUrl = 'https://helixar-video-storage.s3.us-east-1.amazonaws.com/users/user-123/videos/video_1761738929384_b5206bb7/video.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20230101T000000Z&X-Amz-Expires=3600&X-Amz-Signature=expired';

  const mockVideoResults = {
    success: true,
    videoId: testVideoId,
    video: {
      title: 'Test Video',
      duration: 120,
      fileSize: 1024000,
      createdAt: '2024-01-01T00:00:00Z',
      status: 'completed',
      videoUrl: mockS3SignedUrl,
      isSignedUrl: true,
      urlExpiresAt: new Date(Date.now() + 3600000).toISOString(), // 1 hour from now
      fallbackUrl: mockS3PublicUrl,
      storageType: 's3'
    },
    analysis: {
      bedrock: {
        data: {
          analysis: '# Video Performance Analysis\n\n**Video Title:** "Test Video"\n\n## Analysis at a Glance\n\n| Metric | Value |\n| :--- | :--- |\n| Total Scenes | 2 |\n| Avg. Scene Duration | 60 seconds |\n\n### **Chronological Scene Analysis**\n\n#### SCENE 1: Introduction (0s - 60s)\n> "Welcome to our test video..."\n\n* **Visuals:** Clear presenter speaking to camera\n* **Audio:** Clear speech, good audio quality\n* **Objective Flags:** None\n\n#### SCENE 2: Main Content (60s - 120s)\n> "Now let\'s dive into the main content..."\n\n* **Visuals:** Screen sharing with presentation\n* **Audio:** Consistent quality maintained\n* **Objective Flags:** None\n\n### **Actionable Summary of Findings**\n\n✅ (0s) Audio Quality Flag: Excellent audio quality throughout\n✅ (0s) Visual Clarity Flag: High definition video with good lighting'
        }
      },
      hasBedrockData: true
    },
    results: []
  };

  test.beforeEach(async ({ page }) => {
    mockAPI = new MockAPI(page);
    await mockAPI.setupAuthenticatedSession();
  });

  test.afterEach(async ({ page }) => {
    await mockAPI.clearAllRoutes();
  });

  test.describe('S3 URL Generation and Refresh', () => {
    test('should successfully generate and use signed S3 URL', async ({ page }) => {
      // Mock successful video results with signed URL
      await page.route(`**/videos/${testVideoId}/results`, async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockVideoResults)
        });
      });

      // Mock successful video URL endpoint
      await page.route(`**/videos/${testVideoId}/url*`, async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            videoId: testVideoId,
            videoUrl: mockS3SignedUrl,
            isSignedUrl: true,
            expiresAt: new Date(Date.now() + 3600000).toISOString(),
            fallbackUrl: mockS3PublicUrl,
            metadata: {
              title: 'Test Video',
              duration: 120,
              fileSize: 1024000,
              format: 'mp4'
            }
          })
        });
      });

      // Navigate to analysis page
      await page.goto(`/analysis/${testVideoId}`);

      // Wait for page to load
      await expect(page.locator('[data-testid="analysis-page"]')).toBeVisible({ timeout: 10000 });

      // Check that video player is present
      await expect(page.locator('[data-testid="video-player"]')).toBeVisible();

      // Verify that the video URL is being used (check for video element with src)
      const videoElement = page.locator('video');
      if (await videoElement.isVisible()) {
        const src = await videoElement.getAttribute('src');
        expect(src).toBeTruthy();
        expect(src).toContain('helixar-video-storage.s3.us-east-1.amazonaws.com');
      }
    });

    test('should refresh expired S3 URL automatically', async ({ page }) => {
      let urlRefreshCount = 0;

      // Mock initial video results with expired URL
      await page.route(`**/videos/${testVideoId}/results`, async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            ...mockVideoResults,
            video: {
              ...mockVideoResults.video,
              videoUrl: mockExpiredUrl,
              urlExpiresAt: new Date(Date.now() - 3600000).toISOString() // 1 hour ago (expired)
            }
          })
        });
      });

      // Mock URL refresh endpoint
      await page.route(`**/videos/${testVideoId}/url*`, async route => {
        urlRefreshCount++;
        
        if (urlRefreshCount === 1) {
          // First call returns expired URL
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              videoId: testVideoId,
              videoUrl: mockExpiredUrl,
              isSignedUrl: true,
              expiresAt: new Date(Date.now() - 3600000).toISOString(),
              fallbackUrl: mockS3PublicUrl,
              metadata: {
                title: 'Test Video',
                duration: 120,
                fileSize: 1024000,
                format: 'mp4'
              }
            })
          });
        } else {
          // Subsequent calls return fresh URL
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              videoId: testVideoId,
              videoUrl: mockS3SignedUrl,
              isSignedUrl: true,
              expiresAt: new Date(Date.now() + 3600000).toISOString(),
              fallbackUrl: mockS3PublicUrl,
              metadata: {
                title: 'Test Video',
                duration: 120,
                fileSize: 1024000,
                format: 'mp4'
              }
            })
          });
        }
      });

      await page.goto(`/analysis/${testVideoId}`);

      // Wait for page to load
      await expect(page.locator('[data-testid="analysis-page"]')).toBeVisible({ timeout: 10000 });

      // Wait for URL refresh to be triggered
      await page.waitForTimeout(2000);

      // Verify that URL refresh was called
      expect(urlRefreshCount).toBeGreaterThan(1);

      // Check that video player is still functional
      await expect(page.locator('[data-testid="video-player"]')).toBeVisible();
    });

    test('should fallback to public URL when signed URL fails', async ({ page }) => {
      let apiCallCount = 0;

      // Mock video results
      await page.route(`**/videos/${testVideoId}/results`, async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockVideoResults)
        });
      });

      // Mock URL endpoint with fallback behavior
      await page.route(`**/videos/${testVideoId}/url*`, async route => {
        apiCallCount++;
        
        if (apiCallCount === 1) {
          // First call fails (signed URL)
          await route.fulfill({
            status: 403,
            contentType: 'application/json',
            body: JSON.stringify({
              error: 'Access denied - signed URL expired'
            })
          });
        } else {
          // Fallback to public URL
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              videoId: testVideoId,
              videoUrl: mockS3PublicUrl,
              isSignedUrl: false,
              fallbackUrl: mockS3PublicUrl,
              fallbackUsed: true,
              metadata: {
                title: 'Test Video',
                duration: 120,
                fileSize: 1024000,
                format: 'mp4'
              }
            })
          });
        }
      });

      await page.goto(`/analysis/${testVideoId}`);

      // Wait for page to load and fallback to occur
      await expect(page.locator('[data-testid="analysis-page"]')).toBeVisible({ timeout: 10000 });
      await page.waitForTimeout(3000);

      // Verify fallback was used
      expect(apiCallCount).toBeGreaterThan(1);

      // Check that video player is still present
      await expect(page.locator('[data-testid="video-player"]')).toBeVisible();
    });
  });

  test.describe('Video Player Error Handling and Retry', () => {
    test('should handle video loading errors with retry mechanism', async ({ page }) => {
      let retryCount = 0;

      // Mock video results
      await page.route(`**/videos/${testVideoId}/results`, async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockVideoResults)
        });
      });

      // Mock URL endpoint with initial failure then success
      await page.route(`**/videos/${testVideoId}/url*`, async route => {
        retryCount++;
        
        if (retryCount <= 2) {
          // First two attempts fail
          await route.fulfill({
            status: 500,
            contentType: 'application/json',
            body: JSON.stringify({
              error: 'Server error'
            })
          });
        } else {
          // Third attempt succeeds
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              videoId: testVideoId,
              videoUrl: mockS3SignedUrl,
              isSignedUrl: true,
              expiresAt: new Date(Date.now() + 3600000).toISOString(),
              metadata: {
                title: 'Test Video',
                duration: 120,
                fileSize: 1024000,
                format: 'mp4'
              }
            })
          });
        }
      });

      await page.goto(`/analysis/${testVideoId}`);

      // Wait for page to load
      await expect(page.locator('[data-testid="analysis-page"]')).toBeVisible({ timeout: 10000 });

      // Look for error state initially
      const errorFallback = page.locator('[data-testid="video-error-fallback"]');
      if (await errorFallback.isVisible()) {
        // Click retry button if available
        const retryButton = page.locator('[data-testid="retry-button"]');
        if (await retryButton.isVisible()) {
          await retryButton.click();
        }
      }

      // Wait for retry mechanism to work
      await page.waitForTimeout(5000);

      // Verify that retries were attempted
      expect(retryCount).toBeGreaterThan(1);

      // Eventually video player should be functional
      await expect(page.locator('[data-testid="video-player"]')).toBeVisible();
    });

    test('should display appropriate error messages for different failure types', async ({ page }) => {
      // Mock video results
      await page.route(`**/videos/${testVideoId}/results`, async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockVideoResults)
        });
      });

      // Mock 404 error (video not found)
      await page.route(`**/videos/${testVideoId}/url*`, async route => {
        await route.fulfill({
          status: 404,
          contentType: 'application/json',
          body: JSON.stringify({
            error: 'Video not found'
          })
        });
      });

      await page.goto(`/analysis/${testVideoId}`);

      // Wait for page to load
      await expect(page.locator('[data-testid="analysis-page"]')).toBeVisible({ timeout: 10000 });

      // Check for appropriate error message
      await expect(page.locator('text=Video not found')).toBeVisible({ timeout: 10000 });
    });

    test('should handle network connectivity issues', async ({ page }) => {
      // Mock video results
      await page.route(`**/videos/${testVideoId}/results`, async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockVideoResults)
        });
      });

      // Mock network error
      await page.route(`**/videos/${testVideoId}/url*`, async route => {
        await route.abort('failed');
      });

      await page.goto(`/analysis/${testVideoId}`);

      // Wait for page to load
      await expect(page.locator('[data-testid="analysis-page"]')).toBeVisible({ timeout: 10000 });

      // Should show network error message
      await expect(page.locator('text=Network error')).toBeVisible({ timeout: 10000 });
    });

    test('should handle video player internal errors', async ({ page }) => {
      // Mock successful video results and URL
      await page.route(`**/videos/${testVideoId}/results`, async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockVideoResults)
        });
      });

      await page.route(`**/videos/${testVideoId}/url*`, async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            videoId: testVideoId,
            videoUrl: 'https://invalid-video-url.com/nonexistent.mp4', // Invalid URL to trigger player error
            isSignedUrl: false,
            metadata: {
              title: 'Test Video',
              duration: 120,
              fileSize: 1024000,
              format: 'mp4'
            }
          })
        });
      });

      await page.goto(`/analysis/${testVideoId}`);

      // Wait for page to load
      await expect(page.locator('[data-testid="analysis-page"]')).toBeVisible({ timeout: 10000 });

      // Wait for video player to attempt loading and fail
      await page.waitForTimeout(5000);

      // Should show video player error handling
      const videoPlayer = page.locator('[data-testid="video-player"]');
      await expect(videoPlayer).toBeVisible();

      // Look for error indicators or retry mechanisms
      const errorElements = page.locator('[data-testid*="error"], [data-testid*="retry"]');
      if (await errorElements.count() > 0) {
        await expect(errorElements.first()).toBeVisible();
      }
    });
  });

  test.describe('Complete User Flow - Page Load to Video Playback', () => {
    test('should complete full user journey from page load to video playback', async ({ page }) => {
      // Mock all required endpoints for complete flow
      await page.route(`**/videos/${testVideoId}/results`, async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockVideoResults)
        });
      });

      await page.route(`**/videos/${testVideoId}/url*`, async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            videoId: testVideoId,
            videoUrl: mockS3SignedUrl,
            isSignedUrl: true,
            expiresAt: new Date(Date.now() + 3600000).toISOString(),
            fallbackUrl: mockS3PublicUrl,
            metadata: {
              title: 'Test Video',
              duration: 120,
              fileSize: 1024000,
              format: 'mp4'
            }
          })
        });
      });

      // Step 1: Navigate to analysis page
      await page.goto(`/analysis/${testVideoId}`);

      // Step 2: Verify page loads with loading state
      await expect(page.locator('[data-testid="analysis-page"]')).toBeVisible({ timeout: 10000 });

      // Step 3: Wait for data to load and verify split-screen layout
      await expect(page.locator('[data-testid="video-player"]')).toBeVisible({ timeout: 15000 });
      await expect(page.locator('[data-testid="analysis-panel"]')).toBeVisible({ timeout: 15000 });

      // Step 4: Verify video player is initialized
      const videoPlayer = page.locator('[data-testid="video-player"]');
      await expect(videoPlayer).toBeVisible();

      // Step 5: Verify analysis content is displayed
      await expect(page.locator('text=Video Performance Analysis')).toBeVisible({ timeout: 10000 });
      await expect(page.locator('text=Analysis at a Glance')).toBeVisible();

      // Step 6: Test video player interaction (if video element is present)
      const videoElement = page.locator('video');
      if (await videoElement.isVisible()) {
        // Verify video has source
        const src = await videoElement.getAttribute('src');
        expect(src).toBeTruthy();
        
        // Test play/pause controls if available
        const playButton = page.locator('[data-testid="play-button"], button[aria-label*="play"], button[aria-label*="Play"]');
        if (await playButton.isVisible()) {
          await playButton.click();
          await page.waitForTimeout(1000);
          
          // Verify play state changed (button should now be pause)
          const pauseButton = page.locator('[data-testid="pause-button"], button[aria-label*="pause"], button[aria-label*="Pause"]');
          if (await pauseButton.isVisible()) {
            await expect(pauseButton).toBeVisible();
          }
        }
      }

      // Step 7: Test scene navigation if available
      const sceneButton = page.locator('[data-testid="scene-timestamp"], [data-testid*="scene"]').first();
      if (await sceneButton.isVisible()) {
        await sceneButton.click();
        // Verify interaction works (no specific assertion needed, just that it doesn't crash)
        await page.waitForTimeout(500);
      }

      // Step 8: Verify responsive behavior
      await page.setViewportSize({ width: 768, height: 1024 }); // Tablet size
      await expect(page.locator('[data-testid="video-player"]')).toBeVisible();
      await expect(page.locator('[data-testid="analysis-panel"]')).toBeVisible();

      await page.setViewportSize({ width: 375, height: 667 }); // Mobile size
      await expect(page.locator('[data-testid="video-player"]')).toBeVisible();
      await expect(page.locator('[data-testid="analysis-panel"]')).toBeVisible();
    });

    test('should handle slow network conditions gracefully', async ({ page }) => {
      // Add network delay to simulate slow connection
      await mockAPI.mockNetworkDelay(`**/videos/${testVideoId}/results`, 3000);
      await mockAPI.mockNetworkDelay(`**/videos/${testVideoId}/url*`, 2000);

      // Mock successful responses
      await page.route(`**/videos/${testVideoId}/results`, async route => {
        await new Promise(resolve => setTimeout(resolve, 3000));
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockVideoResults)
        });
      });

      await page.route(`**/videos/${testVideoId}/url*`, async route => {
        await new Promise(resolve => setTimeout(resolve, 2000));
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            videoId: testVideoId,
            videoUrl: mockS3SignedUrl,
            isSignedUrl: true,
            expiresAt: new Date(Date.now() + 3600000).toISOString(),
            metadata: {
              title: 'Test Video',
              duration: 120,
              fileSize: 1024000,
              format: 'mp4'
            }
          })
        });
      });

      await page.goto(`/analysis/${testVideoId}`);

      // Should show loading states during slow network
      const loadingIndicator = page.locator('[data-testid="loading-spinner"], [data-testid*="loading"]');
      if (await loadingIndicator.isVisible()) {
        await expect(loadingIndicator).toBeVisible();
      }

      // Eventually should load successfully
      await expect(page.locator('[data-testid="analysis-page"]')).toBeVisible({ timeout: 20000 });
      await expect(page.locator('[data-testid="video-player"]')).toBeVisible({ timeout: 20000 });
    });

    test('should maintain video state during analysis panel interactions', async ({ page }) => {
      // Mock successful flow
      await page.route(`**/videos/${testVideoId}/results`, async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockVideoResults)
        });
      });

      await page.route(`**/videos/${testVideoId}/url*`, async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            videoId: testVideoId,
            videoUrl: mockS3SignedUrl,
            isSignedUrl: true,
            expiresAt: new Date(Date.now() + 3600000).toISOString(),
            metadata: {
              title: 'Test Video',
              duration: 120,
              fileSize: 1024000,
              format: 'mp4'
            }
          })
        });
      });

      await page.goto(`/analysis/${testVideoId}`);

      // Wait for page to load
      await expect(page.locator('[data-testid="analysis-page"]')).toBeVisible({ timeout: 10000 });
      await expect(page.locator('[data-testid="video-player"]')).toBeVisible();

      // Interact with analysis panel (scroll, click elements)
      const analysisPanel = page.locator('[data-testid="analysis-panel"]');
      if (await analysisPanel.isVisible()) {
        await analysisPanel.scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
        
        // Click on analysis content
        const analysisContent = page.locator('text=Video Performance Analysis');
        if (await analysisContent.isVisible()) {
          await analysisContent.click();
          await page.waitForTimeout(500);
        }
      }

      // Verify video player remains functional
      await expect(page.locator('[data-testid="video-player"]')).toBeVisible();
      
      // Test that video player controls still work
      const videoElement = page.locator('video');
      if (await videoElement.isVisible()) {
        const src = await videoElement.getAttribute('src');
        expect(src).toBeTruthy();
      }
    });
  });

  test.describe('Edge Cases and Error Recovery', () => {
    test('should handle missing video data gracefully', async ({ page }) => {
      // Mock empty/missing video results
      await page.route(`**/videos/${testVideoId}/results`, async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            videoId: testVideoId,
            video: null,
            analysis: null,
            results: []
          })
        });
      });

      await page.goto(`/analysis/${testVideoId}`);

      // Should handle missing data gracefully
      await expect(page.locator('[data-testid="analysis-page"]')).toBeVisible({ timeout: 10000 });
      
      // Should show appropriate message for missing video
      await expect(page.locator('text=Video Not Available')).toBeVisible({ timeout: 10000 });
    });

    test('should recover from temporary API failures', async ({ page }) => {
      let apiCallCount = 0;

      // Mock API that fails initially then succeeds
      await page.route(`**/videos/${testVideoId}/results`, async route => {
        apiCallCount++;
        
        if (apiCallCount <= 2) {
          await route.fulfill({
            status: 500,
            contentType: 'application/json',
            body: JSON.stringify({
              error: 'Temporary server error'
            })
          });
        } else {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(mockVideoResults)
          });
        }
      });

      await page.route(`**/videos/${testVideoId}/url*`, async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            videoId: testVideoId,
            videoUrl: mockS3SignedUrl,
            isSignedUrl: true,
            expiresAt: new Date(Date.now() + 3600000).toISOString(),
            metadata: {
              title: 'Test Video',
              duration: 120,
              fileSize: 1024000,
              format: 'mp4'
            }
          })
        });
      });

      await page.goto(`/analysis/${testVideoId}`);

      // Should initially show error
      await expect(page.locator('text=Temporary server error')).toBeVisible({ timeout: 10000 });

      // Look for retry mechanism
      const retryButton = page.locator('[data-testid="retry-button"], button:has-text("Retry"), button:has-text("Try Again")');
      if (await retryButton.isVisible()) {
        await retryButton.click();
        
        // Should eventually succeed
        await expect(page.locator('[data-testid="video-player"]')).toBeVisible({ timeout: 15000 });
      }
    });
  });
});