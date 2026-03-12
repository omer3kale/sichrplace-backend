import { useState, useEffect } from 'react';
import { authFetch } from '../services/authService';
import type { ApplicantMessage } from '../data/applicantMessages';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

interface ConversationDto {
  id: number;
  landlordId: number;
  landlordDisplayName: string;
  apartmentTitle: string;
  tenantUnread: boolean;
  lastMessageAt: string;
  createdAt: string;
}

export function useApplicantMessages() {
  const [data, setData] = useState<ApplicantMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    authFetch(`${API_BASE}/api/conversations`)
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then((raw: ConversationDto[]) =>
        setData(raw.map(c => ({
          id: String(c.id),
          conversationId: String(c.id),
          senderId: String(c.landlordId),
          senderName: c.landlordDisplayName ?? 'Landlord',
          content: `Conversation about ${c.apartmentTitle ?? 'apartment'}`,
          isRead: !c.tenantUnread,
          createdAt: c.lastMessageAt ?? c.createdAt ?? '',
        })))
      )
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return { data, loading, error };
}
