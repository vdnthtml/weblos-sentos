import { chromium, FullConfig } from '@playwright/test';

async function globalSetup(config: FullConfig) {
  console.log('🚀 Starting E2E test setup...');
  
  // Verify that the development server is running
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  try {
    // Try to connect to the dev server
    await page.goto('http://localhost:3000', { timeout: 30000 });
    console.log('✅ Development server is running');
  } catch (error) {
    console.error('❌ Development server is not running. Please start it with "npm run dev"');
    throw new Error('Development server not available');
  } finally {
    await browser.close();
  }
  
  console.log('✅ E2E test setup complete');
}

export default globalSetup;