import { FEATURED_APARTMENTS } from '../data/featuredApartments';

export default function SlideTopApartments() {
  return (
    <div className="slide">
      <h2>Top Rated Apartments</h2>
      <div className="top-apartments-list">
        {FEATURED_APARTMENTS.map((apt) => (
          <div key={apt.id} className="apartment-card">
            <img
              src={apt.imageUrl}
              alt={apt.title}
              loading="lazy"
              decoding="async"
            />
            <div className="apartment-info">
              <strong>{apt.title}</strong>
              <span>
                {apt.rating} ({apt.reviewCount} reviews)
              </span>
              <span className="apartment-badge">{apt.applicants} applicants</span>
              {apt.interviewRequired && (
                <span className="apartment-interview">Interview Required</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
