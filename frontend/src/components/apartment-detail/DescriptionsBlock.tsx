interface Props {
  description: string | null;
  areaDescription: string | null;
}

/**
 * DescriptionsBlock — renders apartment description and area description.
 *
 * Teaching note: both fields are optional. Only render sections that have content.
 */
export default function DescriptionsBlock({ description, areaDescription }: Props) {
  return (
    <div className="descriptions">
      {description && (
        <div className="description-section">
          <h3>About the Apartment</h3>
          <p>{description}</p>
        </div>
      )}

      {areaDescription && (
        <div className="description-section">
          <h3>About the Area</h3>
          <p>{areaDescription}</p>
        </div>
      )}
    </div>
  );
}
