import { useState, useEffect } from 'react';
import type { ApartmentDetail } from '../types/domain';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

/**
 * Fetches a single apartment detail by ID from GET /api/apartments/{id}.
 *
 * Teaching note — public endpoint:
 *   GET /api/apartments/{id} returns full apartment details to any user.
 *   No authentication required; use plain fetch() rather than authFetch.
 *
 * Teaching note — distinguishing 404 from other errors:
 *   404 (apartment not found) is handled separately from 5xx or network errors.
 *   The component can show different UI for "not found" vs. "server error".
 */
export function useApartment(id: number) {
  const [apartment, setApartment] = useState<ApartmentDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isNotFound, setIsNotFound] = useState(false);

  const fetchApartment = () => {
    setIsLoading(true);
    setError(false);
    setIsNotFound(false);

    const url = `${API_BASE}/api/apartments/${id}`;

    fetch(url)
      .then(r => {
        if (r.status === 404) {
          setIsNotFound(true);
          setIsLoading(false);
          return;
        }
        if (!r.ok) {
          throw new Error(`HTTP ${r.status}`);
        }
        return r.json() as Promise<ApartmentDetail>;
      })
      .then(data => {
        if (data) {
          setApartment(data);
        }
      })
      .catch(() => {
        setError(true);
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    if (id) {
      fetchApartment();
    }
  }, [id]);

  return {
    apartment,
    isLoading,
    error,
    isNotFound,
    refetch: fetchApartment,
  };
}
