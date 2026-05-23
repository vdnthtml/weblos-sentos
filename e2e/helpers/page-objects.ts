import { Page, Locator, expect } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) {}

  get googleSignInButton(): Locator {
    return this.page.locator('[data-testid="google-signin-button"]');
  }

  async goto() {
    await this.page.goto('/');
  }

  async signInWithGoogle() {
    await this.googleSignInButton.click();
  }

  async expectToBeVisible() {
    await expect(this.googleSignInButton).toBeVisible();
    await expect(this.page.locator('text=Sign in with Google')).toBeVisible();
  }
}

export class DashboardPage {
  constructor(private page: Page) {}

  get fileDropZone(): Locator {
    return this.page.locator('[data-testid="file-drop-zone"]');
  }

  get fileInput(): Locator {
    return this.page.locator('input[type="file"]');
  }

  get uploadProgress(): Locator {
    return this.page.locator('[data-testid="upload-progress"]');
  }

  get userProfile(): Locator {
    return this.page.locator('[data-testid="user-profile"]');
  }

  get videoHistory(): Locator {
    return this.page.locator('[data-testid="video-history"]');
  }

  get userStats(): Locator {
    return this.page.locator('[data-testid="user-stats"]');
  }

  async goto() {
    await this.page.goto('/dashboard');
  }

  async uploadFile(fileName: string, mimeType: string, buffer: Buffer) {
    await this.fileInput.setInputFiles({
      name: fileName,
      mimeType,
      buffer
    });
  }

  async expectToBeLoaded() {
    await expect(this.fileDropZone).toBeVisible();
    await expect(this.userProfile).toBeVisible();
  }

  async expectUploadProgress() {
    await expect(this.uploadProgress).toBeVisible({ timeout: 10000 });
  }

  async clickVideoInHistory(videoId: string) {
    await this.page.locator(`[data-testid="video-item-${videoId}"]`).click();
  }

  async expectVideoInHistory(title: string) {
    await expect(this.page.locator(`text=${title}`)).toBeVisible();
  }
}

export class AnalysisPage {
  constructor(private page: Page) {}

  get videoPlayer(): Locator {
    return this.page.locator('[data-testid="video-player"]');
  }

  get analysisPanel(): Locator {
    return this.page.locator('[data-testid="analysis-panel"]');
  }

  get loadingSpinner(): Locator {
    return this.page.locator('[data-testid="loading-spinner"]');
  }

  get sceneItems(): Locator {
    return this.page.locator('[data-testid^="scene-item-"]');
  }

  get sceneTimestamps(): Locator {
    return this.page.locator('[data-testid="scene-timestamp"]');
  }

  async goto(videoId: string) {
    await this.page.goto(`/analysis/${videoId}`);
  }

  async expectSplitScreenLayout() {
    await expect(this.videoPlayer).toBeVisible();
    await expect(this.analysisPanel).toBeVisible();
  }

  async expectAnalysisContent(content: string) {
    await expect(this.page.locator(`text=${content}`)).toBeVisible();
  }

  async clickSceneTimestamp(index: number = 0) {
    await this.sceneTimestamps.nth(index).click();
  }

  async expectLoadingState() {
    await expect(this.loadingSpinner).toBeVisible();
  }

  async expectErrorMessage(message: string) {
    await expect(this.page.locator(`text=${message}`)).toBeVisible({ timeout: 10000 });
  }
}

export class NavigationHelper {
  constructor(private page: Page) {}

  async goToDashboard() {
    const dashboardLink = this.page.locator('[data-testid="dashboard-link"]');
    if (await dashboardLink.isVisible()) {
      await dashboardLink.click();
    } else {
      await this.page.goto('/dashboard');
    }
  }

  async goToSettings() {
    const settingsLink = this.page.locator('[data-testid="settings-link"]');
    if (await settingsLink.isVisible()) {
      await settingsLink.click();
    } else {
      await this.page.goto('/dashboard/settings');
    }
  }

  async goToHistory() {
    const historyLink = this.page.locator('[data-testid="history-link"]');
    if (await historyLink.isVisible()) {
      await historyLink.click();
    } else {
      await this.page.goto('/dashboard/history');
    }
  }

  async logout() {
    const userMenu = this.page.locator('[data-testid="user-menu"]');
    if (await userMenu.isVisible()) {
      await userMenu.click();
      const logoutButton = this.page.locator('[data-testid="logout-button"]');
      if (await logoutButton.isVisible()) {
        await logoutButton.click();
      }
    }
  }

  async expectCurrentUrl(url: string) {
    await expect(this.page).toHaveURL(url);
  }

  async expectCurrentUrlPattern(pattern: RegExp) {
    await expect(this.page).toHaveURL(pattern);
  }
}

export class ErrorHelper {
  constructor(private page: Page) {}

  async expectErrorMessage(message: string, timeout: number = 10000) {
    await expect(this.page.locator(`text=${message}`)).toBeVisible({ timeout });
  }

  async expectToastNotification(message: string) {
    await expect(this.page.locator('[data-testid="toast"]').filter({ hasText: message })).toBeVisible();
  }

  async expectErrorBoundary() {
    await expect(this.page.locator('[data-testid="error-boundary"]')).toBeVisible();
  }

  async clickRetryButton() {
    await this.page.locator('[data-testid="retry-button"]').click();
  }

  async dismissError() {
    const dismissButton = this.page.locator('[data-testid="dismiss-error"]');
    if (await dismissButton.isVisible()) {
      await dismissButton.click();
    }
  }
}

export class PerformanceHelper {
  constructor(private page: Page) {}

  async measurePageLoadTime(url: string): Promise<number> {
    const startTime = Date.now();
    await this.page.goto(url);
    await this.page.waitForLoadState('networkidle');
    return Date.now() - startTime;
  }

  async measureInteractionTime(action: () => Promise<void>): Promise<number> {
    const startTime = Date.now();
    await action();
    return Date.now() - startTime;
  }

  async expectLoadTimeUnder(maxTime: number, actualTime: number) {
    expect(actualTime).toBeLessThan(maxTime);
  }

  async checkMemoryUsage() {
    // This would require additional setup for memory monitoring
    // For now, we'll just verify the page is responsive
    await expect(this.page.locator('body')).toBeVisible();
  }
}