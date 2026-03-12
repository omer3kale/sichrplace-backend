"use client";

import React, { useEffect, useState } from "react";

// ─── Types (exact match to Java DTOs – do not rename fields) ─────────────────

type User = {
  id: number;
  email: string;
  firstName: string | null;
  lastName: string | null;
  bio: string | null;
  phone: string | null;
  role: string;
  emailVerified: boolean;
  profileImageUrl: string | null;
  city: string | null;
  country: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
};

type ViewingRequest = {
  id: number;
  apartmentId: number;
  apartmentTitle: string;
  apartmentCity: string;
  apartmentAddress: string;
  tenantId: number;
  tenantName: string;
  proposedDateTime: string;
  message: string | null;
  status: string;
  respondedAt: string | null;
  confirmedDateTime: string | null;
  declineReason: string | null;
  createdAt: string;
  updatedAt: string;
};

type Favorite = {
  id: number;
  apartmentId: number;
  apartmentTitle: string;
  apartmentCity: string;
  apartmentMonthlyRent: number;
  apartmentStatus: string;
  createdAt: string;
};

type BookingApplication = {
  id: number;
  apartmentId: number;
  apartmentTitle: string;
  apartmentCity: string;
  tenantId: number;
  tenantName: string;
  preferredMoveInDate: string;
  preferredMoveOutDate: string;
  reason: string | null;
  habits: string | null;
  payer: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type SpringPage<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
};

// ─── Config ──────────────────────────────────────────────────────────────────

const API_BASE_URL =
  typeof process !== "undefined"
    ? (process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.REACT_APP_API_BASE_URL ?? "")
    : "";

// ─── Sub-components ──────────────────────────────────────────────────────────

