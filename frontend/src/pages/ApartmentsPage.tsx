import Header from '../components/Header';
import Footer from '../components/Footer';
import SearchFilters from '../components/apartments/SearchFilters';
import ApartmentGrid from '../components/apartments/ApartmentGrid';
import Pagination from '../components/apartments/Pagination';
import { useApartments } from '../hooks/useApartments';

/**
 * ApartmentsPage — the main listing/search page for tenants.
 *
 * Migrated from: legacy apartments-listing.html in the SichrSpace repo.
 * Route: /apartments
 * Auth: public (no login required to browse listings)
 *
 * Architecture:
 *   ┌─ ApartmentsPage ──────────────────────────────────────────────────────┐
 *   │  ┌─ SearchFilters ─────────────────────────────────────────────────┐  │
 *   │  │  Reads + writes URL params via useSearchParams()                │  │
 *   │  └────────────────────────────────────────────────────────────────┘  │
 *   │  ┌─ ApartmentGrid ─────────────────────────────────────────────────┐  │
 *   │  │  Receives apartments[] from useApartments()                     │  │
 *   │  │  Renders loading skeletons / error banner / ApartmentCard grid  │  │
 *   │  └────────────────────────────────────────────────────────────────┘  │
 *   │  ┌─ Pagination ────────────────────────────────────────────────────┐  │
 *   │  │  Reads currentPage/totalPages, writes page= to URL             │  │
 *   │  └────────────────────────────────────────────────────────────────┘  │
 *   │                                                                       │
 *   │  useApartments() — reads URL params → GET /api/apartments → state    │
 *   └───────────────────────────────────────────────────────────────────────┘
 *
 * Teaching note: this page is a pure composition layer.
 *   It owns NO filter state, NO data fetching logic, NO pagination state.
 *   All state lives in the URL (filters, page) or in the hook (API data).
 */
export default function ApartmentsPage() {
  const { apartments, totalPages, totalElements, currentPage, loading, error } = useApartments();

  return (
    <>
      <Header />
      <main className="apartments-page">

        <div className="apartments-page__header">
          <h1>Find your apartment</h1>
          {!loading && !error && (
            <p className="apartments-page__count" aria-live="polite">
              {totalElements} listing{totalElements !== 1 ? 's' : ''} found
            </p>
          )}
        </div>

        <div className="apartments-page__layout">
          <SearchFilters />

          <div className="apartments-page__results">
            <ApartmentGrid
              apartments={apartments}
              loading={loading}
              error={error}
            />
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
            />
          </div>
        </div>

      </main>
      <Footer />
    </>
  );
}
