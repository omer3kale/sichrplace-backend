import { Link } from 'react-router-dom';

export default function TermsOfServiceLayout() {
  return (
    <div className="tos-page">
      <div className="tos-container">

        <Link to="/" className="tos-back-link">
          <i className="fas fa-arrow-left" aria-hidden="true" />
          Back to Home
        </Link>

        {/* Header */}
        <div className="tos-header">
          <h1 className="tos-title">Terms of Service</h1>
          <p className="tos-subtitle">Legal terms and conditions for using the SichrPlace platform</p>
          <div className="tos-meta">
            <span><strong>Effective Date:</strong> January 1, 2024</span>
            <span><strong>Last Updated:</strong> January 1, 2024</span>
            <span><strong>Version:</strong> 1.0</span>
          </div>
        </div>

        {/* Important notice */}
        <div className="tos-notice tos-notice--highlight">
          <strong>Important:</strong> These Terms of Service govern your access to and use of SichrPlace.
          By using our platform, you agree to be bound by these terms. Please read them carefully.
        </div>

        {/* Section 1 */}
        <section className="tos-section">
          <h2 className="tos-section-title">1. About SichrPlace</h2>
          <p>
            SichrPlace is a digital platform that connects property owners (landlords) with potential
            tenants, facilitating secure and transparent rental transactions. Our platform operates under
            German law and complies with all applicable regulations including GDPR and German rental
            law (Mietrecht).
          </p>
        </section>

        {/* Section 2 */}
        <section className="tos-section">
          <h2 className="tos-section-title">2. Acceptance of Terms</h2>
          <p>By accessing or using SichrPlace, you agree to:</p>
          <ul>
            <li>Be bound by these Terms of Service</li>
            <li>Comply with our Privacy Policy</li>
            <li>Follow all applicable laws and regulations</li>
            <li>Provide accurate and truthful information</li>
          </ul>
        </section>

        {/* Section 3 */}
        <section className="tos-section">
          <h2 className="tos-section-title">3. User Accounts and Eligibility</h2>

          <h3 className="tos-subsection-title">3.1 Eligibility Requirements</h3>
          <p>To use SichrPlace, you must:</p>
          <ul>
            <li>Be at least 18 years old</li>
            <li>Have legal capacity to enter into contracts</li>
            <li>Provide accurate, current, and complete information</li>
            <li>Not be prohibited from using our services under applicable law</li>
          </ul>

          <h3 className="tos-subsection-title">3.2 Account Registration</h3>
          <ul>
            <li>You must create an account to access most features</li>
            <li>You are responsible for maintaining account security</li>
            <li>You must notify us immediately of any unauthorized use</li>
            <li>Each person may have only one active account</li>
          </ul>

          <h3 className="tos-subsection-title">3.3 Account Verification</h3>
          <p>
            We may require identity verification for certain services. This helps ensure platform
            security and compliance with legal requirements.
          </p>
        </section>

        {/* Section 4 */}
        <section className="tos-section">
          <h2 className="tos-section-title">4. Platform Services</h2>

          <h3 className="tos-subsection-title">4.1 For Landlords</h3>
          <ul>
            <li>Create and manage property listings</li>
            <li>Screen and communicate with potential tenants</li>
            <li>Schedule property viewings</li>
            <li>Access tenant verification tools</li>
            <li>Manage rental applications and bookings</li>
          </ul>

          <h3 className="tos-subsection-title">4.2 For Tenants</h3>
          <ul>
            <li>Search and browse property listings</li>
            <li>Submit viewing requests and rental applications</li>
            <li>Communicate with landlords through our platform</li>
            <li>Access verified property information</li>
            <li>Receive support throughout the rental process</li>
          </ul>
        </section>

        {/* Section 5 */}
        <section className="tos-section">
          <h2 className="tos-section-title">5. User Responsibilities and Conduct</h2>

          <h3 className="tos-subsection-title">5.1 Prohibited Activities</h3>
          <p>You agree not to:</p>
          <ul>
            <li>Provide false, misleading, or fraudulent information</li>
            <li>Impersonate another person or entity</li>
            <li>Engage in discriminatory practices</li>
            <li>Harass, abuse, or threaten other users</li>
            <li>Violate any applicable laws or regulations</li>
            <li>Attempt to circumvent platform security measures</li>
            <li>Use automated tools to access our services</li>
            <li>Post spam, malware, or harmful content</li>
          </ul>

          <h3 className="tos-subsection-title">5.2 Content Standards</h3>
          <p>All content you post must be:</p>
          <ul>
            <li>Accurate and truthful</li>
            <li>Legal and not infringing on others' rights</li>
            <li>Appropriate and not offensive</li>
            <li>Relevant to rental property transactions</li>
          </ul>

          <h3 className="tos-subsection-title">5.3 Compliance with German Rental Law</h3>
          <p>All users must comply with German rental regulations, including:</p>
          <ul>
            <li>Anti-discrimination laws (AGG)</li>
            <li>Rental price regulations (Mietpreisbremse)</li>
            <li>Property condition disclosure requirements</li>
            <li>Tenant rights and landlord obligations</li>
          </ul>
        </section>

        {/* Section 6 */}
        <section className="tos-section">
          <h2 className="tos-section-title">6. Financial Terms</h2>

          <h3 className="tos-subsection-title">6.1 Service Fees</h3>
          <ul>
            <li>Basic account registration is free</li>
            <li>Premium features may require subscription fees</li>
            <li>Transaction fees may apply to successful rentals</li>
            <li>All fees are clearly disclosed before charging</li>
          </ul>

          <h3 className="tos-subsection-title">6.2 Payment Terms</h3>
          <ul>
            <li>Payments are processed securely through approved providers</li>
            <li>Fees are non-refundable unless specified otherwise</li>
            <li>You authorize us to charge your payment method</li>
            <li>All prices include applicable taxes (VAT)</li>
          </ul>

          <h3 className="tos-subsection-title">6.3 Refund Policy</h3>
          <p>Refunds are available in limited circumstances:</p>
          <ul>
            <li>Technical issues preventing service access</li>
            <li>Billing errors on our part</li>
            <li>Cancelled services within specified timeframes</li>
            <li>As required by consumer protection laws</li>
          </ul>
        </section>

        {/* Section 7 */}
        <section className="tos-section">
          <h2 className="tos-section-title">7. Intellectual Property</h2>

          <h3 className="tos-subsection-title">7.1 SichrPlace Content</h3>
          <p>We own all rights to:</p>
          <ul>
            <li>The SichrPlace platform and technology</li>
            <li>Our trademarks, logos, and branding</li>
            <li>Platform design and user interface</li>
            <li>Proprietary algorithms and features</li>
          </ul>

          <h3 className="tos-subsection-title">7.2 User Content</h3>
          <p>You retain ownership of content you post, but grant us:</p>
          <ul>
            <li>Right to display your content on our platform</li>
            <li>Right to use content for platform operation</li>
            <li>Right to moderate and remove inappropriate content</li>
            <li>Right to use aggregated data for analytics</li>
          </ul>
        </section>

        {/* Section 8 */}
        <section className="tos-section">
          <h2 className="tos-section-title">8. Privacy and Data Protection</h2>
          <p>Your privacy is important to us. Our data processing practices are governed by:</p>
          <ul>
            <li>Our comprehensive Privacy Policy</li>
            <li>General Data Protection Regulation (GDPR)</li>
            <li>German Federal Data Protection Act (BDSG)</li>
            <li>Other applicable privacy laws</li>
          </ul>
          <p>By using our services, you consent to data processing as described in our Privacy Policy.</p>
        </section>

        {/* Section 9 */}
        <section className="tos-section">
          <h2 className="tos-section-title">9. Platform Availability and Modifications</h2>

          <h3 className="tos-subsection-title">9.1 Service Availability</h3>
          <ul>
            <li>We strive for high availability but cannot guarantee 100% uptime</li>
            <li>Maintenance may temporarily limit access</li>
            <li>We reserve the right to modify or discontinue features</li>
            <li>Critical updates may be applied without prior notice</li>
          </ul>

          <h3 className="tos-subsection-title">9.2 Platform Updates</h3>
          <p>We may update our platform to:</p>
          <ul>
            <li>Improve functionality and user experience</li>
            <li>Add new features and services</li>
            <li>Enhance security and stability</li>
            <li>Comply with legal requirements</li>
          </ul>
        </section>

        {/* Section 10 */}
        <section className="tos-section">
          <h2 className="tos-section-title">10. Limitation of Liability</h2>

          <div className="tos-notice tos-notice--warning">
            <strong>Important Legal Notice:</strong> Please read this section carefully as it limits our liability to you.
          </div>

          <h3 className="tos-subsection-title">10.1 Platform as Intermediary</h3>
          <p>SichrPlace acts as an intermediary platform. We:</p>
          <ul>
            <li>Do not own, manage, or control properties listed</li>
            <li>Are not a party to rental agreements</li>
            <li>Cannot guarantee the accuracy of all user content</li>
            <li>Are not responsible for user conduct or disputes</li>
          </ul>

          <h3 className="tos-subsection-title">10.2 Limitation of Damages</h3>
          <p>To the maximum extent permitted by law, we are not liable for:</p>
          <ul>
            <li>Indirect, incidental, or consequential damages</li>
            <li>Loss of profits, data, or business opportunities</li>
            <li>Damages exceeding fees paid to us in the past 12 months</li>
            <li>Issues arising from user-to-user transactions</li>
          </ul>

          <h3 className="tos-subsection-title">10.3 User Indemnification</h3>
          <p>You agree to indemnify us against claims arising from:</p>
          <ul>
            <li>Your violation of these terms</li>
            <li>Your use of our platform</li>
            <li>Content you post or actions you take</li>
            <li>Violation of third-party rights</li>
          </ul>
        </section>

        {/* Section 11 */}
        <section className="tos-section">
          <h2 className="tos-section-title">11. Dispute Resolution</h2>

          <h3 className="tos-subsection-title">11.1 Internal Resolution</h3>
          <p>We encourage users to:</p>
          <ul>
            <li>First attempt direct communication</li>
            <li>Use our platform messaging system</li>
            <li>Contact our support team for assistance</li>
            <li>Utilize our mediation services where available</li>
          </ul>

          <h3 className="tos-subsection-title">11.2 Legal Disputes</h3>
          <p>For legal disputes:</p>
          <ul>
            <li>German law governs these terms</li>
            <li>Courts in Germany have exclusive jurisdiction</li>
            <li>EU consumers retain rights under consumer protection laws</li>
            <li>Mediation may be required before litigation</li>
          </ul>
        </section>

        {/* Section 12 */}
        <section className="tos-section">
          <h2 className="tos-section-title">12. Account Termination</h2>

          <h3 className="tos-subsection-title">12.1 Termination by You</h3>
          <ul>
            <li>You may close your account at any time</li>
            <li>Use privacy settings to request data deletion</li>
            <li>Some information may be retained as required by law</li>
            <li>Active bookings must be completed or cancelled</li>
          </ul>

          <h3 className="tos-subsection-title">12.2 Termination by Us</h3>
          <p>We may suspend or terminate accounts for:</p>
          <ul>
            <li>Violation of these terms</li>
            <li>Illegal or harmful activity</li>
            <li>Extended periods of inactivity</li>
            <li>Non-payment of fees</li>
            <li>Risk to platform security or integrity</li>
          </ul>
        </section>

        {/* Section 13 */}
        <section className="tos-section">
          <h2 className="tos-section-title">13. Changes to Terms</h2>
          <p>We may update these terms to:</p>
          <ul>
            <li>Reflect changes in our services</li>
            <li>Comply with legal requirements</li>
            <li>Improve user protection</li>
            <li>Address new platform features</li>
          </ul>
          <p><strong>Notice of Changes:</strong></p>
          <ul>
            <li>Significant changes: 30 days advance notice</li>
            <li>Minor changes: updated terms posted online</li>
            <li>Continued use constitutes acceptance</li>
            <li>Right to terminate if you disagree</li>
          </ul>
        </section>

        {/* Section 14 */}
        <section className="tos-section">
          <h2 className="tos-section-title">14. Miscellaneous</h2>

          <h3 className="tos-subsection-title">14.1 Entire Agreement</h3>
          <p>
            These terms, together with our Privacy Policy, constitute the entire agreement between
            you and SichrPlace.
          </p>

          <h3 className="tos-subsection-title">14.2 Severability</h3>
          <p>
            If any provision is found unenforceable, the remainder of these terms will remain in effect.
          </p>

          <h3 className="tos-subsection-title">14.3 Language</h3>
          <p>
            These terms are provided in English. In case of conflicts with translations, the English
            version prevails.
          </p>

          <h3 className="tos-subsection-title">14.4 Assignment</h3>
          <p>
            We may assign these terms in connection with a merger, acquisition, or sale of assets.
            You may not assign your rights without our consent.
          </p>
        </section>

        {/* Section 15 — Contact */}
        <section className="tos-section">
          <div className="tos-notice tos-notice--contact">
            <h2 className="tos-section-title tos-section-title--contact">15. Contact Information</h2>
            <p>
              <strong>SichrPlace</strong><br />
              Email:{' '}
              <a href="mailto:sichrplace@gmail.com">sichrplace@gmail.com</a><br />
              Support:{' '}
              <a href="mailto:sichrplace@gmail.com">sichrplace@gmail.com</a><br />
              Address: [Company Address]<br />
              Phone: [Contact Number]
            </p>
            <p><strong>Business Hours:</strong> Monday–Friday, 9:00 AM – 5:00 PM CET</p>
            <p>
              <strong>For Legal Notices:</strong>{' '}
              <a href="mailto:sichrplace@gmail.com">sichrplace@gmail.com</a>
            </p>
          </div>
        </section>

        {/* Closing notice */}
        <div className="tos-notice tos-notice--highlight">
          <strong>Questions about these Terms?</strong> Contact us at{' '}
          <a href="mailto:sichrplace@gmail.com">sichrplace@gmail.com</a>. We are committed to
          transparency and will address your concerns promptly.
        </div>

      </div>
    </div>
  );
}
