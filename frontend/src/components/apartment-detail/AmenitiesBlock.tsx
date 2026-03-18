interface Props {
  wifi: boolean;
  washingMachine: boolean;
  dryer: boolean;
  dishwasher: boolean;
  tv: boolean;
  kitchen: boolean;
  airConditioning: boolean;
  heating: boolean;
  privateBathroom: boolean;
  cleaningService: boolean;
  elevator: boolean;
  petsAllowed: boolean;
  smokingAllowed: boolean;
  parkingAvailable: boolean;
  balcony: boolean;
}

/**
 * AmenitiesBlock — grid of 15+ amenity icons and labels.
 *
 * Teaching note: only show amenities where the boolean is true.
 * Empty amenities grid should not render (but in practice, at least
 * one amenity is usually true for any listing).
 */
export default function AmenitiesBlock({
  wifi,
  washingMachine,
  dryer,
  dishwasher,
  tv,
  kitchen,
  airConditioning,
  heating,
  privateBathroom,
  cleaningService,
  elevator,
  petsAllowed,
  smokingAllowed,
  parkingAvailable,
  balcony,
}: Props) {
  const amenities = [
    wifi && { label: 'WiFi', icon: '📶' },
    washingMachine && { label: 'Washing machine', icon: '🧺' },
    dryer && { label: 'Dryer', icon: '🌀' },
    dishwasher && { label: 'Dishwasher', icon: '🍽️' },
    tv && { label: 'TV', icon: '📺' },
    kitchen && { label: 'Kitchen', icon: '🍳' },
    airConditioning && { label: 'Air conditioning', icon: '❄️' },
    heating && { label: 'Heating', icon: '🔥' },
    privateBathroom && { label: 'Private bathroom', icon: '🚿' },
    cleaningService && { label: 'Cleaning service', icon: '🧹' },
    elevator && { label: 'Elevator', icon: '🛗' },
    petsAllowed && { label: 'Pets allowed', icon: '🐾' },
    smokingAllowed && { label: 'Smoking allowed', icon: '🚬' },
    parkingAvailable && { label: 'Parking', icon: '🅿️' },
    balcony && { label: 'Balcony', icon: '🌳' },
  ].filter(Boolean) as Array<{ label: string; icon: string }>;

  if (amenities.length === 0) {
    return null;
  }

  return (
    <div className="amenities">
      <h3>Amenities</h3>
      <div className="amenities-grid">
        {amenities.map(amenity => (
          <div key={amenity.label} className="amenity-item">
            <span className="amenity-icon">{amenity.icon}</span>
            <span className="amenity-label">{amenity.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
