import type { LandlordApplicationSummary } from '../../data/landlordApplications';

interface Props {
  applications: LandlordApplicationSummary[];
}

const STATUS_CLASS: Record<string, string> = {
  PENDING:  'status-pending',
  APPROVED: 'status-approved',
  DECLINED: 'status-declined',
};

export default function LandlordApplicationsWidget({ applications }: Props) {
  return (
    <div className="landlord-widget">
      <div className="landlord-widget-header">
        <h2><i className="fa fa-users"></i> Applicants</h2>
      </div>
      <div className="landlord-widget-body">
        <div className="landlord-table-wrap">
          <table className="landlord-listings-table">
            <thead>
              <tr>
                <th>Apartment</th>
                <th>Applicant Name</th>
                <th>Status</th>
                <th>Last Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((row) => (
                <tr key={row.id}>
                  <td>{row.apartmentTitle}</td>
                  <td>{row.tenantName}</td>
                  <td>
                    <span className={`status-badge ${STATUS_CLASS[row.status] ?? ''}`}>
                      {row.status}
                    </span>
                  </td>
                  <td>{row.updatedAt.slice(0, 10)}</td>
                  <td>
                    <button className="landlord-table-btn">Review</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
