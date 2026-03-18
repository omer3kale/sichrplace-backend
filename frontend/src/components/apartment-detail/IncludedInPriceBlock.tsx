interface Props {
  warmUtilities: number;
  wifi: boolean;
  cleaningService: boolean;
  tvFee: boolean;
}

/**
 * IncludedInPriceBlock — lists services and amenities included in the rent.
 *
 * Teaching note: these are comfort additions to the base rent.
 * Only display this block if at least one amenity is included.
 */
export default function IncludedInPriceBlock({
  warmUtilities,
  wifi,
  cleaningService,
  tvFee,
}: Props) {
  const utilities = warmUtilities > 0;
  const included = [
    utilities && { label: 'Utilities included', icon: '💡' },
    wifi && { label: 'WiFi', icon: '📶' },
    cleaningService && { label: 'Cleaning service', icon: '🧹' },
    tvFee && { label: 'TV fee', icon: '📺' },
  ].filter(Boolean) as Array<{ label: string; icon: string }>;

  if (included.length === 0) {
    return null;
  }

  return (
    <div className="included-in-price">
      <h3>Included in Price</h3>
      <div className="included-list">
        {included.map(item => (
          <div key={item.label} className="included-item">
            <span className="included-icon">{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
