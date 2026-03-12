import { Link } from 'react-router-dom';

interface RedFlag {
  text: string;
}

interface Story {
  title: string;
  variant: 'warning' | 'danger' | 'success';
  meta: { location: string; date: string; detail: string };
  paragraphs: { label: string; text: string }[];
  redFlags?: RedFlag[];
  protectionList?: { label: string; text: string }[];
  outcome: string;
  lossNote: string;
}

const STORIES: Story[] = [
  {
    title: 'The "Too Good to Be True" Apartment',
    variant: 'danger',
    meta: { location: 'Cologne', date: 'September 2025', detail: '€400/month claimed' },
    paragraphs: [
      {
        label: 'What happened',
        text: 'A student found a beautiful two-bedroom apartment in Cologne city centre for only €400 per month. The supposed landlord claimed to be travelling abroad and said the property needed to be rented urgently, asking for the deposit to be sent before any viewing could take place.',
      },
    ],
    redFlags: [
      { text: 'Price significantly below market rate' },
      { text: 'Landlord claimed to be travelling or living abroad' },
      { text: 'Deposit demanded before any viewing was allowed' },
      { text: 'Broken or inconsistent German/English in all communications' },
      { text: 'Contact limited exclusively to email' },
    ],
    outcome:
      'The student wisely refused to send any money without first seeing the apartment. It was later discovered that the same photos had been used in multiple fraudulent listings across different cities.',
    lossNote: 'Money lost: none — a smart and cautious decision.',
  },
  {
    title: 'The Fake Viewing Fee',
    variant: 'danger',
    meta: { location: 'Berlin', date: 'August 2025', detail: '€150 viewing fee requested' },
    paragraphs: [
      {
        label: 'What happened',
        text: 'A working professional was contacted by a self-described "property manager" who requested €150 upfront before any viewing appointment, claiming the fee covered administration costs and was meant to filter out non-serious applicants.',
      },
    ],
    redFlags: [
      { text: 'Payment required before viewing the property' },
      { text: 'No verifiable company registration or business address' },
      { text: 'Generic personal email address, not a company domain' },
      { text: 'Pressure to pay immediately or lose the apartment' },
      { text: 'No physical office address provided' },
    ],
    outcome:
      'The professional paid the fee. The "property manager" then became unreachable, and the stated apartment address turned out not to exist.',
    lossNote: 'Money lost: €150.',
  },
  {
    title: 'How Verified Listings Kept a Renter Safe',
    variant: 'success',
    meta: { location: 'Munich', date: 'September 2025', detail: 'No loss — platform protection' },
    paragraphs: [
      {
        label: 'What happened',
        text: 'A student searching for accommodation in Munich used SichrPlace and benefited from the platform\'s verification steps before ever interacting with a listing.',
      },
    ],
    protectionList: [
      { label: 'Identity verification', text: 'All landlords go through identity checks before their listings are published.' },
      { label: 'Property authentication', text: 'Photos and ownership documents are reviewed to confirm the property is real.' },
      { label: 'Secure payments', text: 'No direct money transfers to unknown individuals — all transactions are handled through the platform.' },
      { label: 'Professional viewing coordination', text: 'Viewings are organised and supported by the SichrPlace team.' },
      { label: 'Digital contract process', text: 'Contracts are handled digitally in a legally compliant format.' },
    ],
    outcome:
      'She found a suitable apartment and moved in without incident. The platform\'s safeguards removed every point at which a scammer could have intervened.',
    lossNote: 'Money saved from potential scams: significant.',
  },
];

const SAFETY_TIPS = [
  {
    title: 'Research before committing',
    text: 'Verify the landlord\'s identity and confirm the property exists. Use mapping tools to check whether the stated address corresponds to a real residential building.',
  },
  {
    title: 'Never pay before viewing',
    text: 'Legitimate landlords do not require any payment before you have seen the apartment in person. If someone insists otherwise, treat it as a serious warning sign.',
  },
  {
    title: 'Use verified platforms',
    text: 'Platforms that verify landlords and properties before listing reduce your exposure to fraud. Be cautious when dealing with unverified individuals on general classifieds sites.',
  },
  {
    title: 'Meet in person',
    text: 'Always arrange to meet the landlord or an authorised agent in person at the property. Remote-only contact — including video calls — is not a reliable substitute.',
  },
  {
    title: 'Review legal documents',
    text: 'Check ownership documents and ensure any contract is in the correct German legal format. An informal agreement or a document with missing clauses is a warning sign.',
  },
  {
    title: 'Seek a second opinion',
    text: 'Consult friends, student housing services, or trusted local forums before paying anything. A fresh perspective often catches red flags you may have missed.',
  },
];

