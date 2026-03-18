import type { PropertyType } from '../../types/domain';
import { PROPERTY_TYPE_LABELS } from '../../types/domain';

interface Props {
  propertyType: PropertyType;
  size: number;
  rooms: number;
  singleBeds: number;
  doubleBeds: number;
  maxPersons: number;
  furnished: boolean;
  floor?: number;
}

/**
 * KeyFeaturesSummary — displays key specs in a scannable grid format.
 *
 * Covers: property type, size, rooms, beds, guests, furnished status.
 */
export default function KeyFeaturesSummary({
  propertyType,
  size,
  rooms,
  singleBeds,
  doubleBeds,
  maxPersons,
  furnished,
  floor,
}: Props) {
  return (
    <div className="key-features">
      <h3>Key Features</h3>
      <div className="features-grid">
        <div className="feature-item">
          <span className="feature-icon">🏢</span>
          <span className="feature-label">Property Type</span>
          <span className="feature-value">{PROPERTY_TYPE_LABELS[propertyType]}</span>
        </div>

        <div className="feature-item">
          <span className="feature-icon">📐</span>
          <span className="feature-label">Size</span>
          <span className="feature-value">{size} m²</span>
        </div>

        <div className="feature-item">
          <span className="feature-icon">🚪</span>
          <span className="feature-label">Rooms</span>
          <span className="feature-value">{rooms}</span>
        </div>

        <div className="feature-item">
          <span className="feature-icon">🛏️</span>
          <span className="feature-label">Beds</span>
          <span className="feature-value">
            {singleBeds > 0 && <span>{singleBeds}× single </span>}
            {doubleBeds > 0 && <span>{doubleBeds}× double</span>}
            {singleBeds === 0 && doubleBeds === 0 && <span>-</span>}
          </span>
        </div>

        <div className="feature-item">
          <span className="feature-icon">👥</span>
          <span className="feature-label">Max Guests</span>
          <span className="feature-value">{maxPersons}</span>
        </div>

        <div className="feature-item">
          <span className="feature-icon">🛋️</span>
          <span className="feature-label">Furnished</span>
          <span className="feature-value">{furnished ? 'Yes' : 'No'}</span>
        </div>

        {floor !== undefined && (
          <div className="feature-item">
            <span className="feature-icon">⬆️</span>
            <span className="feature-label">Floor</span>
            <span className="feature-value">{floor}</span>
          </div>
        )}
      </div>
    </div>
  );
}