function ProfileSection({ user }: { user: User }) {
  return (
    <div className="profile-section" style={{ maxHeight: 600, overflowY: "auto" }}>
      <h2>Profile</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {user.profileImageUrl && (
          <img
            src={user.profileImageUrl}
            alt="Profile"
            style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover" }}
          />
        )}
        <div>
          <strong>Full Name:</strong>{" "}
          {user.firstName || ""} {user.lastName || ""}
        </div>
        <div>
          <strong>Email:</strong> {user.email}
          {user.emailVerified && (
            <span
              style={{
                marginLeft: 8,
                background: "#d1fae5",
                color: "#065f46",
                borderRadius: 12,
                padding: "2px 10px",
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              Verified
            </span>
          )}
        </div>
        {user.phone && (
          <div>
            <strong>Phone:</strong> {user.phone}
          </div>
        )}
        {user.city && (
          <div>
            <strong>City:</strong> {user.city}
            {user.country ? `, ${user.country}` : ""}
          </div>
        )}
        {user.bio && (
          <div>
            <strong>Bio:</strong> {user.bio}
          </div>
        )}
        <div>
          <strong>Platform ID:</strong>{" "}
          <span style={{ background: "#f3f4f6", padding: "2px 8px", borderRadius: 6 }}>
            USR-{user.id}
          </span>
        </div>
        <div>
          <strong>Role:</strong> {user.role}
        </div>
        <div>
          <strong>Member since:</strong>{" "}
          {new Date(user.createdAt).toLocaleDateString()}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  let bg = "#fef3c7";
  let color = "#d97706";
  if (s === "accepted" || s === "confirmed" || s === "completed") {
    bg = "#d1fae5";
    color = "#065f46";
  } else if (s === "rejected" || s === "declined" || s === "cancelled") {
    bg = "#fee2e2";
    color = "#991b1b";
  }
  return (
    <span
      className={`status-badge status-${s}`}
      style={{
        padding: "4px 12px",
        borderRadius: 20,
        fontSize: 12,
        fontWeight: 600,
        textTransform: "uppercase",
        background: bg,
        color,
      }}
    >
      {status}
    </span>
  );
}

function ApplicationsTable({ applications }: { applications: BookingApplication[] }) {
  return (
    <div className="applications-section">
      <h2>My Booking Request Applications</h2>
      {applications.length === 0 ? (
        <p style={{ color: "#6b7280" }}>You have not applied to any apartments yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Apartment ID</th>
              <th>Apartment</th>
              <th>City</th>
              <th>Move-in</th>
              <th>Move-out</th>
              <th>Tenant Name(s)</th>
              <th>Reason</th>
              <th>Habits</th>
              <th>Payer</th>
              <th>Status</th>
              <th>Last Updated</th>
            </tr>
          </thead>
          <tbody id="applications-table-body">
            {applications.map((app) => (
              <tr key={app.id}>
                <td>{app.apartmentId}</td>
                <td>{app.apartmentTitle}</td>
                <td>{app.apartmentCity}</td>
                <td>{app.preferredMoveInDate}</td>
                <td>{app.preferredMoveOutDate}</td>
                <td>{app.tenantName}</td>
                <td>{app.reason ?? "—"}</td>
                <td>{app.habits ?? "—"}</td>
                <td>{app.payer ?? "—"}</td>
                <td>
                  <StatusBadge status={app.status} />
                </td>
                <td>{new Date(app.updatedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function ViewingRequestsTable({ viewings }: { viewings: ViewingRequest[] }) {
  return (
    <div className="applications-section">
      <h2>Viewing Requests</h2>
      {viewings.length === 0 ? (
        <p style={{ color: "#6b7280" }}>You have no viewing requests yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Apartment</th>
              <th>City</th>
              <th>Address</th>
              <th>Proposed Date/Time</th>
              <th>Message</th>
              <th>Status</th>
              <th>Decline Reason</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {viewings.map((vr) => (
              <tr key={vr.id}>
                <td>{vr.apartmentTitle}</td>
                <td>{vr.apartmentCity}</td>
                <td>{vr.apartmentAddress}</td>
                <td>{new Date(vr.proposedDateTime).toLocaleString()}</td>
                <td>{vr.message ?? "—"}</td>
                <td>
                  <StatusBadge status={vr.status} />
                </td>
                <td>{vr.declineReason ?? "—"}</td>
                <td>{new Date(vr.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function WishlistSection({ favorites }: { favorites: Favorite[] }) {
  return (
    <div className="wishlist-section">
      <h2>Wishlist</h2>
      <div id="wishlist-items">
        {favorites.length === 0 ? (
          <p style={{ color: "#6b7280" }}>Your wishlist is empty.</p>
        ) : (
          favorites.map((fav) => (
            <div className="wishlist-item" key={fav.id}>
              <div>
                <h3>{fav.apartmentTitle}</h3>
                <p>{fav.apartmentCity}</p>
                <p>
                  <strong>Price:</strong> €{Number(fav.apartmentMonthlyRent).toLocaleString()}/mo
                </p>
                <p>
                  <StatusBadge status={fav.apartmentStatus} />
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function MessagesSection() {
  return (
    <div className="messages-section">
      <h2>Messages</h2>
      <div className="messages-container">
        <div className="message-list">
          <h3>Conversations</h3>
          <ul id="conversation-list">
            <li style={{ color: "#6b7280" }}>
              Message integration coming soon.
            </li>
          </ul>
        </div>
        <div className="message-box">
          <h3>Chat</h3>
          <div id="chat-window" className="chat-window" />
          <form
            id="message-form"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="text"
              id="message-input"
              placeholder="Type your message..."
            />
            <button type="submit">Send</button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

type Section =
  | "profile"
  | "applications"
  | "viewings"
  | "wishlist"
  | "messages";

function ApplicantDashboardPage() {
  const [activeSection, setActiveSection] = useState<Section>("profile");

  const [user, setUser] = useState<User | null>(null);
  const [applications, setApplications] = useState<BookingApplication[]>([]);
  const [viewings, setViewings] = useState<ViewingRequest[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        const [userRes, applicationsRes, viewingsRes, favoritesRes] =
          await Promise.all([
            fetch(`${API_BASE_URL}/api/auth/profile`, { credentials: "include" }),
            fetch(`${API_BASE_URL}/api/booking-applications/my`, { credentials: "include" }),
            fetch(`${API_BASE_URL}/api/viewing-requests/my`, { credentials: "include" }),
            fetch(`${API_BASE_URL}/api/favorites?page=0&size=100`, { credentials: "include" }),
          ]);

        if (!isMounted) return;

        if (!userRes.ok) throw new Error(`Profile fetch failed: ${userRes.status}`);

        const userData: User = await userRes.json();
        const applicationsData: BookingApplication[] = applicationsRes.ok
          ? await applicationsRes.json()
          : [];
        const viewingsData: ViewingRequest[] = viewingsRes.ok
          ? await viewingsRes.json()
          : [];
        const favoritesPage: SpringPage<Favorite> = favoritesRes.ok
          ? await favoritesRes.json()
          : { content: [], totalElements: 0, totalPages: 0, number: 0, size: 0 };

        if (!isMounted) return;

        setUser(userData);
        setApplications(applicationsData);
        setViewings(viewingsData);
        setFavorites(favoritesPage.content);
      } catch (err: unknown) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Failed to load dashboard.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      isMounted = false;
    };
  }, []);

  function navLink(section: Section, icon: string, label: string) {
    return (
      <a
        href="#"
        id={`${section}-link`}
        className={activeSection === section ? "active" : ""}
        onClick={(e) => {
          e.preventDefault();
          setActiveSection(section);
        }}
      >
        <i className={`fa ${icon}`} /> {label}
      </a>
    );
  }

  return (
    <>
      {/* Header */}
      <header>
        <div className="header-logo">
          <a href="index.html" className="logo" aria-label="SichrPlace">
            <img
              src="img/sichrplace-logo.jpg"
              alt="SichrPlace logo"
              style={{ height: 48, width: "auto", display: "block" }}
            />
            <span className="brand-text">
              <span className="sichrplace-text">SichrPlace</span>
            </span>
          </a>
        </div>
        <nav className="main-nav">
          <a href="login.html">Login</a>
          <a href="apartments-listing.html">Apartments</a>
          <a href="viewing-request.html">View</a>
        </nav>
      </header>

      <div className="main-layout">
        {/* Sidebar */}
        <div className="sidebar">
          <nav className="sidebar-nav">
            {navLink("profile", "fa-user", "Profile")}
            {navLink("applications", "fa-home", "My Applications")}
            {navLink("viewings", "fa-calendar", "Viewing Requests")}
            {navLink("wishlist", "fa-heart", "Wishlist")}
            {navLink("messages", "fa-comments", "Messages")}
          </nav>
        </div>

        {/* Main content */}
        <div className="main-content" id="main-content">
          {/* Dashboard summary cards */}
          <div className="dashboard-cards">
            <div className="dashboard-card">
              <h3>
                <i className="fa fa-home" /> My Booking Request Applications
              </h3>
              <p>Track the status of your apartment applications and viewings here.</p>
              <div className="viewing-actions" style={{ marginTop: 18 }}>
                <button
                  style={{
                    background: "#2563eb",
                    color: "#fff",
                    border: "none",
                    padding: "10px 22px",
                    borderRadius: 8,
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                  onClick={() => setActiveSection("viewings")}
                >
                  Proceed to Viewing
                </button>
              </div>
            </div>
            <div className="dashboard-card">
              <h3>
                <i className="fa fa-bell" /> Notifications
              </h3>
              <p>Stay up to date with the latest updates and messages from landlords.</p>
            </div>
            <div className="dashboard-card">
              <h3>
                <i className="fa fa-user-check" /> Profile Completion
              </h3>
              <p>Complete your profile to increase your chances of finding a home.</p>
            </div>
          </div>

          {/* Section content */}
          <div id="section-content">
            {loading && (
              <div style={{ textAlign: "center", padding: 40, color: "#6b7280" }}>
                <i className="fa fa-spinner fa-spin" style={{ fontSize: 28 }} />
                <p>Loading your dashboard…</p>
              </div>
            )}

            {error && !loading && (
              <div
                style={{
                  background: "#fee2e2",
                  color: "#991b1b",
                  borderRadius: 12,
                  padding: 20,
                  marginBottom: 24,
                }}
              >
                <strong>Error:</strong> {error}
              </div>
            )}

            {!loading && !error && (
              <>
                {activeSection === "profile" && user && (
                  <ProfileSection user={user} />
                )}
                {activeSection === "applications" && (
                  <ApplicationsTable applications={applications} />
                )}
                {activeSection === "viewings" && (
                  <ViewingRequestsTable viewings={viewings} />
                )}
                {activeSection === "wishlist" && (
                  <WishlistSection favorites={favorites} />
                )}
                {activeSection === "messages" && <MessagesSection />}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default ApplicantDashboardPage;