function StoryCard({ story }: { story: Story }) {
  return (
    <article className={`scam-card scam-card--${story.variant}`}>
      <div className={`scam-card-header scam-card-header--${story.variant}`}>
        <h3 className="scam-card-title">{story.title}</h3>
        <div className="scam-card-meta">
          <span>{story.meta.location}</span>
          <span>{story.meta.date}</span>
          <span>{story.meta.detail}</span>
        </div>
      </div>

      <div className="scam-card-body">
        {story.paragraphs.map((p, i) => (
          <p key={i}>
            <strong>{p.label}:</strong> {p.text}
          </p>
        ))}

        {story.redFlags && story.redFlags.length > 0 && (
          <div className="scam-red-flags">
            <h4>Red flags identified</h4>
            <ul>
              {story.redFlags.map((f, i) => (
                <li key={i}>{f.text}</li>
              ))}
            </ul>
          </div>
        )}

        {story.protectionList && story.protectionList.length > 0 && (
          <ul className="scam-protection-list">
            {story.protectionList.map((item, i) => (
              <li key={i}>
                <strong>{item.label}:</strong> {item.text}
              </li>
            ))}
          </ul>
        )}

        <div className="scam-how-to-avoid">
          <h4>Outcome</h4>
          <p>{story.outcome}</p>
          <p className="scam-loss-note">{story.lossNote}</p>
        </div>
      </div>
    </article>
  );
}

export default function ScamStoriesLayout() {
  return (
    <div className="scam-page">
      <div className="scam-container">
        <Link to="/" className="scam-back-link">
          <i className="fa fa-arrow-left" aria-hidden="true" /> Back to Home
        </Link>

        {/* ── Hero ── */}
        <div className="scam-hero">
          <h1 className="scam-hero-title">Scam Stories &amp; Safety Tips</h1>
          <p className="scam-hero-subtitle">
            Real examples to help you recognise and avoid rental fraud. Germany's competitive
            housing market attracts opportunistic scammers — understanding how they operate is
            the first step to staying safe.
          </p>
        </div>

        {/* ── Warning banner ── */}
        <div className="scam-warning-banner" role="note">
          <strong>Stay alert — scammers are active.</strong> Rental fraud is common in
          Germany's housing market. The stories below illustrate the most frequent tactics and
          what you can do about them.
        </div>

        {/* ── Stories ── */}
        <section aria-labelledby="stories-heading">
          <h2 id="stories-heading" className="scam-section-title">Stories &amp; Examples</h2>
          <div className="scam-list">
            {STORIES.map((story, i) => (
              <StoryCard key={i} story={story} />
            ))}
          </div>
        </section>

        {/* ── General safety tips ── */}
        <section aria-labelledby="tips-heading">
          <h2 id="tips-heading" className="scam-section-title">General Safety Tips</h2>
          <div className="scam-tips-grid">
            {SAFETY_TIPS.map((tip, i) => (
              <div key={i} className="scam-tip-card">
                <h3 className="scam-tip-title">{tip.title}</h3>
                <p>{tip.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Report & links ── */}
        <section className="scam-report-section" aria-labelledby="report-heading">
          <h2 id="report-heading" className="scam-report-title">Found a Scam? Report It.</h2>
          <p>
            Help protect others by reporting any suspected scam listings to{' '}
            <a href="mailto:sichrplace@gmail.com">sichrplace@gmail.com</a> or to local
            authorities. Early reports help remove fraudulent listings quickly.
          </p>
          <nav className="scam-report-links" aria-label="Related pages">
            <Link to="/customer-service" className="scam-report-link">
              Contact support
            </Link>
            <Link to="/faq" className="scam-report-link">
              FAQ
            </Link>
            <Link to="/privacy-policy" className="scam-report-link">
              Trust &amp; Privacy
            </Link>
          </nav>
        </section>
      </div>
    </div>
  );
}
