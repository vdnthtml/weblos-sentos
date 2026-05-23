import { FullConfig } from '@playwright/test';

async function globalTeardown(config: FullConfig) {
  console.log('🧹 Starting E2E test teardown...');
  
  // Clean up any test artifacts
  // This could include clearing test databases, removing test files, etc.
  
  console.log('✅ E2E test teardown complete');
}

export default globalTeardown;