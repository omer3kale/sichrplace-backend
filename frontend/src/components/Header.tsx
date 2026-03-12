import { Link } from 'react-router-dom';

export default function Header() {
  return (
    <header>
      <div className="header-logo">
        <Link to="/" className="logo" aria-label="SichrPlace home">
          <img
            src={`${import.meta.env.BASE_URL}img/SichrPlaceLogo_944x944.jpg`}
            alt="SichrPlace logo"
            className="header-logo-img"
          />
          <span className="brand-text">
            <span className="sichrplace-text">SichrPlace</span>
          </span>
        </Link>
      </div>

      <nav className="main-nav">
        <Link to="/login">Login</Link>
        <a href="apartments-listing.html">Apartments</a>
        <a href="viewing-request.html">Viewing</a>
        <a href="marketplace.html" title="Marketplace" aria-label="Marketplace">
          <i className="fas fa-shopping-cart"></i>
        </a>
      </nav>
    </header>
  );
}
