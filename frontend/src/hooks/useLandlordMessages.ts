import { useState, useEffect } from 'react';
import { authFetch } from '../services/authService';
import type { LandlordMessage } from '../data/landlordMessages';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

interface ConversationDto {
  id: number;
  tenantId: number;
  tenantDisplayName: string;
  apartmentTitle: string;
  landlordUnread: boolean;
  lastMessageAt: string;
  createdAt: string;
}

export function useLandlordMessages() {
  const [data, setData] = useState<LandlordMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    authFetch(`${API_BASE}/api/conversations`)
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then((raw: ConversationDto[]) =>
        setData(raw.map(c => ({
          id: String(c.id),
          conversationId: String(c.id),
          senderId: String(c.tenantId),
          senderName: c.tenantDisplayName ?? 'Tenant',
          content: `Conversation about ${c.apartmentTitle ?? 'apartment'}`,
          isRead: !c.landlordUnread,
          createdAt: c.lastMessageAt ?? c.createdAt ?? '',
        })))
      )
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return { data, loading, error };
}
