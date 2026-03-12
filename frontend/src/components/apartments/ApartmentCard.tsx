import { useNavigate } from 'react-router-dom';
import type { ApartmentSummary } from '../../types/domain';
import { PROPERTY_TYPE_LABELS } from '../../types/domain';

interface Props {
  apartment: ApartmentSummary;
}

/**
 * Formats a minStayDays number into a human-readable string.
 * Teaching note: pure functions like this are trivial to unit-test in isolation
 * before wiring them into a component.
 */
export function formatMinStay(days: number): string {
  if (days < 7)  return `${days} day${days !== 1 ? 's' : ''}`;
  if (days < 28) return `${Math.round(days / 7)} week${Math.round(days / 7) !== 1 ? 's' : ''}`;
  const months = Math.round(days / 30);
  return `${months} month${months !== 1 ? 's' : ''}`;
}

/**
 * Formats an ISO date string for display (e.g. "Apr 1, 2026").
 */
function formatDate(iso: string | null): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * ApartmentCard — renders one listing card in the search results grid.
 *
 * Teaching note — single responsibility:
 *   This component only reads from props and navigates on button click.
 *   It never calls fetch, never touches the URL, never manages state.
 *   That makes it easy to test, easy to reuse, and easy to reason about.
 */
export default function ApartmentCard({ apartment: a }: Props) {
  const navigate = useNavigate();

  const amenityIcons: { key: keyof ApartmentSummary; label: string; icon: string }[] = [
    { key: 'wifi',               label: 'WiFi',              icon: '📶' },
    { key: 'furnished',          label: 'Furnished',         icon: '🛋️' },
    { key: 'petsAllowed',        label: 'Pets allowed',      icon: '🐾' },
    { key: 'elevator',           label: 'Elevator',          icon: '🛗' },
    { key: 'wheelchairAccessible', label: 'Wheelchair access', icon: '♿' },
  ];

  const visibleIcons = amenityIcons.filter(({ key }) => Boolean(a[key]));

  const availabilityText = a.availableUntilAt
    ? `${formatDate(a.availableFromAt)} – ${formatDate(a.availableUntilAt)}`
    : `From ${formatDate(a.availableFromAt)}`;

  return (
    <article className="apartment-card" aria-label={a.title}>

      {/* ── Photo ─────────────────────────────────────────────────── */}
      <div className="card-image-wrapper">
        {a.imageUrl
          ? <img src={a.imageUrl} alt={`Photo of ${a.title}`} className="card-image" loading="lazy" />
          : <div className="card-image card-image--placeholder" aria-hidden="true">No photo</div>
        }
        {a.isExchangeOffer && (
          <span className="card-badge card-badge--exchange">Exchange offer</span>
        )}
        {a.timeslotType === 'FLEXIBLE' && (
          <span className="card-badge card-badge--flexible">Flexible dates</span>
        )}
      </div>

      {/* ── Address ───────────────────────────────────────────────── */}
      <p className="card-address">
        {a.streetName} {a.houseNumber}, {a.postalCode} {a.city}
      </p>

      {/* ── Price ─────────────────────────────────────────────────── */}
      <div className="card-price">
        <span className="card-price__total">€{a.totalRent.toLocaleString('de-DE')} / month</span>
        <span className="card-price__type">{a.priceType === 'WARM' ? 'Warmmiete' : 'Kaltmiete'}</span>
        <div className="card-chips">
          {a.utilitiesIncluded && <span className="chip">Utilities incl.</span>}
          {a.wifiIncluded      && <span className="chip">WiFi incl.</span>}
        </div>
      </div>

      {/* ── Type & size ───────────────────────────────────────────── */}
      <p className="card-meta">
        <span className="tag">{PROPERTY_TYPE_LABELS[a.propertyType]}</span>
        {' · '}
        {a.size} m²
        {' · '}
        {a.rooms} room{a.rooms !== 1 ? 's' : ''}
      </p>

      {/* ── Beds & occupancy ──────────────────────────────────────── */}
      <p className="card-beds">
        {a.singleBeds > 0 && <span>{a.singleBeds} × single</span>}
        {a.doubleBeds > 0 && <span>{a.doubleBeds} × double</span>}
        {a.maxPersons > 0 && <span>Sleeps {a.maxPersons}</span>}
      </p>

      {/* ── Availability ──────────────────────────────────────────── */}
      <p className="card-availability">
        {availabilityText}
        {' · '}
        Min stay: {formatMinStay(a.minStayDays)}
      </p>

      {/* ── Amenity icons ─────────────────────────────────────────── */}
      {visibleIcons.length > 0 && (
        <ul className="card-amenity-icons" aria-label="Key amenities">
          {visibleIcons.map(({ key, label, icon }) => (
            <li key={key} title={label} aria-label={label}>{icon}</li>
          ))}
        </ul>
      )}

      {/* ── Description snippet ───────────────────────────────────── */}
      {a.descriptionSnippet && (
        <p className="card-description">{a.descriptionSnippet}</p>
      )}

      {/* ── Actions ───────────────────────────────────────────────── */}
      <div className="card-actions">
        <button
          className="btn btn--primary"
          onClick={() => navigate(`/apartments/${a.id}`)}
          aria-label={`View listing: ${a.title}`}
        >
          View listing
        </button>
        <button
          className="btn btn--secondary"
          onClick={() => navigate(`/viewing-request?apartmentId=${a.id}`)}
          aria-label={`Request a viewing for ${a.title}`}
        >
          Request viewing
        </button>
      </div>

    </article>
  );
}
