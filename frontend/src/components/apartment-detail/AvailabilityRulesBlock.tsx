/**
 * Format minStayDays into human-readable string.
 *
 * Examples: "7 days", "2 weeks", "3 months"
 */
export function formatMinStay(days: number): string {
  if (days < 7) return `${days} day${days !== 1 ? 's' : ''}`;
  if (days < 28) return `${Math.round(days / 7)} week${Math.round(days / 7) !== 1 ? 's' : ''}`;
  const months = Math.round(days / 30);
  return `${months} month${months !== 1 ? 's' : ''}`;
}

/**
 * Format ISO date string for display.
 *
 * Example: "2026-04-01T00:00:00Z" → "1 Apr 2026"
 */
function formatDate(iso: string | undefined | null): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

interface Props {
  availableFromAt: string;
  availableUntilAt: string | null;
  minStayDays: number;
  timeslotType: 'FIXED' | 'FLEXIBLE';
  noticePeriodDays: number;
  paymentDueDay: number;
  isExchangeOffer: boolean;
}

/**
 * AvailabilityRulesBlock — displays rental constraints and rules.
 *
 * Covers: availability dates, min stay, timeslot type, notice period,
 * payment schedule, and exchange offer flag.
 */
export default function AvailabilityRulesBlock({
  availableFromAt,
  availableUntilAt,
  minStayDays,
  timeslotType,
  noticePeriodDays,
  paymentDueDay,
  isExchangeOffer,
}: Props) {
  const availabilityText = availableUntilAt
    ? `${formatDate(availableFromAt)} – ${formatDate(availableUntilAt)}`
    : `From ${formatDate(availableFromAt)}`;

  const timeslotLabel = timeslotType === 'FIXED' ? 'Fixed dates (no flexibility)' : 'Flexible move-in/out dates';

  return (
    <div className="availability-rules">
      <h3>Availability & Rental Rules</h3>

      {isExchangeOffer && (
        <div className="exchange-badge">
          <span className="exchange-icon">🔄</span>
          <span>Exchange offer</span>
        </div>
      )}

      <div className="rules-grid">
        <div className="rule-item">
          <span className="rule-label">Available</span>
          <span className="rule-value">{availabilityText}</span>
        </div>

        <div className="rule-item">
          <span className="rule-label">Min Stay</span>
          <span className="rule-value">{formatMinStay(minStayDays)}</span>
        </div>

        <div className="rule-item">
          <span className="rule-label">Timeslot Type</span>
          <span className="rule-value">{timeslotLabel}</span>
        </div>

        <div className="rule-item">
          <span className="rule-label">Notice Period</span>
          <span className="rule-value">{noticePeriodDays} days</span>
        </div>

        <div className="rule-item">
          <span className="rule-label">Rent Due</span>
          <span className="rule-value">Day {paymentDueDay} of month</span>
        </div>
      </div>
    </div>
  );
}
