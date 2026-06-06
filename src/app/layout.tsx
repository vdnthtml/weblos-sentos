import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import { ConditionalLayout } from '@/components/layout/ConditionalLayout';
import { AuthProvider } from '@/contexts/AuthContext';
import { AppInitializer } from '@/components/layout/AppInitializer';
import { AppErrorBoundary } from '@/components/ui/ErrorBoundary';
import { OfflineIndicator, OfflineQueueStatus } from '@/components/ui/OfflineIndicator';
import { ToastProvider } from '@/components/ui/ToastProvider';
import { initializeMonitoring } from '@/lib/monitoring';
import { PerformanceProvider } from '@/components/ui/PerformanceProvider';
import { KeyboardNavigation } from '@/components/ui/KeyboardNavigation';
import { DodoProvider } from '@/components/providers/DodoProvider';

// Google Analytics Measurement ID
const GA_MEASUREMENT_ID = 'G-1G3MB3PH3Q';

export const metadata: Metadata = {
  title: 'Helixar - LinkedIn and X Distribution Workflows',
  description: 'Helixar keeps LinkedIn and X active for teams with coordinated posts, replies, reposts, approvals, campaigns, and reporting.',
  keywords: ['LinkedIn distribution', 'X distribution', 'campaign workflows', 'approval workflows', 'social media reporting', 'Helixar'],
  authors: [{ name: 'Helixar' }],
  creator: 'Helixar',
  publisher: 'Helixar',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://www.helixar.pro',
    siteName: 'Helixar',
    title: 'Helixar - LinkedIn and X Distribution Workflows',
    description: 'Coordinated posts, replies, reposts, approvals, campaigns, and reporting for LinkedIn and X.',
    images: [
      {
        url: 'https://www.helixar.pro/logo.png',
        width: 1200,
        height: 630,
        alt: 'Helixar - LinkedIn and X Distribution',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Helixar - LinkedIn and X Distribution Workflows',
    description: 'Coordinated posts, replies, reposts, approvals, campaigns, and reporting for LinkedIn and X.',
    images: ['https://helixar.pro/logo.png'],
  },
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
  metadataBase: new URL('https://www.helixar.pro'),
  alternates: {
    canonical: 'https://www.helixar.pro',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Initialize comprehensive monitoring
  if (typeof window !== 'undefined') {
    initializeMonitoring({
      enableErrorTracking: true,
      enablePerformanceMonitoring: true,
      enableUserAnalytics: true,
      environment: process.env.NODE_ENV === 'production' ? 'production' : 'development',
    });
  }

  return (
    <html lang="en">
      <head>
        {/* Google Analytics */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}', {
              page_path: window.location.pathname,
            });
          `}
        </Script>
        
        {/* Performance optimizations */}
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />
        <link rel="dns-prefetch" href="//fonts.gstatic.com" />
        <link rel="dns-prefetch" href="//www.googletagmanager.com" />
        <link rel="preconnect" href={process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002'} />
        {/* Preload critical sign-in page images */}
        <link rel="preload" as="image" href="/main-auth-background.png" fetchPriority="high" />
        {/* Font Awesome for icons */}
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
          integrity="sha512-iecdLmaskl7CVkqkXNQ/ZH/XLlvWZOJyj7Yy7tcenmpD1ypASozpmT/E0iPtmFIB46ZmdtAc9eNBvH0H/ZpiBw=="
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
      </head>
      <body>
        <AppErrorBoundary>
          <PerformanceProvider>
            <AuthProvider>
              <DodoProvider>
                <AppInitializer>
                  <ConditionalLayout>
                    {children}
                  </ConditionalLayout>

                  {/* Keyboard Navigation */}
                  <KeyboardNavigation />

                  {/* Offline Support - Temporarily disabled for testing */}
                  {/* <OfflineIndicator /> */}
                  {/* <OfflineQueueStatus /> */}

                  {/* Toast Notifications */}
                  <ToastProvider />
                </AppInitializer>
              </DodoProvider>
            </AuthProvider>
          </PerformanceProvider>
        </AppErrorBoundary>
      </body>
    </html>
  );
}
