import { useNavigate } from 'react-router-dom';
import type { LandlordListingRow } from '../../data/landlordListings';

interface Props {
  listings: LandlordListingRow[];
}

const STATUS_CLASS: Record<string, string> = {
  ACTIVE:  'listing-status-active',
  PAUSED:  'listing-status-paused',
  CLOSED:  'listing-status-closed',
};

export default function LandlordListingsTable({ listings }: Props) {
  const navigate = useNavigate();
  return (
    <div className="landlord-widget">
      <div className="landlord-widget-header">
        <h2><i className="fa fa-building"></i> Listed Apartments</h2>
        <button className="landlord-action-btn" onClick={() => navigate('/dashboard/landlord/listings/new')}>
          <i className="fa fa-plus"></i> New Listing
        </button>
      </div>
      <div className="landlord-widget-body">
        <div className="landlord-table-wrap">
          <table className="landlord-listings-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>City</th>
                <th>Status</th>
                <th>Total Rent (EUR)</th>
                <th>Rooms</th>
                <th>Size (m2)</th>
                <th>Applications</th>
                <th>Last Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((row) => (
                <tr key={row.id} className="landlord-listings-row">
                  <td>{row.title}</td>
                  <td>{row.city}</td>
                  <td>
                    <span className={`listing-status-pill ${STATUS_CLASS[row.status] ?? ''}`}>
                      {row.status}
                    </span>
                  </td>
                  <td>{row.totalRent.toLocaleString('de-DE')}</td>
                  <td>{row.rooms}</td>
                  <td>{row.size}</td>
                  <td>{row.applicationsCount}</td>
                  <td>{row.updatedAt.slice(0, 10)}</td>
                  <td>
                    <button className="landlord-table-btn">Edit</button>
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
