import { Link } from 'react-router-dom';

export default function PrivacyPolicyLayout() {
  return (
    <div className="privacy-page">
      <div className="privacy-container">
        <Link to="/" className="privacy-back-link">
          <i className="fas fa-arrow-left" aria-hidden="true" /> Back to Home
        </Link>

        {/* Header */}
        <div className="privacy-hero">
          <h1 className="privacy-hero-title">Privacy Policy</h1>
          <div className="privacy-meta">
            <span><strong>Effective Date:</strong> January 1, 2024</span>
            <span><strong>Last Updated:</strong> January 1, 2024</span>
            <span><strong>Version:</strong> 1.0</span>
          </div>
        </div>

        {/* GDPR commitment notice */}
        <div className="privacy-notice privacy-notice--highlight">
          <strong>Your Privacy Matters:</strong> SichrPlace is committed to protecting
          your personal data and respecting your privacy rights under the General Data
          Protection Regulation (GDPR) and other applicable privacy laws.
        </div>

        {/* 1. Who We Are */}
        <section className="privacy-section">
          <h2 className="privacy-section-title">1. Who We Are</h2>
          <div className="privacy-section-body">
            <p>
              <strong>Data Controller:</strong> SichrPlace<br />
              <strong>Contact:</strong> sichrplace@gmail.com<br />
              <strong>Data Protection Officer:</strong> sichrplace@gmail.com
            </p>
          </div>
        </section>

        {/* 2. What Personal Data We Collect */}
        <section className="privacy-section">
          <h2 className="privacy-section-title">2. What Personal Data We Collect</h2>
          <div className="privacy-section-body">
            <h3 className="privacy-subsection-title">2.1 Information You Provide</h3>
            <ul>
              <li><strong>Account Information:</strong> Username, email address, password (encrypted)</li>
              <li><strong>Profile Data:</strong> Name, contact details, preferences</li>
              <li><strong>Property Listings:</strong> Property details, images, descriptions</li>
              <li><strong>Communications:</strong> Messages, viewing requests, feedback</li>
              <li><strong>Viewing Requests:</strong> Name, email, phone number, preferred dates</li>
            </ul>

            <h3 className="privacy-subsection-title">2.2 Information We Collect Automatically</h3>
            <ul>
              <li><strong>Technical Data:</strong> IP address, browser type, device information</li>
              <li><strong>Usage Data:</strong> Pages visited, time spent, interaction patterns</li>
              <li><strong>Cookies:</strong> Essential, functional, analytics, and marketing cookies</li>
            </ul>
          </div>
        </section>

        {/* 3. Legal Basis for Processing */}
        <section className="privacy-section">
          <h2 className="privacy-section-title">3. Legal Basis for Processing</h2>
          <div className="privacy-section-body">
            <div className="privacy-table-wrap">
              <table className="privacy-table">
                <thead>
                  <tr>
                    <th>Purpose</th>
                    <th>Legal Basis</th>
                    <th>Data Categories</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Account management</td>
                    <td>Contract performance</td>
                    <td>Identity, contact data</td>
                  </tr>
                  <tr>
                    <td>Property matching</td>
                    <td>Contract performance</td>
                    <td>Profile data, preferences</td>
                  </tr>
                  <tr>
                    <td>Communication facilitation</td>
                    <td>Contract performance</td>
                    <td>Contact data, messages</td>
                  </tr>
                  <tr>
                    <td>Platform security</td>
                    <td>Legitimate interests</td>
                    <td>Technical data, usage patterns</td>
                  </tr>
                  <tr>
                    <td>Marketing communications</td>
                    <td>Consent</td>
                    <td>Contact data, preferences</td>
                  </tr>
                  <tr>
                    <td>Analytics</td>
                    <td>Consent</td>
                    <td>Usage data, technical data</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 4. How We Use Your Data */}
        <section className="privacy-section">
          <h2 className="privacy-section-title">4. How We Use Your Data</h2>
          <div className="privacy-section-body">
            <ul>
              <li>Provide and maintain our rental platform services</li>
              <li>Match tenants with suitable properties</li>
              <li>Facilitate communication between users</li>
              <li>Process viewing requests and bookings</li>
              <li>Ensure platform security and prevent fraud</li>
              <li>Improve our services through analytics</li>
              <li>Send service-related notifications</li>
              <li>Send marketing communications (with consent)</li>
            </ul>
          </div>
        </section>

        {/* 5. Data Sharing and Disclosure */}
        <section className="privacy-section">
          <h2 className="privacy-section-title">5. Data Sharing and Disclosure</h2>
          <div className="privacy-section-body">
            <p>We may share your data with:</p>
            <ul>
              <li><strong>Other Users:</strong> Limited profile information for platform functionality</li>
              <li><strong>Service Providers:</strong> Cloud hosting, email services, analytics providers</li>
              <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
              <li><strong>Business Transfers:</strong> In case of merger, acquisition, or sale</li>
            </ul>
            <p><strong>We never sell your personal data to third parties.</strong></p>
          </div>
        </section>

        {/* 6. International Data Transfers */}
        <section className="privacy-section">
          <h2 className="privacy-section-title">6. International Data Transfers</h2>
          <div className="privacy-section-body">
            <p>
              Your data may be processed in countries outside the European Economic Area
              (EEA). We ensure adequate protection through:
            </p>
            <ul>
              <li>European Commission adequacy decisions</li>
              <li>Standard Contractual Clauses (SCCs)</li>
              <li>Certification schemes and codes of conduct</li>
            </ul>
          </div>
        </section>

        {/* 7. Data Retention */}
        <section className="privacy-section">
          <h2 className="privacy-section-title">7. Data Retention</h2>
          <div className="privacy-section-body">
            <div className="privacy-table-wrap">
              <table className="privacy-table">
                <thead>
                  <tr>
                    <th>Data Type</th>
                    <th>Retention Period</th>
                    <th>Reason</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Account data</td>
                    <td>Until account deletion</td>
                    <td>Service provision</td>
                  </tr>
                  <tr>
                    <td>Property listings</td>
                    <td>2 years after removal</td>
                    <td>Legal compliance</td>
                  </tr>
                  <tr>
                    <td>Messages and communications</td>
                    <td>3 years</td>
                    <td>Dispute resolution</td>
                  </tr>
                  <tr>
                    <td>Technical logs</td>
                    <td>1 year</td>
                    <td>Security and debugging</td>
                  </tr>
                  <tr>
                    <td>Marketing consent</td>
                    <td>Until withdrawn</td>
                    <td>Consent management</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 8. Your Rights Under GDPR */}
        <section className="privacy-section">
          <h2 className="privacy-section-title">8. Your Rights Under GDPR</h2>
          <div className="privacy-section-body">
            <p>You have the following rights regarding your personal data:</p>

            <h3 className="privacy-subsection-title">8.1 Right of Access</h3>
            <p>Request a copy of all personal data we hold about you.</p>

            <h3 className="privacy-subsection-title">8.2 Right of Rectification</h3>
            <p>Request correction of inaccurate or incomplete data.</p>

            <h3 className="privacy-subsection-title">8.3 Right of Erasure ("Right to be Forgotten")</h3>
            <p>Request deletion of your personal data under certain circumstances.</p>

            <h3 className="privacy-subsection-title">8.4 Right to Data Portability</h3>
            <p>Request a copy of your data in a machine-readable format.</p>

            <h3 className="privacy-subsection-title">8.5 Right to Restrict Processing</h3>
            <p>Request limitation of how we process your data.</p>

            <h3 className="privacy-subsection-title">8.6 Right to Object</h3>
            <p>Object to processing based on legitimate interests or for marketing purposes.</p>

            <h3 className="privacy-subsection-title">8.7 Rights Related to Automated Decision-Making</h3>
            <p>Rights regarding automated profiling and decision-making processes.</p>
          </div>
        </section>

        {/* How to exercise rights */}
        <div className="privacy-notice privacy-notice--highlight">
          <strong>How to Exercise Your Rights</strong>
          <ul>
            <li>Log into your account and visit the Privacy Settings page.</li>
            <li>Email us at <a href="mailto:sichrplace@gmail.com">sichrplace@gmail.com</a>.</li>
            <li>Use our online GDPR request form.</li>
          </ul>
          <p><strong>Response Time:</strong> We will respond within 30 days of receiving your request.</p>
        </div>

        {/* 9. Cookies and Tracking */}
        <section className="privacy-section">
          <h2 className="privacy-section-title">9. Cookies and Tracking</h2>
          <div className="privacy-section-body">
            <p>We use cookies and similar technologies for the following purposes:</p>

            <h3 className="privacy-subsection-title">9.1 Essential Cookies</h3>
            <p>Required for basic site functionality and security. These cannot be disabled.</p>

            <h3 className="privacy-subsection-title">9.2 Functional Cookies</h3>
            <p>Enhance user experience with personalised features.</p>

            <h3 className="privacy-subsection-title">9.3 Analytics Cookies</h3>
            <p>Help us understand how users interact with our platform.</p>
          </div>

          {/* Microsoft Clarity notice */}
          <div className="privacy-notice privacy-notice--info">
            <strong>Microsoft Clarity</strong>
            <p><strong>Purpose:</strong> User behaviour analytics and website optimisation</p>
            <p><strong>Data Collected:</strong> Page views, clicks, scrolls, form interactions (masked), session recordings</p>
            <p><strong>Legal Basis:</strong> Your consent (GDPR Article 6(1)(a))</p>
            <p><strong>Data Retention:</strong> 90 days maximum</p>
            <p><strong>Data Sharing:</strong> Data is processed by Microsoft Corporation (Privacy Shield certified)</p>
            <p>
              <strong>Microsoft's Privacy Policy:</strong>{' '}
              <a
                href="https://privacy.microsoft.com/en-us/privacystatement"
                target="_blank"
                rel="noopener noreferrer"
              >
                View Microsoft Privacy Statement
              </a>
            </p>
          </div>

          <div className="privacy-section-body">
            <p><strong>Data Minimisation:</strong> We have configured our analytics tools to:</p>
            <ul>
              <li>Automatically mask sensitive form fields (passwords, payment information)</li>
              <li>Anonymise IP addresses</li>
              <li>Respect "Do Not Track" browser settings</li>
              <li>Limit data retention to the minimum necessary period</li>
            </ul>

            <h3 className="privacy-subsection-title">9.4 Marketing Cookies</h3>
            <p>Used for targeted advertising and measuring campaign effectiveness.</p>
            <p>
              <strong>Cookie Management:</strong> You can manage your cookie preferences
              through our Cookie Settings panel or your browser settings.
            </p>
          </div>
        </section>

        {/* 10. Data Security */}
        <section className="privacy-section">
          <h2 className="privacy-section-title">10. Data Security</h2>
          <div className="privacy-section-body">
            <p>
              We implement appropriate technical and organisational measures to protect
              your data:
            </p>
            <ul>
              <li>Encryption in transit and at rest</li>
              <li>Regular security assessments and audits</li>
              <li>Access controls and authentication</li>
              <li>Employee training on data protection</li>
              <li>Incident response procedures</li>
            </ul>
          </div>
        </section>

        {/* 11. Children's Privacy */}
        <section className="privacy-section">
          <h2 className="privacy-section-title">11. Children's Privacy</h2>
          <div className="privacy-section-body">
            <p>
              Our services are not intended for individuals under 16 years of age. We do
              not knowingly collect personal data from children under 16. If we become
              aware of such collection, we will delete the data promptly.
            </p>
          </div>
        </section>

        {/* 12. Changes to This Policy */}
        <section className="privacy-section">
          <h2 className="privacy-section-title">12. Changes to This Policy</h2>
          <div className="privacy-section-body">
            <p>We may update this privacy policy from time to time. We will:</p>
            <ul>
              <li>Notify you of significant changes via email or platform notification</li>
              <li>Update the "Last Updated" date at the top of this policy</li>
              <li>Obtain fresh consent where required by law</li>
            </ul>
          </div>
        </section>

        {/* 13. Contact Information & Complaints */}
        <section className="privacy-section">
          <h2 className="privacy-section-title">13. Contact Information &amp; Complaints</h2>
          <div className="privacy-notice privacy-notice--contact">
            <h3 className="privacy-section-title privacy-section-title--contact">
              Data Protection Contact
            </h3>
            <p>
              <strong>Email:</strong>{' '}
              <a href="mailto:sichrplace@gmail.com">sichrplace@gmail.com</a><br />
              <strong>Response Time:</strong> Within 72 hours<br />
              <strong>Data Protection Officer:</strong> sichrplace@gmail.com
            </p>

            <h3 className="privacy-section-title privacy-section-title--contact">
              Supervisory Authority
            </h3>
            <p>
              You have the right to lodge a complaint with your local data protection
              authority:
            </p>
            <p>
              <strong>Germany:</strong> Federal Commissioner for Data Protection and
              Freedom of Information (BfDI)<br />
              <strong>Website:</strong>{' '}
              <a
                href="https://www.bfdi.bund.de/"
                target="_blank"
                rel="noopener noreferrer"
              >
                www.bfdi.bund.de
              </a>
              <br />
              <strong>Email:</strong> poststelle@bfdi.bund.de
            </p>
          </div>
        </section>

        {/* 14. Specific Provisions for German Users */}
        <section className="privacy-section">
          <h2 className="privacy-section-title">14. Specific Provisions for German Users</h2>
          <div className="privacy-section-body">
            <p>In accordance with German data protection law (BDSG) and GDPR:</p>
            <ul>
              <li>We process personal data in accordance with Art. 6 GDPR</li>
              <li>Data processing is limited to the specified purposes</li>
              <li>
                We implement appropriate technical and organisational measures per
                Art. 32 GDPR
              </li>
              <li>
                Data protection by design and by default is implemented per
                Art. 25 GDPR
              </li>
            </ul>
          </div>
        </section>

        {/* Closing questions notice */}
        <div className="privacy-notice privacy-notice--highlight">
          <p>
            <strong>Questions?</strong> If you have any questions about this privacy
            policy or our data practices, please contact us at{' '}
            <a href="mailto:sichrplace@gmail.com">sichrplace@gmail.com</a>. You can
            also visit our{' '}
            <Link to="/customer-service">Customer Service</Link> page for additional
            support.
          </p>
        </div>
      </div>
    </div>
  );
}
