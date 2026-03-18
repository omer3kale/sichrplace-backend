import { useNavigate } from 'react-router-dom';
import type { PropertyType } from '../../types/domain';
import { PROPERTY_TYPE_LABELS } from '../../types/domain';

interface Props {
  id: number;
  title: string;
  city: string;
  propertyType: PropertyType;
  status: string;
}

/**
 * ApartmentDetailHeader — breadcrumb, back button, and Offer ID display.
 *
 * Teaching note: the Offer ID is the apartment ID (primary key).
 * Always shown prominently so users can reference it in support requests
 * or when sharing the listing.
 */
export default function ApartmentDetailHeader({ id, title, city, propertyType, status }: Props) {
  const navigate = useNavigate();

  return (
    <div className="apartment-detail-header">
      <button
        className="back-button"
        onClick={() => navigate('/apartments')}
        aria-label="Back to apartments"
      >
        ← Back to Listings
      </button>

      <nav className="breadcrumb" aria-label="Breadcrumb">
        <a href="/apartments">Apartments</a>
        <span>/</span>
        <span>{city}</span>
        <span>/</span>
        <span>{PROPERTY_TYPE_LABELS[propertyType]}</span>
      </nav>

      <h1 className="apartment-detail-header__title">{title}</h1>

      <div className="offer-id-badge">
        <span className="offer-id-label">Offer ID:</span>
        <span className="offer-id-value">#{id}</span>
      </div>

      {status !== 'AVAILABLE' && (
        <span className={`status-badge status-badge--${status.toLowerCase()}`}>
          {status}
        </span>
      )}
    </div>
  );
}
