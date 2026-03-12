import { useState, useEffect } from 'react';
import { authFetch } from '../services/authService';
import type { ApplicantApplicationRow } from '../data/applicantApplications';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

interface BookingApplicationDto {
  id: number;
  apartmentTitle: string;
  apartmentCity: string;
  tenantName: string;
  preferredMoveInDate: string;
  preferredMoveOutDate: string;
  reason: string;
  habits: string;
  payer: string;
  status: string;
  updatedAt: string;
}

export function useApplicantApplications() {
  const [data, setData] = useState<ApplicantApplicationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    authFetch(`${API_BASE}/api/booking-applications/my`)
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then((raw: BookingApplicationDto[]) =>
        setData(raw.map(a => ({
          id: String(a.id),
          apartmentTitle: a.apartmentTitle ?? '',
          apartmentCity: a.apartmentCity ?? '',
          tenantName: a.tenantName ?? '',
          preferredMoveInDate: a.preferredMoveInDate ?? '',
          preferredMoveOutDate: a.preferredMoveOutDate ?? '',
          reason: a.reason ?? '',
          habits: a.habits ?? '',
          payer: a.payer ?? '',
          status: a.status,
          updatedAt: a.updatedAt ?? '',
        })))
      )
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return { data, loading, error };
}
