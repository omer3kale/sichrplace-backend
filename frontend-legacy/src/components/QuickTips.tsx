import { QUICK_TIPS } from '../data/quickTips';

export default function QuickTips() {
  return (
    <div className="quick-tips">
      <h3
        style={{
          color: 'var(--primary)',
          fontSize: '1.8rem',
          marginBottom: '25px',
          textAlign: 'center',
          fontFamily: 'var(--heading-font)',
        }}
      >
        <i className="fas fa-star" style={{ color: 'var(--accent)', marginRight: '10px' }}></i>
        Quick Tips for Success
      </h3>
      <div className="quick-tip-grid">
        {QUICK_TIPS.map((tip) => (
          <div key={tip.id} className="quick-tip-card">
            <div className="quick-tip-icon" style={{ background: tip.iconBg }}>
              <i className={tip.iconClass}></i>
            </div>
            <div>
              <h4>{tip.title}</h4>
              <p>{tip.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
