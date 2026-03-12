import { Link } from 'react-router-dom';

interface FaqItem {
  question: string;
  answer: React.ReactNode;
}

interface FaqSection {
  id: string;
  title: string;
  items: FaqItem[];
}

const FAQ_SECTIONS: FaqSection[] = [
  {
    id: 'account',
    title: 'Account & Registration',
    items: [
      {
        question: 'How do I create an account on SichrPlace?',
        answer: (
          <>
            <p>Creating an account is simple:</p>
            <ol>
              <li>Click "Register" on the homepage.</li>
              <li>Fill in your personal details (name, email, phone).</li>
              <li>Verify your email address.</li>
              <li>Complete your profile with preferences.</li>
              <li>Start searching for apartments.</li>
            </ol>
          </>
        ),
      },
      {
        question: 'Is SichrPlace really free to use?',
        answer: (
          <p>
            Yes. SichrPlace is completely free for tenants. You can search, view
            listings, request viewings, and communicate with landlords at no cost.
            Landlords pay a small fee only upon a successful booking.
          </p>
        ),
      },
      {
        question: 'Can international students use SichrPlace?',
        answer: (
          <p>
            Yes. SichrPlace specialises in helping international students, especially
            those arriving through programmes such as AIESEC. We understand visa
            requirements, provide document assistance, and offer multilingual support.
          </p>
        ),
      },
    ],
  },
  {
    id: 'search',
    title: 'Apartment Search',
    items: [
      {
        question: 'How does the verification process work?',
        answer: (
          <>
            <p>
              Every apartment on SichrPlace goes through a rigorous verification
              process before it appears in search results:
            </p>
            <ul>
              <li>Property ownership verification</li>
              <li>Physical inspection by our team</li>
              <li>Photo and video documentation</li>
              <li>Landlord background check</li>
              <li>Legal compliance verification</li>
            </ul>
          </>
        ),
      },
      {
        question: 'What is the smart matching system?',
        answer: (
          <p>
            Our matching system analyses your preferences, budget, location needs,
            and lifestyle to recommend the most suitable apartments. The more you
            interact with the platform, the better it reflects your actual needs.
            Only compatible tenants and landlords can see each other, ensuring
            relevant and efficient connections.
          </p>
        ),
      },
    ],
  },
  {
    id: 'viewing',
    title: 'Viewing Process',
    items: [
      {
        question: 'How do video viewings work?',
        answer: (
          <>
            <p>
              Our professional viewing specialists conduct live video tours so you
              can inspect a property remotely:
            </p>
            <ol>
              <li>Schedule a viewing appointment on the platform.</li>
              <li>Our specialist visits the property at the scheduled time.</li>
              <li>You join via video call to see the apartment live.</li>
              <li>Ask questions and request specific camera angles.</li>
              <li>Receive a recorded video for later review.</li>
            </ol>
          </>
        ),
      },
    ],
  },
  {
    id: 'payments',
    title: 'Payments & Security',
    items: [
      {
        question: 'Are payments really secure?',
        answer: (
          <>
            <p>
              Yes. SichrPlace uses enterprise-level security for all transactions:
            </p>
            <ul>
              <li>PayPal integration for secure payments</li>
              <li>Escrow service for deposits — funds are held safely until move-in</li>
              <li>SSL encryption for all data in transit</li>
              <li>GDPR-compliant data handling</li>
              <li>Regular independent security audits</li>
            </ul>
            <p>
              All payments — from tenants to the platform, from the platform to
              landlords, and deposit returns — are processed exclusively through
              SichrPlace for maximum transparency.
            </p>
          </>
        ),
      },
      {
        question: 'What if I have issues with an apartment?',
        answer: (
          <>
            <p>We provide comprehensive support if something goes wrong:</p>
            <ul>
              <li>Customer service available via email and phone</li>
              <li>Dedicated support team for disputes</li>
              <li>Mediation services between tenant and landlord</li>
              <li>Legal guidance when needed</li>
              <li>Money-back guarantee for verified issues</li>
            </ul>
          </>
        ),
      },
      {
        question: 'How do I report scams or suspicious listings?',
        answer: (
          <>
            <p>Your safety is our top priority. If you spot something suspicious:</p>
            <ul>
              <li>Use the "Report" button on any listing page.</li>
              <li>Contact our customer service team immediately.</li>
              <li>Provide all relevant screenshots and communication records.</li>
              <li>
                Never send money outside our secure platform — legitimate landlords
                will never ask you to.
              </li>
            </ul>
          </>
        ),
      },
    ],
  },
];

export default function FaqLayout() {
  return (
    <div className="faq-page">
      <div className="faq-container">
        <Link to="/" className="faq-back-link">
          <i className="fas fa-arrow-left" aria-hidden="true" /> Back to Home
        </Link>

        {/* Hero */}
        <div className="faq-hero">
          <h1 className="faq-hero-title">Frequently Asked Questions</h1>
          <p className="faq-hero-subtitle">
            Answers to common questions about finding apartments, the verification
            process, video viewings, and payment security on SichrPlace.
          </p>
        </div>

        {/* Jump-to-section nav */}
        <nav className="faq-jumps" aria-label="FAQ categories">
          {FAQ_SECTIONS.map(section => (
            <a key={section.id} href={`#${section.id}`} className="faq-jump-link">
              {section.title}
            </a>
          ))}
        </nav>

        {/* Sections */}
        {FAQ_SECTIONS.map(section => (
          <section key={section.id} id={section.id} className="faq-section">
            <h2 className="faq-section-title">{section.title}</h2>
            <div className="faq-list">
              {section.items.map((item, idx) => (
                <div key={idx} className="faq-item">
                  <h3 className="faq-question">{item.question}</h3>
                  <div className="faq-answer">{item.answer}</div>
                </div>
              ))}
            </div>
          </section>
        ))}

        {/* Still have questions */}
        <div className="faq-cta">
          <i className="fas fa-headset faq-cta-icon" aria-hidden="true" />
          <div>
            <p className="faq-cta-title">Still have questions?</p>
            <p className="faq-cta-body">
              Our support team is ready to help. Visit the{' '}
              <Link to="/customer-service">Customer Service</Link> page and we will
              get back to you within 24 hours.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
