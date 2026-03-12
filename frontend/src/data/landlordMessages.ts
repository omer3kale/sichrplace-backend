// Field names mirror MessageDto exactly to prevent drift.
// Backend DTO: com.sichrplace.backend.dto.MessageDto
export interface LandlordMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

export const LANDLORD_MESSAGES: LandlordMessage[] = [
  {
    id: '1',
    conversationId: '201',
    senderId: '11',
    senderName: 'Anna Schulz (Applicant)',
    content: 'Hello, I am very interested in the apartment. Is it still available?',
    isRead: false,
    createdAt: '2026-03-08T08:30:00',
  },
  {
    id: '2',
    conversationId: '202',
    senderId: '12',
    senderName: 'Luca Fischer (Applicant)',
    content: 'Could we schedule a viewing for this weekend?',
    isRead: false,
    createdAt: '2026-03-07T17:00:00',
  },
  {
    id: '3',
    conversationId: '203',
    senderId: '13',
    senderName: 'Maria Gomez (Tenant)',
    content: 'Thank you for approving my application. When can I pick up the keys?',
    isRead: true,
    createdAt: '2026-03-05T10:00:00',
  },
];
