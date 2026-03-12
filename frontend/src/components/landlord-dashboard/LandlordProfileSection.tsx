export default function LandlordProfileSection() {
  return (
    <div className="landlord-widget">
      <div className="landlord-widget-header">
        <h2><i className="fa fa-user"></i> Profile</h2>
      </div>
      <div className="landlord-widget-body">
        <form className="profile-form" onSubmit={(e) => e.preventDefault()}>
          <div className="profile-form-row">
            <label htmlFor="ll-full-name">Full Name</label>
            <input type="text" id="ll-full-name" name="full-name" placeholder="Enter your full name" />
          </div>
          <div className="profile-form-row">
            <label htmlFor="ll-email">Email Address</label>
            <input type="email" id="ll-email" name="email" placeholder="Enter your email address" />
          </div>
          <div className="profile-form-row">
            <label htmlFor="ll-platform-id">Platform ID</label>
            <input type="text" id="ll-platform-id" name="platform-id" defaultValue="LLD-654321" readOnly />
          </div>
          <div className="profile-form-row">
            <label htmlFor="ll-telefon">Telephone Number</label>
            <input type="tel" id="ll-telefon" name="telefon" placeholder="Enter your phone number" />
          </div>
          <div className="profile-form-row">
            <label htmlFor="ll-company">Company (if applicable)</label>
            <input type="text" id="ll-company" name="company" placeholder="Enter your company name" />
          </div>
          <div className="profile-form-row">
            <label htmlFor="ll-address">Address</label>
            <input type="text" id="ll-address" name="address" placeholder="Enter your address" />
          </div>
          <div className="profile-form-row">
            <label htmlFor="ll-id-document">Upload ID Document (PDF / JPG / PNG)</label>
            <input type="file" id="ll-id-document" name="id-document" accept=".pdf,image/*" />
          </div>
          <button type="submit" className="profile-save-btn">Save Changes</button>
        </form>
      </div>
    </div>
  );
}
