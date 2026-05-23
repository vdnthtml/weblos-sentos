# End-to-End Tests

This directory contains comprehensive end-to-end tests for the Helixar video analysis application using Playwright.

## Test Structure

### Core Test Files
- `auth.spec.ts` - Authentication flow tests
- `video-upload.spec.ts` - Video upload functionality tests
- `analysis-page.spec.ts` - Analysis page and results display tests
- `dashboard.spec.ts` - Dashboard functionality tests
- `complete-user-journey.spec.ts` - Full user workflow tests

### Advanced Test Files
- `performance.spec.ts` - Performance and load time tests
- `cross-browser.spec.ts` - Cross-browser compatibility tests
- `error-handling.spec.ts` - Error scenarios and edge cases

### Helper Files
- `helpers/test-data.ts` - Mock data generators and test fixtures
- `helpers/mock-api.ts` - API mocking utilities
- `helpers/page-objects.ts` - Page object models for reusable interactions

## Running Tests

### Prerequisites
1. Ensure the development server is running: `npm run dev`
2. Install Playwright browsers: `npx playwright install`

### Test Commands

```bash
# Run all E2E tests
npm run test:e2e

# Run tests with UI mode (interactive)
npm run test:e2e:ui

# Run tests in headed mode (see browser)
npm run test:e2e:headed

# Debug tests step by step
npm run test:e2e:debug

# View test report
npm run test:e2e:report

# Run specific test file
npx playwright test auth.spec.ts

# Run tests on specific browser
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

## Test Coverage

### Authentication Tests
- ✅ Login page display
- ✅ Google OAuth flow initiation
- ✅ Protected route redirection
- ✅ Authentication state management
- ✅ Logout functionality

### Video Upload Tests
- ✅ File drop zone functionality
- ✅ File type validation
- ✅ Upload progress tracking
- ✅ Error handling for failed uploads
- ✅ Navigation to analysis after completion

### Analysis Page Tests
- ✅ Split-screen layout
- ✅ Video player functionality
- ✅ Analysis results display
- ✅ Scene navigation
- ✅ Loading states
- ✅ Error handling

### Dashboard Tests
- ✅ User profile display
- ✅ Video history listing
- ✅ Upload interface
- ✅ Status indicators
- ✅ Navigation between pages
- ✅ Responsive design

### Performance Tests
- ✅ Page load times
- ✅ Large dataset handling
- ✅ Upload performance
- ✅ Mobile responsiveness
- ✅ Network delay handling

### Cross-Browser Tests
- ✅ Chromium compatibility
- ✅ Firefox compatibility
- ✅ WebKit compatibility
- ✅ Mobile browser support
- ✅ JavaScript feature support
- ✅ CSS feature support

### Error Handling Tests
- ✅ Authentication failures
- ✅ Network errors
- ✅ Upload failures
- ✅ Invalid file types
- ✅ Analysis loading failures
- ✅ Session expiration
- ✅ Offline scenarios

## Configuration

The tests are configured in `playwright.config.ts` with:
- Multiple browser projects (Chromium, Firefox, WebKit)
- Mobile device testing (Pixel 5, iPhone 1