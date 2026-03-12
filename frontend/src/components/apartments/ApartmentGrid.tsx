import type { ApartmentSummary } from '../../types/domain';
import ApartmentCard from './ApartmentCard';

interface Props {
  apartments: ApartmentSummary[];
  loading: boolean;
  error: boolean;
}

/**
 * ApartmentGrid — renders the result area of the listing page.
 *
 * Handles three states before showing cards:
 *   - loading: skeleton placeholders to prevent layout shift
 *   - error:   friendly error banner with a retry suggestion
 *   - empty:   clear empty-state message so the user understands no results match
 *
 * Teaching note: keeping loading/error/empty/results as explicit branches
 * (rather than conditional rendering inside a map) makes each case easy to
 * style, test, and reason about independently.
 */
export default function ApartmentGrid({ apartments, loading, error }: Props) {
  if (loading) {
    return (
      <div className="apartment-grid" aria-busy="true" aria-label="Loading apartments">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="apartment-card apartment-card--skeleton" aria-hidden="true">
            <div className="skeleton skeleton--image" />
            <div className="skeleton skeleton--line" />
            <div className="skeleton skeleton--line skeleton--short" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="apartment-grid__error" role="alert">
        <p>Something went wrong while loading apartments. Please try again.</p>
      </div>
    );
  }

  if (apartments.length === 0) {
    return (
      <div className="apartment-grid__empty" aria-live="polite">
        <p>No apartments match your current filters. Try adjusting your search.</p>
      </div>
    );
  }

  return (
    <section
      className="apartment-grid"
      aria-label={`${apartments.length} apartment${apartments.length !== 1 ? 's' : ''} found`}
    >
      {apartments.map(apt => (
        <ApartmentCard key={apt.id} apartment={apt} />
      ))}
    </section>
  );
}
