import { Page } from '@playwright/test';
import { mockApiResponses, mockUser, mockVideoHistory, mockProcessingStatuses } from './test-data';

export class MockAPI {
  constructor(private page: Page) {}

  async mockAuthentication(success: boolean = true) {
    if (success) {
      await this.page.route('**/auth/google', async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockApiResponses.authSuccess)
        });
      });

      await this.page.route('**/auth/me', async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ user: mockUser })
        });
      });
    } else {
      await this.page.route('**/auth/google', async route => {
        await route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify(mockApiResponses.authFailure)
        });
      });
    }
  }

  async mockVideoHistory(videos = mockVideoHistory) {
    await this.page.route('**/videos/history*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          videos,
          hasMore: false
        })
      });
    });
  }

  async mockVideoUpload(success: boolean = true, videoId: string = 'test-video-123') {
    if (success) {
      await this.page.route('**/videos/upload', async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            videoId,
            uploadUrl: 'https://test-s3-url.com'
          })
        });
      });
    } else {
      await this.page.route('**/videos/upload', async route => {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify(mockApiResponses.uploadFailure)
        });
      });
    }
  }

  async mockProcessingStatus(videoId: string, statusSequence: string[] = ['uploading', 'stepFunction', 'completed']) {
    let callCount = 0;
    
    await this.page.route(`**/videos/${videoId}/status`, async route => {
      const statusKey = statusSequence[Math.min(callCount, statusSequence.length - 1)] as keyof typeof mockProcessingStatuses;
      const status = mockProcessingStatuses[statusKey];
      callCount++;
      
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(status)
      });
    });
  }

  async mockAnalysisData(videoId: string, success: boolean = true, analysisData?: any) {
    if (success) {
      await this.page.route(`**/videos/${videoId}/analysis`, async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(analysisData || mockApiResponses.analysisSuccess)
        });
      });
    } else {
      await this.page.route(`**/videos/${videoId}/analysis`, async route => {
        await route.fulfill({
          status: 404,
          contentType: 'application/json',
          body: JSON.stringify(mockApiResponses.analysisNotFound)
        });
      });
    }
  }

  async mockUserStats(stats = { totalVideos: 3, totalAnalyses: 2, totalDuration: 210 }) {
    await this.page.route('**/users/stats', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(stats)
      });
    });
  }

  async mockNetworkDelay(endpoint: string, delay: number) {
    await this.page.route(endpoint, async route => {
      await new Promise(resolve => setTimeout(resolve, delay));
      await route.continue();
    });
  }

  async mockNetworkError(endpoint: string, statusCode: number = 500) {
    await this.page.route(endpoint, async route => {
      await route.fulfill({
        status: statusCode,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Network error',
          code: 'NETWORK_ERROR'
        })
      });
    });
  }

  async setupAuthenticatedSession() {
    await this.mockAuthentication(true);
    await this.mockVideoHistory();
    await this.mockUserStats();
  }

  async setupCompleteVideoWorkflow(videoId: string = 'test-video-123') {
    await this.setupAuthenticatedSession();
    await this.mockVideoUpload(true, videoId);
    await this.mockProcessingStatus(videoId);
    await this.mockAnalysisData(videoId, true);
  }

  async clearAllRoutes() {
    await this.page.unrouteAll();
  }
}