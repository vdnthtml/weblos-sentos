'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import '../legal.css';

export default function TermsPage() {
  const router = useRouter();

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
          <Link href="/terms" className="legal-nav-link active">Terms of Service</Link>
          <Link href="/privacy" className="legal-nav-link">Privacy Policy</Link>
        </div>
        <div className="auth-buttons">
          <Link href="/auth/sign-in" className="btn btn-ghost" style={{ padding: '0.625rem 1.25rem', borderRadius: '1.25rem', fontWeight: 500, fontSize: '0.875rem', cursor: 'pointer', transition: 'all 0.2s ease', border: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'transparent', color: '#1e293b', textDecoration: 'none' }}>
            Sign In
          </Link>
          <Link href="/auth/sign-up" className="btn btn-primary" style={{ padding: '0.625rem 1.25rem', borderRadius: '1.25rem', fontWeight: 500, fontSize: '0.875rem', cursor: 'pointer', transition: 'all 0.2s ease', border: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#6366f1', color: 'white', textDecoration: 'none' }}>
            Sign Up
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="legal-content">
        <div className="legal-page-header">
          <h1 className="legal-page-title">Terms of Service</h1>
          <p className="legal-page-subtitle">Please read these terms carefully before using Helixar's video analysis services.</p>
        </div>

        <div className="legal-container">
          {/* 1. Acceptance of Terms */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-check-circle"></i>
              1. Acceptance of Terms
            </h2>
            <div className="legal-section-content">
              <p>By accessing and using Helixar ("the Service"), you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of these terms, then you may not access the Service.</p>
              <p>These Terms apply to all users of the Service, including without limitation users who are browsers, vendors, customers, merchants, and/or contributors of content.</p>
            </div>
          </div>

          {/* 2. Description of Service */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-info-circle"></i>
              2. Description of Service
            </h2>
            <div className="legal-section-content">
              <p>Helixar is an AI-powered video analysis platform that provides insights and analytics for YouTube and Instagram videos. Our Service includes:</p>
              <ul>
                <li>Video content analysis and summarization</li>
                <li>Engagement metrics and analytics</li>
                <li>Audience identification and demographics</li>
                <li>Content recommendations and optimization tips</li>
                <li>Export functionality for reports and data</li>
              </ul>
              <p>We reserve the right to modify or discontinue the Service at any time without notice.</p>
            </div>
          </div>

          {/* 3. User Accounts */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-user-circle"></i>
              3. User Accounts
            </h2>
            <div className="legal-section-content">
              <p>When you create an account with us, you must provide information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account on our Service.</p>
              <p>You are responsible for safeguarding the password that you use to access the Service and for any activities or actions under your password.</p>
              <p>You agree not to disclose your password to any third party. You shall be responsible for any activities or actions under your password, whether or not you have authorized such activities or actions.</p>
              <p>You agree to notify us immediately of any unauthorized use of your account or any other breach of security.</p>
            </div>
          </div>

          {/* 4. Intellectual Property */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-shield-alt"></i>
              4. Intellectual Property Rights
            </h2>
            <div className="legal-section-content">
              <p>The Service and its original content, features, and functionality are and will remain the exclusive property of Helixar and its licensors. The Service is protected by copyright, trademark, and other laws of both the United States and foreign countries.</p>
              <p>Our trademarks and trade dress may not be used in connection with any product or service without the prior written consent of Helixar.</p>
              <p>You retain all rights to any content you submit, post, or display on or through the Service. By submitting, posting, or displaying content on or through the Service, you grant us a worldwide, non-exclusive, royalty-free license to use, reproduce, modify, adapt, publish, translate, create derivative works from, distribute, and display such content in any media.</p>
            </div>
          </div>

          {/* 5. User-Generated Content */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-edit"></i>
              5. User-Generated Content
            </h2>
            <div className="legal-section-content">
              <p>You are responsible for the content you submit to the Service, including its legality, reliability, and appropriateness.</p>
              <p>You may not submit, post, or display content that:</p>
              <ul>
                <li>Is unlawful, threatening, abusive, defamatory, invasive of privacy or publicity rights, vulgar, obscene, profane, or otherwise objectionable</li>
                <li>Infringes on any patent, trademark, trade secret, copyright, or other proprietary right of any party</li>
                <li>Contains software viruses or any other computer code, files, or programs designed to interrupt, destroy, or limit the functionality of any computer software or hardware</li>
              </ul>
              <p>We reserve the right to remove content that violates these terms at our discretion.</p>
            </div>
          </div>

          {/* 6. Privacy Policy */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-lock"></i>
              6. Privacy Policy
            </h2>
            <div className="legal-section-content">
              <p>Your privacy is important to us. Our Privacy Policy, which is incorporated into these Terms by reference, explains how we collect, use, and protect your information when you use our Service.</p>
              <p>By using the Service, you agree to the collection and use of information in accordance with our Privacy Policy.</p>
            </div>
          </div>

          {/* 7. Prohibited Uses */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-ban"></i>
              7. Prohibited Uses
            </h2>
            <div className="legal-section-content">
              <p>You may not use our Service for any unlawful purpose or in any way that could damage, disable, overburden, or impair the Service or interfere with any other party's use and enjoyment of the Service.</p>
              <p>You may not attempt to gain unauthorized access to the Service, other accounts, computer systems, or networks connected to the Service.</p>
              <p>You may not obtain or attempt to obtain any materials or information through any means not intentionally made available through the Service.</p>
            </div>
          </div>

          {/* 8. Subscription Plans */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-credit-card"></i>
              8. Subscription Plans and Payment
            </h2>
            <div className="legal-section-content">
              <p>Helixar offers various subscription plans with different features and usage limits. By subscribing to a paid plan, you agree to pay the applicable fees as specified at the time of purchase.</p>
              <p>Subscription fees are charged in advance on a monthly or annual basis, depending on the plan you choose.</p>
              <p>You may cancel your subscription at any time. Cancellation will take effect at the end of your current billing period, and you will not be charged for subsequent periods.</p>
              <p>We reserve the right to change our fees at any time. Any fee changes will be communicated to you at least 30 days in advance.</p>
            </div>
          </div>

          {/* 9. Refund Policy */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-undo"></i>
              9. Refund and Right to Cancel
            </h2>
            <div className="legal-section-content">
              <p>We offer a 14-day right to cancel.</p>
              <p>If you are not satisfied with the Service, you may request a cancellation within 14 days of the initial purchase without providing a reason.</p>
              <p>To request a cancellation, contact support@helixar.pro.</p>
              <p>Once the cancellation is confirmed, access to the Service may be revoked. Refunds are not available after 14 days from the initial purchase or for renewal charges.</p>
              <p>If you have any questions regarding this policy, please contact us at <a href="mailto:support@helixar.pro">support@helixar.pro</a>.</p>
            </div>
          </div>

          {/* 10. Termination */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-times-circle"></i>
              10. Termination
            </h2>
            <div className="legal-section-content">
              <p>We may terminate or suspend your account and bar access to the Service immediately, without prior notice or liability, under our sole discretion, for any reason whatsoever and without limitation.</p>
              <p>Upon termination, your right to use the Service will cease immediately. If you wish to terminate your account, you may simply discontinue using the Service.</p>
              <p>All provisions of the Terms which by their nature should survive termination shall survive termination, including ownership provisions, warranty disclaimers, indemnity, and limitations of liability.</p>
            </div>
          </div>

          {/* 11. Limitation of Liability */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-exclamation-triangle"></i>
              11. Limitation of Liability
            </h2>
            <div className="legal-section-content">
              <p>In no event shall Helixar, its directors, employees, partners, agents, suppliers, or affiliates be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your use of the Service.</p>
              <p>Our total liability to you for any cause of action whatsoever, and regardless of the form of the action, will at all times be limited to the amount paid, if any, by you to us during the month preceding the cause of action.</p>
            </div>
          </div>

          {/* 12. Governing Law */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-gavel"></i>
              12. Governing Law
            </h2>
            <div className="legal-section-content">
              <p>These Terms shall be governed by and construed in accordance with the laws of the jurisdiction in which Helixar operates.</p>
              <p>Any dispute arising from these Terms shall be resolved through binding arbitration in accordance with generally accepted international arbitration rules, and the language of the proceedings shall be English.</p>
            </div>
          </div>

          {/* 13. Changes to Terms */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-sync-alt"></i>
              13. Changes to Terms
            </h2>
            <div className="legal-section-content">
              <p>We reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a revision is material, we will provide at least 30 days' notice prior to any new terms taking effect.</p>
              <p>What constitutes a material change will be determined at our sole discretion.</p>
              <p>By continuing to access or use our Service after those revisions become effective, you agree to be bound by the revised terms.</p>
            </div>
          </div>

          {/* 14. About Helixar */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-info"></i>
              14. About Helixar
            </h2>
            <div className="legal-section-content">
              <p>Helixar is developed and operated by an independent team based in India.</p>
            </div>
          </div>

          {/* 15. Contact Information */}
          <div className="legal-section">
            <h2 className="legal-section-title">
              <i className="fas fa-envelope"></i>
              15. Contact Information
            </h2>
            <div className="legal-section-content">
              <p>For any questions about these Terms, please contact us at <a href="mailto:support@helixar.pro">support@helixar.pro</a>.</p>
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
        <p>&copy; 2025 Helixar. All rights reserved.</p>
      </footer>
    </div>
  );
}


