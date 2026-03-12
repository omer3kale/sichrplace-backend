/**
 * LoginSidePanel — marketing copy on the left (desktop) / top (mobile).
 * Matches the branding from login.html.
 */
export default function LoginSidePanel() {
  return (
    <div className="login-side-panel">
      <div className="login-side-brand">
        <img
          src="img/SichrPlaceLogo_944x944.jpg"
          alt="SichrPlace"
          className="login-side-logo-img"
        />
        <span className="login-side-logo-text">SichrPlace</span>
      </div>

      <h1 className="login-side-headline">Your safe search starts here.</h1>

      <ul className="login-side-benefits">
        <li>
          <i className="fa-solid fa-shield-halved" aria-hidden="true" />
          <span>Verified listings — no ghost apartments</span>
        </li>
        <li>
          <i className="fa-solid fa-eye-slash" aria-hidden="true" />
          <span>Only compatible parties see each other</span>
        </li>
        <li>
          <i className="fa-solid fa-lock" aria-hidden="true" />
          <span>Secure end-to-end payment handling</span>
        </li>
        <li>
          <i className="fa-solid fa-handshake" aria-hidden="true" />
          <span>Automated matching — no cold calls</span>
        </li>
      </ul>
    </div>
  );
}
