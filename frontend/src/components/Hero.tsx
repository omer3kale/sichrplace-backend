export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-content">
        <h1>
          Find Your Next Apartment
          <br />
          with Confidence
        </h1>
        <p>
          Secure, transparent, and easy apartment search for students and professionals in
          Germany.
        </p>
        <form
          className="search-bar"
          action="apartments-listing.html"
          method="get"
        >
          <input
            type="text"
            name="q"
            placeholder="Search by city, address, or keyword..."
            aria-label="Search apartments"
          />
          <button type="submit">
            <i className="fa fa-search"></i> Search
          </button>
        </form>
        <div className="hero-cta">
          <a href="create-account.html" className="primary">
            Get Started
          </a>
          <a href="apartments-listing.html">Browse Apartments</a>
        </div>
      </div>
    </section>
  );
}
