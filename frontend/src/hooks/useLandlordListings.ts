import { useState, useEffect } from 'react';
import { authFetch } from '../services/authService';
import type { LandlordListingRow } from '../data/landlordListings';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

interface ApartmentDto {
  id: number;
  title: string;
  city: string;
  status: string;
  totalRent: number;
  rooms: number;
  size: number;
  updatedAt: string;
}

export function useLandlordListings() {
  const [data, setData] = useState<LandlordListingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    authFetch(`${API_BASE}/api/apartments/owner/listings`)
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then((raw: ApartmentDto[]) =>
        setData(raw.map(a => ({
          id: String(a.id),
          title: a.title,
          city: a.city,
          status: a.status,
          totalRent: Number(a.totalRent),
          rooms: a.rooms ?? 0,
          size: Number(a.size) ?? 0,
          applicationsCount: 0,
          updatedAt: a.updatedAt ?? '',
        })))
      )
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return { data, loading, error };
}
