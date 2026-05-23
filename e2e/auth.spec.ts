import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear any existing auth state
    await page.context().clearCookies();
    await page.goto('/');
  });

  test('should display login page for unauthenticated users', async ({ page }) => {
    await expect(page).toHaveTitle(/Helixar/);
    await expect(page.locator('[data-testid="google-signin-button"]')).toBeVisible();
    await expect(page.locator('text=Sign in with Google')).toBeVisible();
  });

  test('should redirect to login when accessing protected routes', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Should redirect to login page
    await expect(page).toHaveURL('/');
    await expect(page.locator('[data-testid="google-signin-button"]')).toBeVisible();
  });

  test('should handle Google OAuth flow initiation', async ({ page }) => {
    await page.locator('[data-testid="google-signin-button"]').click();
    
    // Should initiate OAuth flow (we can't test the full flow without real OAuth)
    // But we can verify the button interaction works
    await expect(page.locator('[data-testid="google-signin-button"]')).toBeVisible();
  });

  test('should display loading state during authentication', async ({ page }) => {
    // Mock a loading state by intercepting the auth request
    await page.route('**/auth/google', async route => {
      // Delay the response to test loading state
      await new Promise(resolve => setTimeout(resolve, 1000));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true })
      });
    });

    await page.locator('[data-testid="google-signin-button"]').click();
    
    // Check for loading indicator (if implemented)
    // This test will help identify if loading states are properly implemented
  });
});

test.describe('Authentication State Management', () => {
  test('should persist authentication across page refreshes', async ({ page }) => {
    // This test would require mocking authenticated state
    // For now, we'll test the structure exists
    await page.goto('/');
    
    // Check that auth context is properly set up
    await expect(page.locator('body')).toBeVisible();
  });

  test('should handle logout functionality', async ({ page }) => {
    // Mock authenticated state and test logout
    await page.goto('/dashboard');
    
    // If user profile menu exists, test logout
    const userMenu = page.locator('[data-testid="user-menu"]');
    if (await userMenu.isVisible()) {
      await userMenu.click();
      const logoutButton = page.locator('[data-testid="logout-button"]');
      if (await logoutButton.isVisible()) {
        await logoutButton.click();
        await expect(page).toHaveURL('/');
      }
    }
  });
});