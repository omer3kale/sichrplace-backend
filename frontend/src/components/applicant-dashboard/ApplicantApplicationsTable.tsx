import type { ApplicantApplicationRow } from '../../data/applicantApplications';

interface Props {
  applications: ApplicantApplicationRow[];
}

const STATUS_CLASS: Record<string, string> = {
  PENDING:  'status-pending',
  APPROVED: 'status-approved',
  DECLINED: 'status-declined',
};

export default function ApplicantApplicationsTable({ applications }: Props) {
  return (
    <div className="dashboard-section applications-section">
      <h2><i className="fa fa-home"></i> My Booking Request Applications</h2>
      <div className="dashboard-table-wrap">
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Apartment</th>
              <th>City</th>
              <th>Move-in</th>
              <th>Move-out</th>
              <th>Tenant</th>
              <th>Reason</th>
              <th>Habits</th>
              <th>Payer</th>
              <th>Status</th>
              <th>Last Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((row) => (
              <tr key={row.id}>
                <td>{row.apartmentTitle}</td>
                <td>{row.apartmentCity}</td>
                <td>{row.preferredMoveInDate}</td>
                <td>{row.preferredMoveOutDate}</td>
                <td>{row.tenantName}</td>
                <td>{row.reason}</td>
                <td>{row.habits}</td>
                <td>{row.payer}</td>
                <td>
                  <span className={`status-badge ${STATUS_CLASS[row.status] ?? ''}`}>
                    {row.status}
                  </span>
                </td>
                <td>{row.updatedAt.slice(0, 10)}</td>
                <td>
                  <button className="table-action-btn">View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
