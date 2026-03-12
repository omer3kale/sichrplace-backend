export default function ApplicantProfileSection() {
  return (
    <div className="dashboard-section profile-section">
      <h2><i className="fa fa-user"></i> Profile</h2>
      <form className="profile-form" onSubmit={(e) => e.preventDefault()}>
        <div className="profile-form-row">
          <label htmlFor="full-name">Full Name</label>
          <input type="text" id="full-name" name="full-name" placeholder="Enter your full name" />
        </div>
        <div className="profile-form-row">
          <label htmlFor="email">Email Address</label>
          <input type="email" id="email" name="email" placeholder="Enter your email address" />
        </div>
        <div className="profile-form-row">
          <label htmlFor="platform-id">Platform ID</label>
          <input type="text" id="platform-id" name="platform-id" defaultValue="USR-123456" readOnly />
        </div>
        <div className="profile-form-row">
          <label htmlFor="telefon">Phone Number</label>
          <input type="tel" id="telefon" name="telefon" placeholder="Enter your phone number" />
        </div>
        <div className="profile-form-row">
          <label htmlFor="dob">Date of Birth</label>
          <input type="date" id="dob" name="dob" />
        </div>
        <div className="profile-form-row">
          <label htmlFor="income">Monthly Income (EUR)</label>
          <input type="number" id="income" name="income" placeholder="Enter your monthly income" />
        </div>
        <div className="profile-form-row">
          <label htmlFor="living-preference">Living Preference</label>
          <select id="living-preference" name="living-preference">
            <option value="">Select an option</option>
            <option value="alone">Alone</option>
            <option value="wg">WG (Shared Apartment)</option>
          </select>
        </div>
        <div className="profile-form-row">
          <label htmlFor="pets">Pets</label>
          <select id="pets" name="pets">
            <option value="">Select an option</option>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </div>
        <div className="profile-form-row">
          <label htmlFor="hobbies">Hobbies &amp; Interests</label>
          <textarea id="hobbies" name="hobbies" rows={3} placeholder="Sports, arts, music..."></textarea>
        </div>
        <div className="profile-form-row">
          <label htmlFor="id-document">Upload ID Document (PDF / JPG / PNG)</label>
          <input type="file" id="id-document" name="id-document" accept=".pdf,image/*" />
        </div>
        <div className="profile-form-row">
          <label htmlFor="schufa">SCHUFA Upload (PDF)</label>
          <input type="file" id="schufa" name="schufa" accept=".pdf" />
        </div>
        <button type="submit" className="profile-save-btn">Save Changes</button>
      </form>
    </div>
  );
}
