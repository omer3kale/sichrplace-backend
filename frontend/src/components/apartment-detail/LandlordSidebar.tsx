import { useNavigate } from 'react-router-dom';

interface Props {
  id: number;
  landlordName: string;
}

/**
 * LandlordSidebar — sticky/fixed sidebar with landlord info and CTAs.
 *
 * Teaching note: all CTA routes include ?apartmentId={id} for context.
 * - Message: navigate to /chat?apartmentId={id}
 * - View: navigate to /viewing-request?apartmentId={id}
 * - Book: navigate to /booking-request?apartmentId={id}
 * - FAQ: navigate to /faq?section=booking
 * - Support: mailto link with Offer ID in subject
 */
export default function LandlordSidebar({ id, landlordName }: Props) {
  const navigate = useNavigate();

  const handleMessage = () => {
    navigate(`/chat?apartmentId=${id}`);
  };

  const handleViewingRequest = () => {
    navigate(`/viewing-request?apartmentId=${id}`);
  };

  const handleBookingRequest = () => {
    navigate(`/booking-request?apartmentId=${id}`);
  };

  const handleFaq = () => {
    navigate('/faq?section=booking');
  };

  const supportEmail = `support@sichrplace.de`;
  const supportSubject = `Offer ID: #${id}`;
  const supportMailto = `mailto:${supportEmail}?subject=${encodeURIComponent(supportSubject)}`;

  return (
    <aside className="landlord-sidebar">
      <div className="offer-id-section">
        <div className="offer-id-badge-large">
          <span className="offer-id-label">Offer ID</span>
          <span className="offer-id-number">#{id}</span>
        </div>
      </div>

      <div className="landlord-info">
        <h2 className="landlord-section-title">Landlord</h2>
        <p className="landlord-name">{landlordName}</p>
      </div>

      <div className="cta-buttons">
        <button
          className="cta-button cta-button--primary"
          onClick={handleMessage}
          aria-label={`Message ${landlordName}`}
        >
          <span className="cta-icon">💬</span>
          <span>Message Landlord</span>
        </button>

        <button
          className="cta-button cta-button--secondary"
          onClick={handleViewingRequest}
        >
          <span className="cta-icon">👁️</span>
          <span>Request Viewing</span>
        </button>

        <button
          className="cta-button cta-button--secondary"
          onClick={handleBookingRequest}
        >
          <span className="cta-icon">📝</span>
          <span>Request Booking</span>
        </button>

        <button
          className="cta-button cta-button--tertiary"
          onClick={handleFaq}
        >
          <span className="cta-icon">❓</span>
          <span>How to Book?</span>
        </button>

        <a
          href={supportMailto}
          className="cta-button cta-button--support"
        >
          <span className="cta-icon">👤</span>
          <span>Customer Service</span>
        </a>
      </div>
    </aside>
  );
}
