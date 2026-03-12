// Field names mirror MessageDto exactly to prevent drift.
// Backend DTO: com.sichrplace.backend.dto.MessageDto
export interface ApplicantMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

export const APPLICANT_MESSAGES: ApplicantMessage[] = [
  {
    id: '1',
    conversationId: '101',
    senderId: '42',
    senderName: 'Anna Schmidt (Landlord)',
    content: 'Thank you for your application. We would like to schedule a viewing.',
    isRead: false,
    createdAt: '2026-03-08T09:00:00',
  },
  {
    id: '2',
    conversationId: '102',
    senderId: '55',
    senderName: 'Landlord Office Hamburg',
    content: 'Your application has been approved. Please sign the agreement.',
    isRead: true,
    createdAt: '2026-03-05T14:00:00',
  },
  {
    id: '3',
    conversationId: '103',
    senderId: '60',
    senderName: 'Thomas Berger (Landlord)',
    content: 'Unfortunately we have chosen another applicant for this property.',
    isRead: true,
    createdAt: '2026-02-28T11:30:00',
  },
];
