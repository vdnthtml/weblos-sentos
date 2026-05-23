import { test, expect, devices } from '@playwright/test';
import { MockAPI } from './helpers/mock-api';
import { LoginPage, DashboardPage, AnalysisPage } from './helpers/page-objects';

test.describe('Cross-Browser Compatibility', () => {
  let mockAPI: MockAPI;
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;
  let analysisPage: AnalysisPage;

  test.beforeEach(async ({ page }) => {
    mockAPI = new MockAPI(page);
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    analysisPage = new AnalysisPage(page);
  });

  test('should work consistently across Chromium, Firefox, and WebKit', async ({ page, browserName }) => {
    await mockAPI.setupAuthenticatedSession();
    
    // Test login page
    await loginPage.goto();
    await loginPage.expectToBeVisible();
    
    // Test dashboard
    await dashboardPage.goto();
    await dashboardPage.expectToBeLoaded();
    
    // Verify core functionality works in all browsers
    await expect(dashboardPage.fileDropZone).toBeVisible();
    await expect(dashboardPage.userProfile).toBeVisible();
    
    console.log(`✓ Basic functionality verified in ${browserName}`);
  });

  test('should handle file uploads across browsers', async ({ page, browserName }) => {
    await mockAPI.setupCompleteVideoWorkflow();
    await dashboardPage.goto();
    
    // Test file upload
    const buffer = Buffer.from('mock video content');
    await dashboardPage.uploadFile('test-video.mp4', 'video/mp4', buffer);
    
    // Should work consistently across browsers
    await dashboardPage.expectUploadProgress();
    
    console.log(`✓ File upload verified in ${browserName}`);
  });

  test('should display analysis page correctly across browsers', async ({ page, browserName }) => {
    await mockAPI.setupCompleteVideoWorkflow();
    await analysisPage.goto('test-video-123');
    
    // Verify split-screen layout works in all browsers
    await analysisPage.expectSplitScreenLayout();
    await analysisPage.expectAnalysisContent('Opening Scene');
    
    console.log(`✓ Analysis page verified in ${browserName}`);
  });

  test('should handle responsive design on mobile browsers', async ({ page, browserName }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    await mockAPI.setupAuthenticatedSession();
    await dashboardPage.goto();
    
    // Should be responsive on mobile
    await expect(dashboardPage.fileDropZone).toBeVisible();
    await expect(dashboardPage.userProfile).toBeVisible();
    
    // Test touch interactions (if supported)
    await dashboardPage.fileDropZone.tap();
    
    console.log(`✓ Mobile responsiveness verified in ${browserName}`);
  });

  test('should handle JavaScript features consistently', async ({ page, browserName }) => {
    await mockAPI.setupAuthenticatedSession();
    await dashboardPage.goto();
    
    // Test modern JavaScript features
    const jsResult = await page.evaluate(() => {
      // Test async/await, arrow functions, destructuring
      const testModernJS = async () => {
        const obj = { a: 1, b: 2 };
        const { a, b } = obj;
        return a + b;
      };
      
      return testModernJS();
    });
    
    expect(jsResult).toBe(3);
    
    // Test localStorage/sessionStorage
    await page.evaluate(() => {
      localStorage.setItem('test', 'value');
      sessionStorage.setItem('test', 'value');
    });
    
    const localStorageValue = await page.evaluate(() => localStorage.getItem('test'));
    const sessionStorageValue = await page.evaluate(() => sessionStorage.getItem('test'));
    
    expect(localStorageValue).toBe('value');
    expect(sessionStorageValue).toBe('value');
    
    console.log(`✓ JavaScript features verified in ${browserName}`);
  });

  test('should handle CSS features consistently', async ({ page, browserName }) => {
    await mockAPI.setupAuthenticatedSession();
    await dashboardPage.goto();
    
    // Test CSS Grid/Flexbox support
    const cssSupport = await page.evaluate(() => {
      const testElement = document.createElement('div');
      testElement.style.display = 'grid';
      document.body.appendChild(testElement);
      
      const computedStyle = window.getComputedStyle(testElement);
      const supportsGrid = computedStyle.display === 'grid';
      
      testElement.style.display = 'flex';
      const supportsFlex = window.getComputedStyle(testElement).display === 'flex';
      
      document.body.removeChild(testElement);
      
      return { supportsGrid, supportsFlex };
    });
    
    expect(cssSupport.supportsGrid).toBe(true);
    expect(cssSupport.supportsFlex).toBe(true);
    
    console.log(`✓ CSS features verified in ${browserName}`);
  });

  test('should handle WebSocket connections across browsers', async ({ page, browserName }) => {
    await mockAPI.setupCompleteVideoWorkflow();
    await dashboardPage.goto();
    
    // Test WebSocket support
    const webSocketSupport = await page.evaluate(() => {
      return typeof WebSocket !== 'undefined';
    });
    
    expect(webSocketSupport).toBe(true);
    
    // Upload a file to test real-time updates
    const buffer = Buffer.from('mock video content');
    await dashboardPage.uploadFile('test-video.mp4', 'video/mp4', buffer);
    
    // Should handle WebSocket updates
    await dashboardPage.expectUploadProgress();
    
    console.log(`✓ WebSocket support verified in ${browserName}`);
  });

  test('should handle media playback across browsers', async ({ page, browserName }) => {
    await mockAPI.setupCompleteVideoWorkflow();
    await analysisPage.goto('test-video-123');
    
    // Test video element support
    const videoSupport = await page.evaluate(() => {
      const video = document.createElement('video');
      return {
        canPlayMP4: video.canPlayType('video/mp4') !== '',
        canPlayWebM: video.canPlayType('video/webm') !== '',
        supportsControls: 'controls' in video
      };
    });
    
    expect(videoSupport.supportsControls).toBe(true);
    
    // At least one format should be supported
    expect(videoSupport.canPlayMP4 || videoSupport.canPlayWebM).toBe(true);
    
    console.log(`✓ Media playback verified in ${browserName}`);
  });
});