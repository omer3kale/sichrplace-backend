import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { ApartmentSummary, PagedApartmentSummary } from '../types/domain';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

/**
 * Fetches the apartment listing page from GET /api/apartments.
 *
 * Teaching note — URL as source of truth:
 *   This hook reads filters from the URL via useSearchParams().  As the
 *   user changes filters or pages, the URL updates and this hook re-runs
 *   automatically because searchParams is in the dependency array.
 *   No component needs to call this hook's setter — the URL is the state.
 *
 * Teaching note — no authFetch needed:
 *   GET /api/apartments is a public endpoint (security = {} in Swagger),
 *   so we use plain fetch rather than authFetch.  The backend returns AVAILABLE
 *   apartments regardless of login state.
 */
export function useApartments() {
  const [searchParams] = useSearchParams();
  const [apartments, setApartments]       = useState<ApartmentSummary[]>([]);
  const [totalPages, setTotalPages]       = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [currentPage, setCurrentPage]     = useState(0);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);

    // Build the query string directly from the current URL params.
    // Every filter written by SearchFilters via setSearchParams() is
    // automatically included here without any extra mapping.
    const qs = searchParams.toString();
    const url = `${API_BASE}/api/apartments${qs ? `?${qs}` : ''}`;

    fetch(url)
      .then(r => {
        if (!r.ok) return Promise.reject(r.status);
        return r.json() as Promise<PagedApartmentSummary>;
      })
      .then(page => {
        setApartments(page.content);
        setTotalPages(page.totalPages);
        setTotalElements(page.totalElements);
        setCurrentPage(page.number);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [searchParams]); // re-run whenever any URL param changes

  return { apartments, totalPages, totalElements, currentPage, loading, error };
}
