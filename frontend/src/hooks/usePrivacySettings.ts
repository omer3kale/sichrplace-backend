import { useState, useEffect, useCallback } from 'react';
import { authFetch } from '../services/authService';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

export interface GdprRequest {
  requestType: string;
  status: string;
  createdAt: string;
  description?: string;
}

export interface UsePrivacySettingsReturn {
  functionalCookies: boolean;
  setFunctionalCookies: (v: boolean) => void;
  analyticsCookies: boolean;
  setAnalyticsCookies: (v: boolean) => void;
  marketingCookies: boolean;
  setMarketingCookies: (v: boolean) => void;
  myRequests: GdprRequest[] | null;
  requestsError: boolean;
  saveConsentSettings: () => Promise<{ ok: boolean }>;
  downloadMyData: () => Promise<{ ok: boolean }>;
  requestAccountDeletion: () => Promise<{ ok: boolean }>;
  submitGdprRequest: (requestType: string, description: string) => Promise<{ ok: boolean }>;
}

export function usePrivacySettings(): UsePrivacySettingsReturn {
  const [functionalCookies, setFunctionalCookies] = useState(false);
  const [analyticsCookies, setAnalyticsCookies] = useState(false);
  const [marketingCookies, setMarketingCookies] = useState(false);
  const [myRequests, setMyRequests] = useState<GdprRequest[] | null>(null);
  const [requestsError, setRequestsError] = useState(false);

  const loadUserConsent = useCallback(async () => {
    try {
      const res = await authFetch(`${API_BASE}/api/gdpr/consent`);
      if (res.ok) {
        const data = await res.json();
        if (data.consent?.consentTypes) {
          setFunctionalCookies(data.consent.consentTypes.functional?.given ?? false);
          setAnalyticsCookies(data.consent.consentTypes.analytics?.given ?? false);
          setMarketingCookies(data.consent.consentTypes.marketing?.given ?? false);
        }
      }
    } catch (err) {
      console.error('[usePrivacySettings] Failed to load consent:', err);
    }
  }, []);

  const loadMyRequests = useCallback(async () => {
    try {
      const res = await authFetch(`${API_BASE}/api/gdpr/requests`);
      if (res.ok) {
        const data = await res.json();
        setMyRequests(data.requests ?? []);
        setRequestsError(false);
      } else {
        setRequestsError(true);
      }
    } catch (err) {
      console.error('[usePrivacySettings] Failed to load requests:', err);
      setRequestsError(true);
    }
  }, []);

  useEffect(() => {
    loadUserConsent();
    loadMyRequests();
  }, [loadUserConsent, loadMyRequests]);

  const saveConsentSettings = useCallback(async (): Promise<{ ok: boolean }> => {
    try {
      const res = await authFetch(`${API_BASE}/api/gdpr/consent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consentTypes: {
            necessary: { given: true, timestamp: new Date() },
            functional: { given: functionalCookies, timestamp: new Date() },
            analytics: { given: analyticsCookies, timestamp: new Date() },
            marketing: { given: marketingCookies, timestamp: new Date() },
          },
          privacyPolicyVersion: '1.0',
          termsVersion: '1.0',
        }),
      });
      if (res.ok) return { ok: true };
      console.error('[usePrivacySettings] Save consent returned', res.status);
      return { ok: false };
    } catch (err) {
      console.error('[usePrivacySettings] Save consent failed:', err);
      return { ok: false };
    }
  }, [functionalCookies, analyticsCookies, marketingCookies]);

  const downloadMyData = useCallback(async (): Promise<{ ok: boolean }> => {
    try {
      const res = await authFetch(`${API_BASE}/api/auth/users/me/export`);
      if (!res.ok) {
        console.error('[usePrivacySettings] Data export returned', res.status);
        return { ok: false };
      }
      const data = await res.json();
      // Trigger browser file download
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sichrplace-my-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return { ok: true };
    } catch (err) {
      console.error('[usePrivacySettings] Data export failed:', err);
      return { ok: false };
    }
  }, []);

  const requestAccountDeletion = useCallback(async (): Promise<{ ok: boolean }> => {
    try {
      const res = await authFetch(`${API_BASE}/api/auth/users/me`, {
        method: 'DELETE',
      });
      if (res.ok || res.status === 204) return { ok: true };
      console.error('[usePrivacySettings] Account deletion returned', res.status);
      return { ok: false };
    } catch (err) {
      console.error('[usePrivacySettings] Account deletion failed:', err);
      return { ok: false };
    }
  }, []);

  const submitGdprRequest = useCallback(async (
    requestType: string,
    description: string,
  ): Promise<{ ok: boolean }> => {
    try {
      const res = await authFetch(`${API_BASE}/api/gdpr/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestType, description }),
      });
      if (res.ok) {
        await loadMyRequests();
        return { ok: true };
      }
      console.error('[usePrivacySettings] Submit request returned', res.status);
      return { ok: false };
    } catch (err) {
      console.error('[usePrivacySettings] Submit request failed:', err);
      return { ok: false };
    }
  }, [loadMyRequests]);

  return {
    functionalCookies,
    setFunctionalCookies,
    analyticsCookies,
    setAnalyticsCookies,
    marketingCookies,
    setMarketingCookies,
    myRequests,
    requestsError,
    saveConsentSettings,
    downloadMyData,
    requestAccountDeletion,
    submitGdprRequest,
  };
}
