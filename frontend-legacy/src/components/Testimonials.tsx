import { TESTIMONIALS } from '../data/testimonials';

export default function Testimonials() {
  return (
    <section className="testimonials-section">
      <h2
        style={{
          fontFamily: 'var(--heading-font)',
          color: 'var(--primary)',
          textAlign: 'center',
          marginBottom: '32px',
          fontSize: '2rem',
          fontWeight: 700,
        }}
      >
        What Our Users Say
      </h2>
      <div className="testimonials">
        {TESTIMONIALS.map((t) => (
          <div key={t.id} className="testimonial-card">
            <p className="testimonial-quote">"{t.quote}"</p>
            <div className="testimonial-author-wrap">
              <img src={t.imageUrl} alt={t.author} loading="lazy" decoding="async" />
              <div className="user-info">
                <div className="testimonial-author">{t.author}</div>
                <div className="testimonial-role">{t.role}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
