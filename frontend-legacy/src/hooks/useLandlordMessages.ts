// Endpoint (future): GET /api/landlords/{id}/messages (via conversations)
// DTO: com.sichrplace.backend.dto.MessageDto
// Mapping: id, conversationId, senderId, senderName, content, isRead, createdAt match DTO exactly.
import { LANDLORD_MESSAGES } from '../data/landlordMessages';
import type { LandlordMessage } from '../data/landlordMessages';

export function useLandlordMessages(): LandlordMessage[] {
  return LANDLORD_MESSAGES;
}
