import { usePaymentsAdmin } from '../../hooks/usePaymentsAdmin';

const TYPE_LABEL: Record<string, string> = {
  BOOKING_FEE: 'Booking Fee',
  VIEWING_FEE: 'Viewing Fee',
  SUBSCRIPTION: 'Subscription',
};

const STATUS_CLASS: Record<string, string> = {
  PAID: 'admin-gdpr-status--ok',
  INITIATED: 'admin-gdpr-status--warning',
  REQUIRES_ACTION: 'admin-gdpr-status--warning',
  FAILED: 'admin-gdpr-status--critical',
  REFUNDED: 'admin-payment-status--refunded',
};

export default function AdminPaymentsSection() {
  const { transactions, summary } = usePaymentsAdmin();

  return (
    <section className="admin-section">
      <div className="admin-section-header">
        <h2 className="admin-section-title">
          <i className="fas fa-euro-sign"></i> Payments &amp; Transactions
        </h2>
        <button className="admin-action-btn">
          <i className="fas fa-file-export"></i> Export
        </button>
      </div>

      {/* Revenue summary cards */}
      <div className="admin-payment-summary">
        <div className="admin-perf-card">
          <span className="admin-stat-value">€{(summary.totalRevenueMonthMinor / 100).toLocaleString()}</span>
          <span className="admin-stat-label">Revenue (Month)</span>
        </div>
        <div className="admin-perf-card">
          <span className="admin-stat-value">€{(summary.totalPayoutsMonthMinor / 100).toLocaleString()}</span>
          <span className="admin-stat-label">Payouts (Month)</span>
        </div>
        <div className="admin-perf-card">
          <span className="admin-stat-value">{summary.pendingPayments}</span>
          <span className="admin-stat-label">Pending</span>
        </div>
        <div className="admin-perf-card">
          <span className="admin-stat-value" style={{ fontSize: '1.1rem' }}>{summary.primaryGateway === 'STRIPE' ? 'Stripe' : 'PayPal'}</span>
          <span className="admin-stat-label">Gateway</span>
        </div>
      </div>

      {/* Transactions table */}
      <div className="admin-table-wrap" style={{ marginTop: '20px' }}>
        <table className="admin-table">
          <thead>
            <tr className="admin-table-header">
              <th>ID</th>
              <th>Date</th>
              <th>Tenant</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Gateway</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id} className="admin-table-row">
                <td>{tx.id}</td>
                <td>{(tx.paidAt ?? tx.createdAt).substring(0, 10)}</td>
                <td>{tx.tenantName}</td>
                <td>{tx.paymentTypeLabel ?? TYPE_LABEL[tx.paymentType] ?? tx.paymentType}</td>
                <td>€{(tx.grossAmountMinor / 100).toLocaleString()}</td>
                <td>{tx.gatewayLabel ?? tx.gateway}</td>
                <td>
                  <span className={`admin-gdpr-status ${STATUS_CLASS[tx.status] ?? ''}`}>
                    {tx.status}
                  </span>
                </td>
                <td>
                  <button className="admin-table-btn">View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
