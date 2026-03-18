interface Props {
  title: string;
  streetName: string;
  houseNumber: string;
  postalCode: string;
  city: string;
  totalRent: number;
  coldRent: number;
  warmUtilities: number;
  deposit: number;
  additionalCosts?: number;
}

/**
 * ApartmentMainInfoCard — renders title, address, pricing, and rent type.
 *
 * Teaching note: rent type is derived from warmUtilities:
 *   - warmUtilities > 0 → "WARM" (Warmmiete / utilities included)
 *   - warmUtilities === 0 → "KALT" (Kaltmiete / base rent only)
 */
export default function ApartmentMainInfoCard({
  title,
  streetName,
  houseNumber,
  postalCode,
  city,
  totalRent,
  coldRent,
  warmUtilities,
  deposit,
  additionalCosts = 0,
}: Props) {
  const isWarm = warmUtilities > 0;
  const rentTypeLabel = isWarm ? 'Warmmiete' : 'Kaltmiete';
  const rentTypeIcon = isWarm ? '🔥' : '❄️';
  const rentTypeExplanation = isWarm
    ? 'Rent includes utilities (heating, water, electricity)'
    : 'Base rent without utilities (heating, water, electricity)';

  return (
    <div className="apartment-main-info">
      <h2 className="apartment-main-info__title">{title}</h2>

      <h3 className="apartment-main-info__address">
        {streetName} {houseNumber}, {postalCode} {city}
      </h3>

      <div className="price-section">
        <div className="price-display">
          <span className="price-amount">€{totalRent.toLocaleString('de-DE')}</span>
          <span className="price-period">/month</span>
        </div>

        <div className={`rent-type-badge rent-type-badge--${isWarm ? 'warm' : 'kalt'}`}>
          <span className="rent-type-icon">{rentTypeIcon}</span>
          <span className="rent-type-text">{rentTypeLabel}</span>
        </div>
      </div>

      <p className="rent-type-explanation">{rentTypeExplanation}</p>

      <div className="price-breakdown">
        {coldRent > 0 && (
          <div className="price-line">
            <span>Cold Rent (Kaltmiete):</span>
            <span className="price-value">€{coldRent.toLocaleString('de-DE')}</span>
          </div>
        )}
        {warmUtilities > 0 && (
          <div className="price-line">
            <span>Utilities (Nebenkosten):</span>
            <span className="price-value">€{warmUtilities.toLocaleString('de-DE')}</span>
          </div>
        )}
        <div className="price-line price-line--total">
          <span>Total Rent (Gesamtmiete):</span>
          <span className="price-value">€{totalRent.toLocaleString('de-DE')}</span>
        </div>

        <div className="price-line">
          <span>Deposit (Kaution):</span>
          <span className="price-value">€{deposit.toLocaleString('de-DE')}</span>
        </div>

        {additionalCosts > 0 && (
          <div className="price-line">
            <span>Additional Costs:</span>
            <span className="price-value">€{additionalCosts.toLocaleString('de-DE')}</span>
          </div>
        )}
      </div>
    </div>
  );
}
