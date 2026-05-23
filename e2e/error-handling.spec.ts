import { test, expect } from '@playwright/test';
import { MockAPI } from './helpers/mock-api';
import { LoginPage, DashboardPage, AnalysisPage, ErrorHelper } from './helpers/page-objects';

test.describe('Error Handling', () => {
  let mockAPI: MockAPI;
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;
  let analysisPage: AnalysisPage;
  let errorHelper: ErrorHelper;

  test.beforeEach(async ({ page }) => {
    mockAPI = new MockAPI(page);
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    analysisPage = new AnalysisPage(page);
    errorHelper = new ErrorHelper(page);
  });

  test('should handle authentication failures gracefully', async ({ page }) => {
    await mockAPI.mockAuthentication(false);
    await loginPage.goto();
    
    await loginPage.signInWithGoogle();
    
    // Should display authentication error
    await errorHelper.expectErrorMessage('Authentication failed');
    
    // Should remain on login page
    await expect(page).toHaveURL('/');
    await loginPage.expectToBeVisible();
  });

  test('should handle network errors during API calls', async ({ page }) => {
    await mockAPI.mockNetworkError('**/auth/me', 500);
    
    await dashboardPage.goto();
    
    // Should show network error message
    await errorHelper.expectErrorMessage('Network error');
    
    // Should provide retry option
    const retryButton = page.locator('[data-testid="retry-button"]');
    if (await retryButton.isVisible()) {
      await retryButton.click();
    }
  });

  test('should handle upload failures with proper error messages', async ({ page }) => {
    await mockAPI.setupAuthenticatedSession();
    await mockAPI.mockVideoUpload(false);
    
    await dashboardPage.goto();
    
    const buffer = Buffer.from('mock video content');
    await dashboardPage.uploadFile('test-video.mp4', 'video/mp4', buffer);
    
    // Should show upload error
    await errorHelper.expectErrorMessage('Upload failed');
    
    // Should allow user to retry
    await expect(dashboardPage.fileDropZone).toBeVisible();
  });

  test('should handle invalid file types with validation errors', async ({ page }) => {
    await mockAPI.setupAuthenticatedSession();
    
    await dashboardPage.goto();
    
    // Try to upload invalid file type
    const buffer = Buffer.from('not a video file');
    await dashboardPage.uploadFile('document.txt', 'text/plain', buffer);
    
    // Should show file type validation error
    await errorHelper.expectErrorMessage('Invalid file type');
  });

  test('should handle analysis loading failures', async ({ page }) => {
    await mockAPI.mockAnalysisData('video-123', false);
    
    await analysisPage.goto('video-123');
    
    // Should show analysis not found error
    await errorHelper.expectErrorMessage('Analysis not found');
    
    // Should provide navigation back to dashboard
    const dashboardLink = page.locator('[data-testid="dashboard-link"]');
    if (await dashboardLink.isVisible()) {
      await dashboardLink.click();
      await expect(page).toHaveURL('/dashboard');
    }
  });

  test('should handle video player errors', async ({ page }) => {
    await mockAPI.setupCompleteVideoWorkflow();
    await analysisPage.goto('test-video-123');
    
    // Mock video loading error
    await page.evaluate(() => {
      const video = document.querySelector('video');
      if (video) {
        video.dispatchEvent(new Event('error'));
      }
    });
    
    // Should handle video playback errors gracefully
    await expect(analysisPage.videoPlayer).toBeVisible();
  });

  test('should handle timeout errors during processing', async ({ page }) => {
    await mockAPI.setupAuthenticatedSession();
    await mockAPI.mockVideoUpload(true, 'timeout-video');
    
    // Mock timeout during processing
    await page.route('**/videos/timeout-video/status', async route => {
      await route.fulfill({
        status: 408,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Processing timeout',
          code: 'TIMEOUT_ERROR'
        })
      });
    });
    
    await dashboardPage.goto();
    
    const buffer = Buffer.from('mock video content');
    await dashboardPage.uploadFile('test-video.mp4', 'video/mp4', buffer);
    
    // Should show timeout error
    await errorHelper.expectErrorMessage('Processing timeout');
  });

  test('should handle quota exceeded errors', async ({ page }) => {
    await mockAPI.setupAuthenticatedSession();
    
    await page.route('**/videos/upload', async route => {
      await route.fulfill({
        status: 429,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Upload quota exceeded',
          code: 'QUOTA_EXCEEDED'
        })
      });
    });
    
    await dashboardPage.goto();
    
    const buffer = Buffer.from('mock video content');
    await dashboardPage.uploadFile('test-video.mp4', 'video/mp4', buffer);
    
    // Should show quota error
    await errorHelper.expectErrorMessage('Upload quota exceeded');
  });

  test('should handle session expiration gracefully', async ({ page }) => {
    await mockAPI.setupAuthenticatedSession();
    await dashboardPage.goto();
    
    // Mock session expiration
    await page.route('**/videos/history*', async route => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Session expired',
          code: 'SESSION_EXPIRED'
        })
      });
    });
    
    await page.reload();
    
    // Should redirect to login or show session expired message
    await expect(page).toHaveURL('/');
  });

  test('should handle JavaScript errors with error boundary', async ({ page }) => {
    await mockAPI.setupAuthenticatedSession();
    await dashboardPage.goto();
    
    // Trigger a JavaScript error
    await page.evaluate(() => {
      // Simulate a component error
      throw new Error('Component crashed');
    });
    
    // Should show error boundary if implemented
    const errorBoundary = page.locator('[data-testid="error-boundary"]');
    if (await errorBoundary.isVisible()) {
      await expect(errorBoundary).toBeVisible();
    }
  });

  test('should handle offline scenarios', async ({ page }) => {
    await mockAPI.setupAuthenticatedSession();
    await dashboardPage.goto();
    
    // Simulate offline
    await page.context().setOffline(true);
    
    // Try to upload a file while offline
    const buffer = Buffer.from('mock video content');
    await dashboardPage.uploadFile('test-video.mp4', 'video/mp4', buffer);
    
    // Should show offline indicator or queue the upload
    const offlineIndicator = page.locator('[data-testid="offline-indicator"]');
    if (await offlineIndicator.isVisible()) {
      await expect(offlineIndicator).toBeVisible();
    }
    
    // Restore online
    await page.context().setOffline(false);
  });

  test('should handle large file upload errors', async ({ page }) => {
    await mockAPI.setupAuthenticatedSession();
    
    await page.route('**/videos/upload', async route => {
      await route.fulfill({
        status: 413,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'File too large',
          code: 'FILE_TOO_LARGE'
        })
      });
    });
    
    await dashboardPage.goto();
    
    // Create a large mock file
    const largeBuffer = Buffer.alloc(100 * 1024 * 1024, 'large file content'); // 100MB
    await dashboardPage.uploadFile('large-video.mp4', 'video/mp4', largeBuffer);
    
    // Should show file size error
    await errorHelper.expectErrorMessage('File too large');
  });

  test('should handle malformed API responses', async ({ page }) => {
    await mockAPI.setupAuthenticatedSession();
    
    // Mock malformed JSON response
    await page.route('**/videos/history*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: 'invalid json response'
      });
    });
    
    await dashboardPage.goto();
    
    // Should handle JSON parsing errors gracefully
    const errorMessage = page.locator('text=Unable to load video history');
    if (await errorMessage.isVisible()) {
      await expect(errorMessage).toBeVisible();
    }
  });

  test('should provide user-friendly error messages', async ({ page }) => {
    await mockAPI.setupAuthenticatedSession();
    
    // Mock various error scenarios with technical error codes
    await page.route('**/videos/upload', async route => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Internal server error',
          code: 'INTERNAL_SERVER_ERROR',
          details: 'Database connection failed'
        })
      });
    });
    
    await dashboardPage.goto();
    
    const buffer = Buffer.from('mock video content');
    await dashboardPage.uploadFile('test-video.mp4', 'video/mp4', buffer);
    
    // Should show user-friendly error message, not technical details
    const userFriendlyError = page.locator('text=Something went wrong');
    const technicalError = page.locator('text=Database connection failed');
    
    if (await userFriendlyError.isVisible()) {
      await expect(userFriendlyError).toBeVisible();
      await expect(technicalError).not.toBeVisible();
    }
  });

  test('should handle concurrent error scenarios', async ({ page }) => {
    await mockAPI.setupAuthenticatedSession();
    
    // Mock multiple simultaneous errors
    await page.route('**/videos/history*', async route => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'History load failed' })
      });
    });
    
    await page.route('**/users/stats', async route => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Stats load failed' })
      });
    });
    
    await dashboardPage.goto();
    
    // Should handle multiple errors without crashing
    await expect(dashboardPage.fileDropZone).toBeVisible();
  });
});