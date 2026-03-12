import { useState, useEffect } from 'react';
import { authFetch } from '../services/authService';
import type { LandlordApplicationSummary } from '../data/landlordApplications';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

interface BookingApplicationDto {
  id: number;
  apartmentTitle: string;
  tenantName: string;
  status: string;
  updatedAt: string;
}

export function useLandlordApplications() {
  const [data, setData] = useState<LandlordApplicationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    authFetch(`${API_BASE}/api/booking-applications/owner`)
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then((raw: BookingApplicationDto[]) =>
        setData(raw.map(a => ({
          id: String(a.id),
          apartmentTitle: a.apartmentTitle ?? '',
          tenantName: a.tenantName ?? '',
          status: a.status,
          updatedAt: a.updatedAt ?? '',
        })))
      )
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return { data, loading, error };
}
