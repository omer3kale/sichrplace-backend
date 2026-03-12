// Endpoint (future): GET /api/conversations/{id}/messages
// DTO: com.sichrplace.backend.dto.MessageDto
// Mapping: id, conversationId, senderId, senderName, content, isRead, createdAt match DTO exactly.
import { APPLICANT_MESSAGES } from '../data/applicantMessages';
import type { ApplicantMessage } from '../data/applicantMessages';

export function useApplicantMessages(): ApplicantMessage[] {
  return APPLICANT_MESSAGES;
}
