import { FEATURES } from '../data/features';

export default function Features() {
  return (
    <section className="features">
      {FEATURES.map((feature) => (
        <div key={feature.id} className="feature-card">
          <i className={feature.iconClass}></i>
          <h3 className="feature-title">{feature.title}</h3>
          <p className="feature-description">{feature.description}</p>
        </div>
      ))}
    </section>
  );
}
