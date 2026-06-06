'use client';

import Link from 'next/link';
import '../legal.css';
import { BOOKING_URL } from '@/lib/marketing';

export default function PrivacyPage() {
  return (
    <div className="app-container">
      {/* Header */}
      <header className="legal-header">
        <Link href="/" className="legal-logo">
          <i className="fas fa-play-circle"></i>
          Helixar
        </Link>
        <div className="legal-header-nav">
          <Link href="/" className="legal-nav-link">Home</Link>
          <Link href="/pricing" className="legal-nav-link">Pricing</Link>
          <Link href="/terms" className="legal-nav-link">Terms of Service</Link>
          <Link href="/privacy" className="legal-nav-link active">Privacy Policy</Link>
        </div>
        <div className="auth-buttons">
          <Link href={BOOKING_URL} className="btn btn-primary" style={{ padding: '0.625rem 1.25rem', borderRadius: '1.25rem', fontWeight: 500, fontSize: '0.875rem', cursor: 'pointer', transition: 'all 0.2s ease', border: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#111110', color: 'white', textDecoration: 'none' }}>
            Book a meeting
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="legal-content">
        <div className="legal-page-header">
          <h1 className="legal-page-title">Privacy Policy</h1>
          <p className="legal-page-subtitle">Your privacy is important to us. This policy explains how we collect, use, and protect your information.</p>
          <p className="legal-last-updated">Last updated: October 2025</p>
        </div>

        <div className="legal-container">
          {/* 1. Information We Collect */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-database"></i>
              1. Information We Collect
            </h2>
            <div className="legal-section-content">
              <p>We collect the following types of information to provide LinkedIn and X campaign workflow services:</p>
              <ul>
                <li><strong>Campaign context</strong> - Briefs, docs, notes, account rules, and messages you provide</li>
                <li><strong>Connected account data</strong> - LinkedIn, X, and team workflow data you authorize us to access</li>
                <li><strong>Review and reporting data</strong> - Approval status, campaign activity, and performance summaries</li>
                <li><strong>Account information</strong> - Email address, name, company, and other details you provide</li>
                <li><strong>Usage data</strong> - How you interact with our Service, features used, and session information</li>
              </ul>
              <p>We do not collect or store payment information directly. If paid billing is enabled, payments are processed by a third-party payment provider under its own privacy policy.</p>
            </div>
          </div>

          {/* 2. How We Use Your Information */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-cogs"></i>
              2. How We Use Your Information
            </h2>
            <div className="legal-section-content">
              <p>We use your information to:</p>
              <ul>
                <li>Run LinkedIn and X campaign workflows with review and reporting</li>
                <li>Personalize account voice, rules, and approval settings</li>
                <li>Improve product quality, reliability, and workflow recommendations</li>
                <li>Communicate with you about updates and support</li>
                <li>Monitor usage patterns to optimize our Service</li>
                <li>Detect and prevent fraudulent or abusive activities</li>
              </ul>
            </div>
          </div>

          {/* 3. Data Sharing */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-share-alt"></i>
              3. Data Sharing and Third Parties
            </h2>
            <div className="legal-section-content">
              <p>We do not sell, rent, or trade your personal information with third parties for their promotional purposes.</p>
              <p>We may share your information with trusted third-party service providers only in the following circumstances:</p>
              <ul>
                <li><strong>Platform APIs</strong> - We use LinkedIn, X, and connected workflow tools only with the access you authorize</li>
                <li><strong>Service providers</strong> - We use cloud infrastructure providers to host and process our data</li>
                <li><strong>Analytics tools</strong> - We use analytics services to understand how our Service is used</li>
              </ul>
              <p>All third-party services are carefully vetted and bound by strict data protection agreements.</p>
              <p>If billing is enabled, certain data such as your name, email, and transaction details may be shared with a payment provider for payment processing and compliance.</p>
            </div>
          </div>

          {/* 4. Data Security */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-shield-alt"></i>
              4. Data Security
            </h2>
            <div className="legal-section-content">
              <p>We implement appropriate security measures to protect your information:</p>
              <ul>
                <li>Encryption of data in transit and at rest</li>
                <li>Regular security audits and vulnerability testing</li>
                <li>Access controls and authentication systems</li>
                <li>Secure data storage with limited access</li>
              </ul>
              <p>Despite our efforts, no method of transmission over the internet or electronic storage is 100% secure.</p>
            </div>
          </div>

          {/* 5. Your Data Rights */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-user-shield"></i>
              5. Your Data Rights
            </h2>
            <div className="legal-section-content">
              <p>You have the following rights regarding your personal information:</p>
              <ul>
                <li><strong>Access</strong> - Request a copy of the personal information we hold about you</li>
                <li><strong>Correction</strong> - Request correction of inaccurate or incomplete information</li>
                <li><strong>Deletion</strong> - Request deletion of your personal information</li>
                <li><strong>Portability</strong> - Request a copy of your data in a machine-readable format</li>
                <li><strong>Restriction</strong> - Object to processing of your information</li>
              </ul>
              <p>To exercise any of these rights or submit a privacy request, please contact us at <a href="mailto:support@helixar.pro">support@helixar.pro</a>.</p>
            </div>
          </div>

          {/* 6. Children's Privacy */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-child"></i>
              6. Children's Privacy
            </h2>
            <div className="legal-section-content">
              <p>Our Service is not intended for children under the age of 13. We do not knowingly collect personally identifiable information from children under 13.</p>
              <p>If we become aware that we have collected personal information from a child without parental consent, we take steps to delete such information immediately.</p>
            </div>
          </div>

          {/* 7. Changes to Policy */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-sync-alt"></i>
              7. Changes to This Privacy Policy
            </h2>
            <div className="legal-section-content">
              <p>We may update our Privacy Policy from time to time. We will notify you of any changes by posting the updated policy on this page.</p>
              <p>For significant changes, we may also send you an email notification or display a prominent notice on our Service.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="legal-footer">
        <div className="legal-footer-links">
          <Link href="/" className="legal-footer-link">Home</Link>
          <Link href="/pricing" className="legal-footer-link">Pricing</Link>
          <Link href="/terms" className="legal-footer-link">Terms of Service</Link>
          <Link href="/privacy" className="legal-footer-link">Privacy Policy</Link>
        </div>
        <p>&copy; 2026 Helixar. All rights reserved.</p>
      </footer>
    </div>
  );
}
